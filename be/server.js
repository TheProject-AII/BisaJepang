import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { pool } from './db.js';
import { authRouter } from './auth.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, app: 'BisaJepang API' });
});

app.get('/api/db-check', async (req, res) => {
  try {
    const r = await pool.query('SELECT NOW() AS waktu');
    res.json({ ok: true, waktu: r.rows[0].waktu });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ ok: false, error: 'Koneksi database gagal' });
  }
});

app.use('/api/auth', authRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server jalan di port ${port}`));
