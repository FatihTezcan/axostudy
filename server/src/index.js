import { createApp } from './app.js';
import { config } from './config.js';
import { migrate, pool } from './db.js';
import { resetBoards } from './league.js';
import { redis } from './redis.js';
import { seedContent, seedUsers } from './seed.js';

await redis.connect();
await migrate();
await resetBoards();
await seedContent();
await seedUsers();

const server = createApp().listen(config.port, () => console.log(`axostudy sunucusu hazır: http://localhost:${config.port}`));

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(async () => {
      await Promise.allSettled([pool.end(), redis.close()]);
      process.exit(0);
    });
  });
}
