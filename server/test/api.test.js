// Gerçek bir PostgreSQL ve Redis ister. TEST_DATABASE_URL veritabanının içi her çalıştırmada SİLİNİR.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

const { TEST_DATABASE_URL, TEST_REDIS_URL } = process.env;
if (!TEST_DATABASE_URL || !TEST_REDIS_URL) throw new Error('TEST_DATABASE_URL ve TEST_REDIS_URL gerekli');
process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.REDIS_URL = TEST_REDIS_URL;

const { createApp } = await import('../src/app.js');
const { migrate, pool, query } = await import('../src/db.js');
const { redis } = await import('../src/redis.js');
const { parseWeeks, seedContent, seedUsers } = await import('../src/seed.js');
const { addDays, today, weekStart } = await import('../src/days.js');
const { closeFinishedWeeks, shortName } = await import('../src/league.js');

let server, base;
before(async () => {
  await query('DROP SCHEMA public CASCADE');
  await query('CREATE SCHEMA public');
  await redis.connect();
  await redis.flushDb();
  await migrate();
  await migrate(); // ikinci kez çalışınca bir şey bozulmamalı
  assert.equal(await seedContent(), true);
  assert.equal(await seedContent(), false);
  await seedUsers();
  await seedUsers();
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.close();
  server.closeAllConnections();
  await redis.close();
  await pool.end();
});

/** Çerezini hatırlayan küçük istemci. */
function client() {
  let cookie = '';
  return async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(cookie ? { cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, body: await res.json(), setCookie: set };
  };
}
let counter = 0;
async function newUser(name = 'Deneme Öğrenci') {
  const call = client();
  const email = `ogrenci${++counter}@ornek.test`;
  const res = await call('POST', '/api/auth/register', { email, name, password: 'deneme-sifre' });
  assert.equal(res.status, 201);
  return { call, email, id: res.body.user.id };
}
const answer = (n, correct = true, at = new Date()) => ({
  unitId: 'mat-1', questionId: `mat-1-t1-${String(n).padStart(2, '0')}`, correct, at: at.toISOString(),
});

test('sağlık kontrolü iki veritabanını da görür', async () => {
  const res = await client()('GET', '/api/health');
  assert.deepEqual([res.status, res.body], [200, { app: 'axostudy', postgres: true, redis: true }]);
});

test('demo hesabı ilk açılışta hazır', async () => {
  const call = client();
  const res = await call('POST', '/api/auth/login', { email: ' Demo@Demo.com ', password: '12345678' });
  assert.equal(res.status, 200);
  assert.match(res.setCookie, /HttpOnly/);
  assert.match(res.setCookie, /SameSite=Lax/);
  assert.equal((await call('GET', '/api/auth/me')).body.user.email, 'demo@demo.com');
  const { body } = await call('GET', '/api/progress');
  assert.deepEqual([body.version, body.state.streak, body.state.completedUnits], [1, 4, ['mat-1', 'tr-1']]);
  assert.equal((await call('GET', '/api/reviews')).body.reviews.length, 8);
  await call('POST', '/api/auth/logout', {});
  assert.equal((await call('GET', '/api/auth/me')).body.user, null);
  assert.equal((await call('GET', '/api/progress')).status, 401);
});

test('çıkış yapılınca eski çerez Redis’te de geçersizdir', async () => {
  const call = client();
  const { setCookie } = await call('POST', '/api/auth/login', { email: 'demo@demo.com', password: '12345678' });
  const cookie = setCookie.split(';')[0];
  await call('POST', '/api/auth/logout', {});
  const res = await fetch(`${base}/api/auth/me`, { headers: { cookie } });
  assert.equal((await res.json()).user, null);
});

