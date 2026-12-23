import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from './db.js';

export const authRouter = express.Router();

function makeToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Belum login' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Sesi tidak valid, silakan login ulang' });
  }
}

authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 8) {
    return res
      .status(400)
      .json({ error: 'Nama, email, dan sandi (minimal 8 karakter) wajib diisi' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const r = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, lower($2), $3, 'student') RETURNING id, name, email, role",
      [name, email, hash]
    );
    const user = r.rows[0];
    res.status(201).json({ token: makeToken(user), user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email sudah terdaftar' });
    }
    console.error(err.message);
    res.status(500).json({ error: 'Terjadi kesalahan' });
  }
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan sandi wajib diisi' });
  }
  try {
    const r = await pool.query(
      'SELECT id, name, email, role, password_hash FROM users WHERE email = lower($1)',
      [email]
    );
    const u = r.rows[0];
    const ok = u && u.password_hash && (await bcrypt.compare(password, u.password_hash));
    if (!ok) return res.status(401).json({ error: 'Email atau sandi salah' });
    const user = { id: u.id, name: u.name, email: u.email, role: u.role };
    res.json({ token: makeToken(user), user });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Terjadi kesalahan' });
  }
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const r = await pool.query(
    'SELECT id, name, email, role FROM users WHERE id = $1',
    [req.user.id]
  );
  if (!r.rows[0]) return res.status(404).json({ error: 'Akun tidak ditemukan' });
  res.json({ user: r.rows[0] });
});
