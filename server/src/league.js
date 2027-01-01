import { config } from './config.js';
import { query, transaction } from './db.js';
import { addDays, dayOfWeek, today, weekStart } from './days.js';
import { redis } from './redis.js';

export const LEAGUES = ['Bronz Lig', 'Gümüş Lig', 'Altın Lig', 'Elmas Lig'];
/** Hafta bitince ilk 3 bir üst lige çıkar. */
export const PROMOTE = 3;
/** Son 3 bir alt lige iner; yalnızca ligde en az bu kadar öğrenci varsa. */
export const DEMOTE_MIN_SIZE = 10;
const BOARD_SECONDS = 15 * 24 * 60 * 60;
const TOP = 30;

const boardKey = (week, league) => `lig:${week}:${league}`;

/** Haftalık puan: kalıcı kopya PostgreSQL'e, canlı sıralama Redis Sorted Set'e. */
export async function recordScore(userId, league, xp, week = weekStart()) {
  if (xp <= 0) return;
  await query(
    `INSERT INTO weekly_scores (user_id, week_start, league, xp) VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, week_start) DO UPDATE SET xp = EXCLUDED.xp`,
    [userId, week, league, xp]
  );
  await ensureBoard(week, league);
  await redis.multi().zAdd(boardKey(week, league), { score: xp, value: userId }).expire(boardKey(week, league), BOARD_SECONDS).exec();
}

/** Açılışta Redis'teki sıralamalar silinir: ilk istekte PostgreSQL'deki puanlardan yeniden kurulur, ikisi ayrı düşmez. */
export async function resetBoards() {
  for await (const keys of redis.scanIterator({ MATCH: 'lig:*' })) if (keys.length > 0) await redis.del(keys);
}

/** Redis boşaldıysa sıralama PostgreSQL'deki puanlardan yeniden kurulur. */
async function ensureBoard(week, league) {
  const key = boardKey(week, league);
  if (await redis.exists(key)) return;
  const { rows } = await query('SELECT user_id, xp FROM weekly_scores WHERE week_start = $1 AND league = $2', [week, league]);
  if (rows.length === 0) return;
  await redis
    .multi()
    .zAdd(key, rows.map((r) => ({ score: r.xp, value: r.user_id })))
    .expire(key, BOARD_SECONDS)
    .exec();
}

/** Biten haftaları kapatır: sıralar yazılır, ligler değişir, rozetler verilir. Her hafta bir kez iş yapar. */
export async function closeFinishedWeeks(week = weekStart()) {
  const flag = `lig:kapandi:${week}`;
  if (await redis.exists(flag)) return;
  await transaction(async (db) => {
    await db.query('SELECT pg_advisory_xact_lock(7202)');
    const { rows: weeks } = await db.query(
      'SELECT DISTINCT week_start FROM weekly_scores WHERE week_start < $1 AND final_rank IS NULL ORDER BY week_start',
      [week]
    );
    for (const { week_start } of weeks) await closeWeek(db, week_start);
  });
  await redis.set(flag, '1', { EX: BOARD_SECONDS });
}

async function closeWeek(db, week) {
  await db.query(
    `UPDATE weekly_scores s SET final_rank = r.rank
     FROM (SELECT user_id, row_number() OVER (PARTITION BY league ORDER BY xp DESC, user_id) AS rank
           FROM weekly_scores WHERE week_start = $1) r
     WHERE s.week_start = $1 AND s.user_id = r.user_id`,
    [week]
  );
  // Örnek öğrencilerin ligi sabittir; rozet ve lig değişimi yalnızca gerçek öğrenciler için
  const { rows } = await db.query(
    `SELECT s.user_id, s.league, s.final_rank AS rank, count(*) OVER (PARTITION BY s.league)::int AS size, u.is_sample
     FROM weekly_scores s JOIN users u ON u.id = s.user_id WHERE s.week_start = $1`,
    [week]
  );
  const earnedOn = addDays(week, 6);
  for (const row of rows) {
    if (row.is_sample) continue;
    const badges = [];
    let league = row.league;
    if (row.rank === 1) badges.push('haftanin-sampiyonu');
    if (row.rank <= PROMOTE && league < LEAGUES.length - 1) {
      league += 1;
      badges.push('lig-atladi');
    } else if (row.size >= DEMOTE_MIN_SIZE && row.rank > row.size - PROMOTE && league > 0) {
      league -= 1;
    }
    if (league !== row.league) await db.query('UPDATE users SET league = $2 WHERE id = $1', [row.user_id, league]);
    for (const badge of badges) {
      await db.query('INSERT INTO badges (user_id, badge_id, earned_on) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [
        row.user_id,
        badge,
        earnedOn,
      ]);
    }
  }
}

/** Örnek öğrencilerin puanı hafta içinde gün gün artar; günde bir kez güncellenir. */
async function updateSampleStudents(week) {
  if (!config.sampleStudents) return;
  const day = today();
  if (!(await redis.set(`lig:ornek:${day}`, '1', { NX: true, EX: 2 * 24 * 60 * 60 }))) return;
  const { rows } = await query('SELECT id, league FROM users WHERE is_sample ORDER BY league, email');
  const weekNo = Math.floor(Date.parse(week) / (7 * 86400000));
  for (const [i, user] of rows.entries()) {
    // Haftaya ve sıraya göre sabit bir hedef: 60 ile 420 arası, üst liglerde biraz daha yüksek
    const target = 60 + ((i * 97 + weekNo * 61) % 300) + user.league * 40;
    await recordScore(user.id, user.league, Math.max(10, Math.round((target * dayOfWeek(day)) / 7)), week);
  }
}

/** Kullanıcının ligindeki bu haftanın sıralaması. */
export async function leaderboard(user) {
  const week = weekStart();
  await closeFinishedWeeks(week);
  await updateSampleStudents(week);
  const { rows: fresh } = await query('SELECT league FROM users WHERE id = $1', [user.id]);
  const league = fresh[0].league;
  await ensureBoard(week, league);

  const key = boardKey(week, league);
  const [top, size, myRank, myScore] = await Promise.all([
    redis.zRangeWithScores(key, 0, TOP - 1, { REV: true }),
    redis.zCard(key),
    redis.zRevRank(key, user.id),
    redis.zScore(key, user.id),
  ]);
  const { rows } = await query('SELECT id, name, is_sample FROM users WHERE id = ANY($1::uuid[])', [top.map((t) => t.value)]);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const last = await query(
    'SELECT league, xp, final_rank AS rank FROM weekly_scores WHERE user_id = $1 AND week_start = $2 AND final_rank IS NOT NULL',
    [user.id, addDays(week, -7)]
  );
  return {
    league,
    leagues: LEAGUES,
    promote: PROMOTE,
    demoteMinSize: DEMOTE_MIN_SIZE,
    endsOn: addDays(week, 6),
    size,
    rows: top.flatMap((t, i) => {
      const u = byId.get(t.value);
      return u ? [{ rank: i + 1, name: shortName(u.name), xp: Number(t.score), me: u.id === user.id, sample: u.is_sample }] : [];
    }),
    me: myRank === null ? null : { rank: myRank + 1, xp: Number(myScore) },
    lastWeek: last.rows[0] ?? null,
  };
}

/** Çocukların tam adı başkalarına gösterilmez: "Elif Yılmaz" → "Elif Y." */
export function shortName(name) {
  const parts = name.trim().split(/\s+/);
  return parts.length < 2 ? parts[0] : `${parts[0]} ${parts.at(-1)[0].toLocaleUpperCase('tr')}.`;
}
