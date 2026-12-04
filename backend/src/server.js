import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './config/database.js';

async function start() {
  try {
    await pool.query('SELECT 1');
    const app = createApp();
    app.listen(env.port, () => {
      console.log(`[server] ZunoTech Hackathon API listening on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('[server] Startup failed:', err.message);
    process.exit(1);
  }
}

start();

