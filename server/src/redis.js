import { createClient } from 'redis';
import { config } from './config.js';

export const redis = createClient({ url: config.redisUrl, disableOfflineQueue: true });
redis.on('error', (err) => console.error('Redis bağlantı hatası:', err.message));

/** Önbellek: Redis'te varsa oradan, yoksa `load` ile üretip `ttl` saniye saklar. */
export async function cached(key, ttl, load) {
  const hit = await redis.get(`onbellek:${key}`);
  if (hit !== null) return JSON.parse(hit);
  const value = await load();
  await redis.set(`onbellek:${key}`, JSON.stringify(value), { EX: ttl });
  return value;
}

/** İçerik yeniden yüklenince eski önbellek silinir. */
export async function clearCache() {
  for await (const keys of redis.scanIterator({ MATCH: 'onbellek:*', COUNT: 100 })) {
    const list = Array.isArray(keys) ? keys : [keys];
    if (list.length > 0) await redis.del(list);
  }
}

/**
 * Hız sınırı: `seconds` saniyelik pencerede en çok `max` istek.
 * Sınır aşılınca kaç saniye beklemek gerektiğini, aşılmadıysa 0 döndürür.
 */
export async function hitLimit(key, max, seconds) {
  const window = Math.floor(Date.now() / 1000 / seconds);
  const name = `sinir:${key}:${window}`;
  const [count] = await redis.multi().incr(name).expire(name, seconds).exec();
  return Number(count) > max ? seconds - (Math.floor(Date.now() / 1000) % seconds) : 0;
}