test('kayıt: hatalı bilgi, kayıtlı e-posta ve şifre özeti', async () => {
  const call = client();
  for (const body of [
    { email: 'x', name: 'Ali Can', password: '12345678' },
    { email: 'a@b.co', name: 'A', password: '12345678' },
    { email: 'a@b.co', name: 'Ali Can', password: '1234567' },
    {},
  ]) assert.equal((await call('POST', '/api/auth/register', body)).status, 400);
  const { email } = await newUser();
  assert.equal((await call('POST', '/api/auth/register', { email: email.toUpperCase(), name: 'Ali Can', password: '12345678' })).status, 409);
  const { rows } = await query('SELECT password_hash FROM users WHERE email = $1', [email]);
  assert.match(rows[0].password_hash, /^scrypt\$/);
});

test('yanlış şifre ve hız sınırı', async () => {
  const { email } = await newUser();
  const call = client();
  const codes = [];
  for (let i = 0; i < 11; i++) codes.push((await call('POST', '/api/auth/login', { email, password: 'yanlis' })).status);
  assert.deepEqual(new Set(codes.slice(0, 10)), new Set([401]));
  assert.equal(codes[10], 429);
});

test('örnek öğrencilerin hesabına girilemez', async () => {
  const res = await client()('POST', '/api/auth/login', { email: 'ornek-0-0@ornek.invalid', password: '!' });
  assert.equal(res.status, 401);
});

