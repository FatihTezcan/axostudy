import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { config } from './config.js';
import { query } from './db.js';
import { redis } from './redis.js';

const scrypt = promisify(scryptCb);
const COOKIE = 'axo_oturum';
/** Oturum 14 gün; her kullanımda uzar. */
const SESSION_SECONDS = 14 * 24 * 60 * 60;

/* ---- Şifre ---- */

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password.normalize('NFKC'), salt, 64);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function checkPassword(password, stored) {
  const [kind, salt, key] = stored.split('$');
  if (kind !== 'scrypt') return false;
  const expected = Buffer.from(key, 'base64');
  const actual = await scrypt(password.normalize('NFKC'), Buffer.from(salt, 'base64'), expected.length);
  return timingSafeEqual(actual, expected);
}

// E-posta kayıtlı olmasa da aynı süre harcansın: yanıt süresinden hesap var mı anlaşılmasın
const DUMMY_HASH = await hashPassword(randomBytes(12).toString('hex'));

export async function findByCredentials(email, password) {
  const { rows } = await query('SELECT * FROM users WHERE email = $1 AND NOT is_sample', [email]);
  const ok = await checkPassword(password, rows[0]?.password_hash ?? DUMMY_HASH);
  return ok && rows[0] ? rows[0] : null;
}

/* ---- Oturum (Redis) ---- */

// Redis'te çerezin kendisi değil özeti durur: Redis okunsa bile oturum çalınamaz
const sessionKey = (token) => `oturum:${createHash('sha256').update(token).digest('hex')}`;

function readToken(req) {
  const match = /(?:^|;\s*)axo_oturum=([A-Za-z0-9_-]+)/.exec(req.headers.cookie ?? '');
  return match?.[1] ?? null;
}

const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: config.cookieSecure, path: '/' };

export async function startSession(res, userId) {
  const token = randomBytes(32).toString('base64url');
  await redis.set(sessionKey(token), userId, { EX: SESSION_SECONDS });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: SESSION_SECONDS * 1000 });
}

export async function endSession(req, res) {
  const token = readToken(req);
  if (token) await redis.del(sessionKey(token));
  res.clearCookie(COOKIE, cookieOptions);
}

/** Oturumu olan isteklerde req.user dolar. */
export async function loadUser(req, _res, next) {
  const token = readToken(req);
  if (token) {
    const userId = await redis.getEx(sessionKey(token), { type: 'EX', value: SESSION_SECONDS });
    if (userId) {
      const { rows } = await query('SELECT id, email, name, league FROM users WHERE id = $1', [userId]);
      req.user = rows[0];
    }
  }
  next();
}

export function requireUser(req, res, next) {
  if (req.user) next();
  else res.status(401).json({ error: 'Önce giriş yapmalısın.' });
}
