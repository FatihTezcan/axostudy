import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from './config.js';
import { hashPassword } from './auth.js';
import { addDays, today } from './days.js';
import { query, transaction } from './db.js';
import { saveProgress } from './progress.js';
import { clearCache } from './redis.js';

const SUBJECTS = ['matematik', 'fen', 'turkce', 'sosyal', 'ingilizce', 'din', 'bilisim'];
export const DEMO_EMAIL = 'demo@demo.com';
const DEMO_PASSWORD = '12345678';

/** "2-3" → [2, 3], "12" → [12] */
export function parseWeeks(text) {
  const m = /^(\d+)(?:\s*-\s*(\d+))?$/.exec((text ?? '').trim());
  if (!m) return [];
  const from = Number(m[1]);
  const to = Number(m[2] ?? m[1]);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

const MIXED_TYPES = { dy: 'dogru_yanlis', bosluk: 'bosluk_doldurma', eslestirme: 'eslestirme' };

async function insertMany(db, table, columns, casts, rows) {
  if (rows.length === 0) return;
  await db.query(
    `INSERT INTO ${table} (${columns.join(', ')}) SELECT * FROM unnest(${casts.map((c, i) => `$${i + 1}::${c}[]`).join(', ')})`,
    columns.map((_, i) => rows.map((r) => r[i]))
  );
}

/** Dersler, 36 haftalık plan, notlar, testler ve sorular: kaynaklar/ klasöründen. Dosyalar değişmediyse atlanır. */
export async function seedContent() {
  const files = await Promise.all(
    SUBJECTS.flatMap((s) => [
      fs.readFile(path.join(config.contentDir, s, `${s}.json`), 'utf8'),
      fs.readFile(path.join(config.contentDir, s, 'karisik.json'), 'utf8'),
    ])
  );
  const hash = createHash('sha256').update(files.join('\0')).digest('hex');
  const { rows } = await query("SELECT value FROM meta WHERE key = 'icerik'");
  if (rows[0]?.value === hash) return false;

  const subjects = [], topics = [], outcomes = [], weeks = [], notes = [], quizzes = [], questions = [];
  SUBJECTS.forEach((id, i) => {
    const source = JSON.parse(files[i * 2]);
    const mixed = JSON.parse(files[i * 2 + 1]);
    subjects.push([id, source.ad, i]);
    source.konular.forEach((t, pos) => {
      topics.push([t.id, id, id === 'fen' ? `fen-${t.unite}` : t.id, t.unite, t.uniteAd ?? t.ad, t.ad, pos]);
      outcomes.push([t.id, t.kodlar ?? []]);
      for (const week of parseWeeks(t.haftalar)) weeks.push([week, t.id]);
      if (t.not) notes.push([t.id, t.not]);
      for (const test of t.testler) {
        const quizId = `${t.id}-t${test.no}`;
        quizzes.push([quizId, t.id, 'test', test.no]);
        test.sorular.forEach((q, n) =>
          questions.push([q.id, quizId, n, 'coktan_secmeli', q.s, JSON.stringify(q.c), JSON.stringify(q.a), q.x ?? null])
        );
      }
      const own = mixed.filter((q) => q.konu === t.id);
      if (own.length > 0) quizzes.push([`${t.id}-k`, t.id, 'karisik', 0]);
      own.forEach((q, n) => {
        const options = q.tur === 'dy' ? ['Doğru', 'Yanlış'] : q.tur === 'eslestirme' ? q.c.map((p) => p[0]) : [];
        const answer = q.tur === 'dy' ? q.a : q.tur === 'eslestirme' ? q.c : q.a;
        questions.push([q.id, `${t.id}-k`, n, MIXED_TYPES[q.tur], q.s, JSON.stringify(options), JSON.stringify(answer), q.x ?? null]);
      });
    });
  });

  await transaction(async (db) => {
    await db.query('DELETE FROM subjects'); // bağlı konu, not ve sorular da silinir; öğrenci kayıtları ayrı tablolarda
    await insertMany(db, 'subjects', ['id', 'name', 'position'], ['text', 'text', 'smallint'], subjects);
    await insertMany(
      db, 'topics', ['id', 'subject_id', 'unit_id', 'unit_no', 'unit_title', 'title', 'position'],
      ['text', 'text', 'text', 'smallint', 'text', 'text', 'smallint'], topics
    );
    for (const [id, codes] of outcomes) await db.query('UPDATE topics SET outcomes = $2 WHERE id = $1', [id, codes]);
    await insertMany(db, 'curriculum_weeks', ['week', 'topic_id'], ['smallint', 'text'], weeks);
    await insertMany(db, 'notes', ['topic_id', 'body'], ['text', 'text'], notes);
    await insertMany(db, 'quizzes', ['id', 'topic_id', 'kind', 'no'], ['text', 'text', 'text', 'smallint'], quizzes);
    await insertMany(
      db, 'questions', ['id', 'quiz_id', 'position', 'type', 'prompt', 'options', 'answer', 'explanation'],
      ['text', 'text', 'smallint', 'text', 'text', 'jsonb', 'jsonb', 'text'], questions
    );
    await db.query("INSERT INTO meta VALUES ('icerik', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [hash]);
  });
  await clearCache();
  console.log(`İçerik yüklendi: ${topics.length} konu, ${quizzes.length} test, ${questions.length} soru`);
  return true;
}

const SAMPLE_NAMES = [
  ['Elif', 'Mert', 'Zeynep', 'Kerem', 'Defne', 'Yusuf'],
  ['Ada', 'Emir', 'Azra', 'Çınar', 'Nehir', 'Ömer'],
  ['Ecrin', 'Alp', 'Duru', 'Kaan', 'Ela', 'Barış'],
  ['Mira', 'Poyraz', 'Asya', 'Deniz', 'İpek', 'Rüzgar'],
];

/**
 * Demo hesabının başlangıç kaydı: 4 günlük seri, biten iki ünite ve bugün tekrar günü gelen hatalar.
 * Böylece seri, rozet, tekrar ve lig ekranları ilk girişte dolu görünür. Eksik alanları uygulama tamamlar.
 */
function demoState() {
  const now = today();
  const answerLog = [];
  const xpByDay = {};
  const reviews = {};
  const plan = [
    { ago: 4, unitId: 'mat-1', test: 'mat-1-t1', wrong: [4, 9] },
    { ago: 3, unitId: 'mat-1', test: 'mat-1-t2', wrong: [2, 7, 11] },
    { ago: 2, unitId: 'tr-1', test: 'tr-1-t1', wrong: [5] },
    { ago: 1, unitId: 'eng-1', test: 'eng-1-t1', wrong: [3, 8] },
  ];
  for (const { ago, unitId, test, wrong } of plan) {
    const day = addDays(now, -ago);
    for (let n = 1; n <= 12; n++) {
      const questionId = `${test}-${String(n).padStart(2, '0')}`;
      const at = (second) => `${day}T14:${String(n).padStart(2, '0')}:${second}.000Z`;
      if (wrong.includes(n)) {
        answerLog.push({ unitId, questionId, correct: false, at: at('10') });
        reviews[questionId] = { unitId, step: 0, due: addDays(day, 1) };
      }
      answerLog.push({ unitId, questionId, correct: true, at: at('30') });
    }
    xpByDay[day] = (12 - wrong.length) * 10 + wrong.length * 4 + 20;
  }
  xpByDay[addDays(now, -4)] += 50;
  xpByDay[addDays(now, -2)] += 50;
  return {
    hatched: true,
    studentName: 'Demo',
    species: 'pembe',
    tokens: 120,
    growthXp: 60,
    completedUnits: ['mat-1', 'tr-1'],
    answerLog,
    xpByDay,
    dailyGoal: 60,
    goalDays: plan.map(({ ago }) => addDays(now, -ago)),
    streak: 4,
    lastStudyDate: addDays(now, -1),
    freezes: 1,
    reviews,
    badges: { 'ilk-adim': addDays(now, -4), 'seri-3': addDays(now, -2) },
  };
}

/** Demo hesabı ve sıralamadaki örnek öğrenciler. Zaten varsa dokunulmaz. */
export async function seedUsers() {
  const { rows: demo } = await query(
    'INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id',
    [DEMO_EMAIL, 'Demo Öğrenci', await hashPassword(DEMO_PASSWORD)]
  );
  if (demo[0]) await saveProgress(demo[0], 0, demoState());
  if (!config.sampleStudents) return;
  for (const [league, names] of SAMPLE_NAMES.entries()) {
    for (const [i, name] of names.entries()) {
      await query(
        "INSERT INTO users (email, name, password_hash, league, is_sample) VALUES ($1, $2, '!', $3, true) ON CONFLICT (email) DO NOTHING",
        [`ornek-${league}-${i}@ornek.invalid`, name, league]
      );
    }
  }
}
