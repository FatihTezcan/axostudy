import { config } from './config.js';
import { transaction, query } from './db.js';
import { addDays, today, weekStart } from './days.js';
import { closeFinishedWeeks, recordScore } from './league.js';

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const isId = (v) => typeof v === 'string' && v.length > 0 && v.length <= 80;
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isDay = (v) => typeof v === 'string' && DAY_RE.test(v) && !Number.isNaN(Date.parse(v));

/** İstemciden gelen durumdan tablolara yazılacak kısımlar; biçimi bozuk kayıtlar atlanır. */
function extract(state) {
  const answers = new Map();
  for (const a of Array.isArray(state.answerLog) ? state.answerLog : []) {
    if (!isObject(a) || !isId(a.questionId) || !isId(a.unitId) || typeof a.correct !== 'boolean') continue;
    const at = Date.parse(a.at);
    if (Number.isNaN(at)) continue;
    answers.set(`${a.questionId}|${at}`, { ...a, at: new Date(at).toISOString() });
  }
  const units = (Array.isArray(state.completedUnits) ? state.completedUnits : []).filter(isId);
  const reviews = Object.entries(isObject(state.reviews) ? state.reviews : {}).filter(
    ([id, r]) => isId(id) && isObject(r) && isId(r.unitId) && isDay(r.due) && [0, 1, 2].includes(r.step)
  );
  const badges = Object.entries(isObject(state.badges) ? state.badges : {}).filter(
    // Sıralamaya bağlı rozetleri yalnızca sunucu verir
    ([id, day]) => isId(id) && isDay(day) && !SERVER_BADGES.has(id)
  );
  return { answers: [...answers.values()], units: [...new Set(units)], reviews, badges };
}

const SERVER_BADGES = new Set(['haftanin-sampiyonu', 'lig-atladi']);

async function badgesOf(userId) {
  const { rows } = await query('SELECT badge_id, earned_on FROM badges WHERE user_id = $1', [userId]);
  return Object.fromEntries(rows.map((r) => [r.badge_id, r.earned_on]));
}

export async function getProgress(userId) {
  await closeFinishedWeeks();
  const { rows } = await query('SELECT version, state FROM progress WHERE user_id = $1', [userId]);
  return { version: rows[0]?.version ?? 0, state: rows[0]?.state ?? null, badges: await badgesOf(userId) };
}

/**
 * Durumu kaydeder. `version` istemcinin bildiği son sürümdür; arada başka cihaz kaydettiyse
 * null döner ve istemci iki kaydı birleştirip yeniden gönderir.
 */
export async function saveProgress(user, version, state) {
  await closeFinishedWeeks();
  const { answers, units, reviews, badges } = extract(state);
  const saved = await transaction(async (db) => {
    const { rows } =
      version === 0
        ? await db.query(
            'INSERT INTO progress (user_id, state) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING version',
            [user.id, state]
          )
        : await db.query(
            'UPDATE progress SET state = $3, version = version + 1, updated_at = now() WHERE user_id = $1 AND version = $2 RETURNING version',
            [user.id, version, state]
          );
    if (rows.length === 0) return null;

    const { rows: counted } = await db.query('SELECT count(*)::int AS n FROM answers WHERE user_id = $1', [user.id]);
    if (counted[0].n < answers.length) {
      await db.query(
        `INSERT INTO answers (user_id, question_id, answered_at, unit_id, correct, skipped)
         SELECT $1, * FROM unnest($2::text[], $3::timestamptz[], $4::text[], $5::boolean[], $6::boolean[])
         ON CONFLICT DO NOTHING`,
        [
          user.id,
          answers.map((a) => a.questionId),
          answers.map((a) => a.at),
          answers.map((a) => a.unitId),
          answers.map((a) => a.correct),
          answers.map((a) => a.skipped === true),
        ]
      );
    }
    await db.query('DELETE FROM unit_progress WHERE user_id = $1 AND unit_id <> ALL($2::text[])', [user.id, units]);
    await db.query(
      'INSERT INTO unit_progress (user_id, unit_id) SELECT $1, unnest($2::text[]) ON CONFLICT DO NOTHING',
      [user.id, units]
    );
    await db.query('DELETE FROM wrong_answers WHERE user_id = $1', [user.id]);
    await db.query(
      `INSERT INTO wrong_answers (user_id, question_id, unit_id, step, due_on)
       SELECT $1, * FROM unnest($2::text[], $3::text[], $4::smallint[], $5::date[])`,
      [user.id, reviews.map(([id]) => id), reviews.map(([, r]) => r.unitId), reviews.map(([, r]) => r.step), reviews.map(([, r]) => r.due)]
    );
    await db.query(
      `INSERT INTO badges (user_id, badge_id, earned_on)
       SELECT $1, * FROM unnest($2::text[], $3::date[]) ON CONFLICT DO NOTHING`,
      [user.id, badges.map(([id]) => id), badges.map(([, day]) => day)]
    );
    return rows[0].version;
  });
  if (saved === null) return null;
  await updateScore(user, state);
  return { version: saved, badges: await badgesOf(user.id) };
}

/** Bir doğru cevabın (bonuslarla birlikte) haklı çıkarabileceği en çok XP ve haftalık sabit pay. */
const XP_PER_CORRECT = 20;
const XP_BASE = 200;

async function updateScore(user, state) {
  const week = weekStart();
  const now = today();
  let xp = 0;
  for (let i = 0; i < 7; i++) {
    const day = addDays(week, i);
    const value = isObject(state.xpByDay) ? state.xpByDay[day] : 0;
    if (day <= now && Number.isInteger(value) && value > 0) xp += value;
  }
  // XP'yi istemci hesaplar; cevap kayıtlarının karşılamadığı puan sıralamaya girmez
  const { rows } = await query(
    `SELECT count(DISTINCT (question_id, (answered_at AT TIME ZONE $3)::date))::int AS n FROM answers
     WHERE user_id = $1 AND correct AND answered_at >= $2::date::timestamp AT TIME ZONE $3 AND answered_at <= now() + interval '5 minutes'`,
    [user.id, week, config.timeZone]
  );
  const { rows: league } = await query('SELECT league FROM users WHERE id = $1', [user.id]);
  await recordScore(user.id, league[0].league, Math.min(xp, rows[0].n * XP_PER_CORRECT + XP_BASE), week);
}

/** Bugün ya da daha önce tekrar günü gelen hatalı sorular. */
export async function dueReviews(userId) {
  const { rows } = await query(
    'SELECT question_id AS "questionId", unit_id AS "unitId", step, due_on AS due FROM wrong_answers WHERE user_id = $1 AND due_on <= $2 ORDER BY due_on, question_id',
    [userId, today()]
  );
  return rows;
}
