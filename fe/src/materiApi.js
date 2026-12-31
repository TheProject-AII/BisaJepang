const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function ambil(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error('Gagal memuat materi');
  return res.json();
}

export function ambilLevel(lv) {
  return (
    (Array.isArray(lv) ? lv[0] : typeof lv === 'string' ? lv : lv && lv.level) ||
    'N5'
  );
}

export const daftarSatuan = (jenis, level) =>
  ambil(`/api/materi/${jenis}/satuan?level=${level}`);

export const isiSatuan = (jenis, level, no) =>
  ambil(`/api/materi/${jenis}/satuan/${no}?level=${level}`);

export const cariMateri = (jenis, level, q) =>
  ambil(`/api/materi/${jenis}/cari?level=${level}&q=${encodeURIComponent(q)}`);