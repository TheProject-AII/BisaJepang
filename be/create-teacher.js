import 'dotenv/config';
import bcrypt from 'bcrypt';
import { pool } from './db.js';

const [name, email] = process.argv.slice(2);
const pw = process.env.NEW_PW;

if (!name || !email || !pw || pw.length < 8) {
  console.error('Pakai: node create-teacher.js "Nama" email (sandi lewat NEW_PW, minimal 8 karakter)');
  process.exit(1);
}

const hash = await bcrypt.hash(pw, 10);
await pool.query(
  "INSERT INTO users (name, email, password_hash, role) VALUES ($1, lower($2), $3, 'teacher') ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'teacher'",
  [name, email, hash]
);
console.log('Akun guru siap:', email);
await pool.end();