test('JSON olmayan istek reddedilir', async () => {
  const res = await fetch(`${base}/api/auth/logout`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' });
  assert.equal(res.status, 415);
});

test('ilerleme kaydı tablolara ayrılır, sürüm çakışması bildirilir', async () => {
  const { call, id } = await newUser();
  assert.deepEqual((await call('GET', '/api/progress')).body, { version: 0, state: null, badges: {} });
  const state = {
    answerLog: [answer(1), answer(2, false), { bozuk: true }, null],
    completedUnits: ['mat-1', 'mat-1'],
    reviews: { 'mat-1-t1-02': { unitId: 'mat-1', step: 0, due: today() }, 'mat-1-t1-03': { unitId: 'mat-1', step: 1, due: addDays(today(), 2) }, kotu: { step: 9 } },
    badges: { 'ilk-adim': today(), 'haftanin-sampiyonu': today() },
    xpByDay: { [today()]: 40 },
  };
  const first = await call('PUT', '/api/progress', { version: 0, state });
  assert.equal(first.status, 200);
  assert.equal(first.body.version, 1);
  assert.deepEqual(Object.keys(first.body.badges), ['ilk-adim'], 'şampiyonluk rozetini istemci veremez');
  const count = async (t) => (await query(`SELECT count(*)::int AS n FROM ${t} WHERE user_id = $1`, [id])).rows[0].n;
  assert.deepEqual([await count('answers'), await count('unit_progress'), await count('wrong_answers')], [2, 1, 2]);
  assert.deepEqual((await call('GET', '/api/reviews')).body.reviews.map((r) => r.questionId), ['mat-1-t1-02']);

  const stale = await call('PUT', '/api/progress', { version: 0, state });
  assert.equal(stale.status, 409);
  assert.equal(stale.body.version, 1);
  assert.equal(stale.body.state.completedUnits.length, 2);
  assert.equal((await call('PUT', '/api/progress', { version: 1, state })).body.version, 2);
  assert.equal((await call('PUT', '/api/progress', { version: 'x', state: [] })).status, 400);
});

test('öğrenciler birbirinin kaydını göremez', async () => {
  const a = await newUser();
  const b = await newUser();
  await a.call('PUT', '/api/progress', { version: 0, state: { gizli: 1 } });
  assert.equal((await b.call('GET', '/api/progress')).body.state, null);
});

test('36 haftalık müfredat, konu notu ve soru tipleri', async () => {
  const call = client();
  const weeks = (await call('GET', '/api/curriculum')).body;
  assert.equal(weeks.length, 36);
  assert.ok(weeks.every((w) => w.topics.length > 0));
  assert.equal(await redis.exists('onbellek:mufredat'), 1);
  const topic = (await call('GET', '/api/topics/mat-1')).body;
  assert.ok(topic.note.length > 100);
  assert.deepEqual(topic.quizzes, ['mat-1-t1', 'mat-1-t2', 'mat-1-t3', 'mat-1-t4', 'mat-1-k']);
  const mixed = (await call('GET', '/api/quizzes/mat-1-k')).body.questions;
  assert.deepEqual(new Set(mixed.map((q) => q.type)), new Set(['dogru_yanlis', 'bosluk_doldurma', 'eslestirme']));
  assert.equal((await call('GET', '/api/topics/yok')).status, 404);
  const { rows } = await query("SELECT count(*)::int AS n FROM questions WHERE type = 'coktan_secmeli'");
  assert.equal(rows[0].n, 2688);
  assert.deepEqual([parseWeeks('2-4'), parseWeeks('12'), parseWeeks(null)], [[2, 3, 4], [12], []]);
});

test('sıralama: puan cevaplarla sınırlı, Redis boşalınca yeniden kurulur', async () => {
  const { call, id } = await newUser('Ayşe Nur Kaya');
  const state = { answerLog: [1, 2, 3].map((n) => answer(n)), xpByDay: { [today()]: 99999, [addDays(today(), 1)]: 5000, [addDays(weekStart(), -1)]: 5000 } };
  await call('PUT', '/api/progress', { version: 0, state });
  const key = `lig:${weekStart()}:0`;
  assert.equal(Number(await redis.zScore(key, id)), 3 * 20 + 200);
  const board = (await call('GET', '/api/league')).body;
  const me = board.rows.find((r) => r.me);
  assert.deepEqual([me.name, me.xp, me.sample], ['Ayşe K.', 260, false]);
  assert.ok(board.rows.some((r) => r.sample));
  assert.deepEqual(board.rows.map((r) => r.xp), board.rows.map((r) => r.xp).toSorted((a, b) => b - a));
  await redis.del(key);
  const again = (await call('GET', '/api/league')).body;
  assert.equal(again.rows.find((r) => r.me).xp, 260);
  assert.equal(again.size, board.size);
});

test('hafta kapanınca lig atlanır, şampiyon rozet alır, son 3 iner', async () => {
  const week = addDays(weekStart(), -7);
  const users = [];
  for (let i = 0; i < 12; i++) users.push(await newUser(`Kişi ${i}`));
  await query('UPDATE users SET league = 1 WHERE id = ANY($1::uuid[])', [users.map((u) => u.id)]);
  for (const [i, u] of users.entries()) {
    await query('INSERT INTO weekly_scores (user_id, week_start, league, xp) VALUES ($1, $2, 1, $3)', [u.id, week, 1000 - i * 10]);
  }
  await redis.del(`lig:kapandi:${weekStart()}`);
  await Promise.all([closeFinishedWeeks(), closeFinishedWeeks()]);
  const { rows } = await query('SELECT id, league FROM users WHERE id = ANY($1::uuid[])', [users.map((u) => u.id)]);
  const league = new Map(rows.map((r) => [r.id, r.league]));
  assert.deepEqual(users.map((u) => league.get(u.id)), [2, 2, 2, 1, 1, 1, 1, 1, 1, 0, 0, 0]);
  assert.deepEqual(Object.keys((await users[0].call('GET', '/api/progress')).body.badges).sort(), ['haftanin-sampiyonu', 'lig-atladi']);
  assert.deepEqual(Object.keys((await users[1].call('GET', '/api/progress')).body.badges), ['lig-atladi']);
  assert.deepEqual((await users[0].call('GET', '/api/league')).body.lastWeek, { league: 1, xp: 1000, rank: 1 });
});

test('tam ad gizlenir', () => {
  assert.equal(shortName('  Elif   Su ışık '), 'Elif I.');
  assert.equal(shortName('Can'), 'Can');
});
