import path from 'node:path';

/** Bütün ayarlar ortam değişkenlerinden gelir (bkz. .env.example). */
function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} ortam değişkeni eksik. Örnek değerler için .env.example dosyasına bak.`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3001),
  databaseUrl: required('DATABASE_URL'),
  redisUrl: required('REDIS_URL'),
  /** Site https üzerinden yayınlanıyorsa true: oturum çerezi yalnızca https ile gider. */
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  /** Sıralamaya "örnek" etiketli öğrenciler eklensin mi */
  sampleStudents: process.env.SAMPLE_STUDENTS !== 'false',
  contentDir: process.env.CONTENT_DIR ?? path.resolve(import.meta.dirname, '../../kaynaklar'),
  timeZone: 'Europe/Istanbul',
};
