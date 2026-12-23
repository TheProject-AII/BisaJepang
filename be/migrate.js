import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './db.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');

await pool.query(
  'CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())'
);
const done = new Set(
  (await pool.query('SELECT name FROM schema_migrations')).rows.map((r) => r.name)
);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();

for (const f of files) {
  if (done.has(f)) continue;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(fs.readFileSync(path.join(dir, f), 'utf8'));
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [f]);
    await client.query('COMMIT');
    console.log('Dijalankan:', f);
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Gagal di', f, '-', e.message);
    process.exitCode = 1;
    break;
  } finally {
    client.release();
  }
}
await pool.end();
console.log('Selesai.');
