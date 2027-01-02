import { Router } from 'express';
import { pool } from './db.js';

export const materiRouter = Router();

const TABEL = {
  kosakata: {
    nama: 'kosakata',
    awal: 'kata',
    cari: ['kata', 'bacaan', 'romaji', 'arti_en', 'arti_id'],
  },
  kanji: {
    nama: 'kanji',
    awal: 'kanji',
    cari: ['kanji', 'baca_on', 'baca_on_latin', 'baca_kun', 'baca_kun_latin', 'arti_en', 'arti_id'],
  },
};
const LEVEL = ['N5', 'N4'];

function bacaParam(req, res) {
  const t = TABEL[req.params.jenis];
  const level = String(req.query.level || 'N5').toUpperCase();
  if (!t || !LEVEL.includes(level)) {
    res.status(400).json({ error: 'Jenis atau level tidak valid' });
    return null;
  }
  return { t, level };
}

materiRouter.get('/:jenis/satuan', async (req, res) => {
  const p = bacaParam(req, res);
  if (!p) return;
  try {
    const r = await pool.query(
      `SELECT satuan, COUNT(*)::int AS jumlah,
              (array_agg(${p.t.awal} ORDER BY urutan))[1:3] AS contoh
       FROM ${p.t.nama}
       WHERE level = $1
       GROUP BY satuan
       ORDER BY satuan`,
      [p.level]
    );
    res.json({ level: p.level, jenis: req.params.jenis, satuan: r.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Gagal mengambil daftar satuan' });
  }
});

materiRouter.get('/:jenis/satuan/:no', async (req, res) => {
  const p = bacaParam(req, res);
  if (!p) return;
  const no = Number(req.params.no);
  if (!Number.isInteger(no) || no < 1) {
    return res.status(400).json({ error: 'Nomor satuan tidak valid' });
  }
  try {
    const r = await pool.query(
      `SELECT * FROM ${p.t.nama} WHERE level = $1 AND satuan = $2 ORDER BY urutan`,
      [p.level, no]
    );
    if (r.rows.length === 0) {
      return res.status(404).json({ error: 'Satuan tidak ditemukan' });
    }
    res.json({ level: p.level, jenis: req.params.jenis, satuan: no, item: r.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Gagal mengambil isi satuan' });
  }
});

materiRouter.get('/:jenis/cari', async (req, res) => {
  const p = bacaParam(req, res);
  if (!p) return;
  const q = String(req.query.q || '').trim();
  if (q === '') return res.json({ level: p.level, item: [] });
  const pola = '%' + q.replace(/[\\%_]/g, (m) => '\\' + m) + '%';
  const where = p.t.cari.map((c) => `${c} ILIKE $2`).join(' OR ');
  try {
    const r = await pool.query(
      `SELECT * FROM ${p.t.nama}
       WHERE level = $1 AND (${where})
       ORDER BY satuan, urutan
       LIMIT 50`,
      [p.level, pola]
    );
    res.json({ level: p.level, jenis: req.params.jenis, item: r.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Pencarian gagal' });
  }
});