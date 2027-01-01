import express from 'express';
import { endSession, findByCredentials, hashPassword, loadUser, requireUser, startSession } from './auth.js';
import { query } from './db.js';
import { leaderboard } from './league.js';
import { dueReviews, getProgress, saveProgress } from './progress.js';
import { cached, hitLimit, redis } from './redis.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOUR = 3600;

const limit = (name, max, seconds, keyOf = (req) => req.ip) => async (req, res, next) => {
  const wait = await hitLimit(`${name}:${keyOf(req)}`, max, seconds);
  if (wait === 0) return next();
  res.set('Retry-After', String(wait));
  res.status(429).json({ error: 'Çok fazla deneme yaptın. Biraz bekleyip yeniden dene.' });
};

const emailOf = (req) => (typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '');
const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name });

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // önümüzde nginx var

  app.get('/api/health', async (_req, res) => {
    const [pg, rd] = await Promise.allSettled([query('SELECT 1'), redis.ping()]);
    const status = { app: 'axostudy', postgres: pg.status === 'fulfilled', redis: rd.status === 'fulfilled' };
    res.status(status.postgres && status.redis ? 200 : 503).json(status);
  });

  // Gövde yalnızca JSON kabul edilir: başka siteden form gönderilerek istek yaptırılamaz
  app.use((req, res, next) => {
    if (['GET', 'HEAD'].includes(req.method) || req.is('application/json')) next();
    else res.status(415).json({ error: 'İstek JSON olmalı.' });
  });
  app.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use(loadUser);
  app.use(limit('genel', 600, 60, (req) => req.user?.id ?? req.ip));
  app.use('/api/progress', express.json({ limit: '5mb' }));
  app.use(express.json({ limit: '20kb' }));

  /* ---- Hesap ---- */

  // Okulda bütün sınıf aynı adresten çıkabilir: adres sınırı geniş, hesap sınırı dar
  app.post('/api/auth/register', limit('kayit', 60, HOUR), async (req, res) => {
    const email = emailOf(req);
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().replace(/\s+/g, ' ') : '';
    const password = req.body?.password;
    if (name.length < 2 || name.length > 40) return res.status(400).json({ error: 'Adını 2 ile 40 harf arasında yaz.' });
    if (email.length > 200 || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'E-posta adresini kontrol et.' });
    if (typeof password !== 'string' || password.length < 8 || password.length > 200) {
      return res.status(400).json({ error: 'Şifren en az 8 karakter olmalı.' });
    }
    const { rows } = await query(
      'INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING *',
      [email, name, await hashPassword(password)]
    );
    if (!rows[0]) return res.status(409).json({ error: 'Bu e-posta ile bir hesap var. Giriş yapmayı dene.' });
    await startSession(res, rows[0].id);
    res.status(201).json({ user: publicUser(rows[0]) });
  });

  app.post(
    '/api/auth/login',
    limit('giris-adres', 300, 300),
    limit('giris-hesap', 10, 300, (req) => `${req.ip}:${emailOf(req)}`),
    async (req, res) => {
      const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 200) : '';
      const user = await findByCredentials(emailOf(req), password);
      if (!user) return res.status(401).json({ error: 'E-posta ya da şifre yanlış.' });
      await startSession(res, user.id);
      res.json({ user: publicUser(user) });
    }
  );

  app.post('/api/auth/logout', async (req, res) => {
    await endSession(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => res.json({ user: req.user ? publicUser(req.user) : null }));

  /* ---- İlerleme ---- */

  app.get('/api/progress', requireUser, async (req, res) => res.json(await getProgress(req.user.id)));

  app.put('/api/progress', requireUser, async (req, res) => {
    const { version, state } = req.body ?? {};
    if (!Number.isInteger(version) || version < 0 || typeof state !== 'object' || state === null || Array.isArray(state)) {
      return res.status(400).json({ error: 'Kayıt biçimi hatalı.' });
    }
    const saved = await saveProgress(req.user, version, state);
    if (saved) return res.json(saved);
    res.status(409).json(await getProgress(req.user.id));
  });

  app.get('/api/reviews', requireUser, async (req, res) => res.json({ reviews: await dueReviews(req.user.id) }));
  app.get('/api/league', requireUser, async (req, res) => res.json(await leaderboard(req.user)));

  /* ---- İçerik (Redis önbelleğinden) ---- */

  app.get('/api/curriculum', async (_req, res) => {
    res.json(
      await cached('mufredat', HOUR, async () => {
        const { rows } = await query(
          `SELECT w.week, t.id AS "topicId", t.unit_id AS "unitId", t.subject_id AS subject, t.title
           FROM curriculum_weeks w JOIN topics t ON t.id = w.topic_id JOIN subjects s ON s.id = t.subject_id
           ORDER BY w.week, s.position, t.position`
        );
        return Array.from({ length: 36 }, (_, i) => ({
          week: i + 1,
          topics: rows.filter((r) => r.week === i + 1).map(({ week: _week, ...topic }) => topic),
        }));
      })
    );
  });

  app.get('/api/topics/:id', async (req, res) => {
    const id = req.params.id.slice(0, 40);
    const topic = await cached(`konu:${id}`, HOUR, async () => {
      const { rows } = await query(
        `SELECT t.id, t.subject_id AS subject, t.unit_id AS "unitId", t.title, t.outcomes, n.body AS note,
                ARRAY(SELECT q.id FROM quizzes q WHERE q.topic_id = t.id ORDER BY q.kind DESC, q.no) AS quizzes
         FROM topics t LEFT JOIN notes n ON n.topic_id = t.id WHERE t.id = $1`,
        [id]
      );
      return rows[0] ?? null;
    });
    if (topic) res.json(topic);
    else res.status(404).json({ error: 'Böyle bir konu yok.' });
  });

  app.get('/api/quizzes/:id', async (req, res) => {
    const id = req.params.id.slice(0, 40);
    const questions = await cached(`test:${id}`, HOUR, async () => {
      const { rows } = await query(
        'SELECT id, type, prompt, options, answer, explanation FROM questions WHERE quiz_id = $1 ORDER BY position',
        [id]
      );
      return rows;
    });
    if (questions.length > 0) res.json({ id, questions });
    else res.status(404).json({ error: 'Böyle bir test yok.' });
  });

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Böyle bir adres yok.' }));

  app.use((err, _req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'İstek okunamadı.' });
    console.error(err);
    res.status(500).json({ error: 'Sunucuda bir sorun oldu. Biraz sonra yeniden dene.' });
  });

  return app;
}
