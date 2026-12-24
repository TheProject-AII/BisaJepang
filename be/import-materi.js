import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";
import * as dbmod from "./db.js";

const pool = dbmod.default ?? dbmod.pool;
if (!pool) throw new Error("db.js tidak mengekspor pool");

const FOLDER = path.join(path.dirname(fileURLToPath(import.meta.url)), "data");
const UKURAN = { kanji: 20, kosakata: 50 };

const teks = (v) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};
const angka = (v) => {
  const s = String(v ?? "").trim().replace(",", ".");
  const n = Number(s);
  return s !== "" && Number.isFinite(n) ? Math.round(n) : null;
};

function bacaCsv(nama, kolomWajib) {
  const file = path.join(FOLDER, nama);
  if (!fs.existsSync(file)) {
    console.warn(`Lewati: ${nama} tidak ada di be/data`);
    return null;
  }
  const rows = parse(fs.readFileSync(file), {
    delimiter: ";",
    bom: true,
    columns: true,
    skip_empty_lines: true,
  });
  if (rows.length && !(kolomWajib in rows[0])) {
    throw new Error(`Kolom "${kolomWajib}" tidak ditemukan di ${nama}`);
  }
  return rows;
}

function siapkanKosakata(rows) {
  const urut = { N5: 0, N4: 0 };
  const lihat = new Set();
  const out = [];
  for (const r of rows) {
    const level = teks(r["Level"]);
    if (level !== "N5" && level !== "N4") continue;
    const kata = teks(r["Kata"]);
    if (!kata) continue;
    const bacaan = teks(r["Bacaan"]);
    const kunci = `${level}|${kata}|${bacaan ?? ""}`;
    if (lihat.has(kunci)) {
      console.warn("Dobel dilewati:", kunci);
      continue;
    }
    lihat.add(kunci);
    const idx = urut[level]++;
    out.push({
      level,
      satuan: angka(r["Unit"]) ?? Math.floor(idx / UKURAN.kosakata) + 1,
      urutan: idx + 1,
      kata,
      bacaan,
      romaji: teks(r["Romaji"]),
      arti_en: teks(r["Arti Inggris (acuan)"]),
      arti_id: teks(r["Arti (Indonesia)"]),
      contoh: teks(r["Contoh kalimat"]),
      sumber: teks(r["Sumber data"]),
      status: teks(r["Status periksa"]) ?? "Belum diperiksa",
    });
  }
  return out;
}

function siapkanKanji(rows) {
  const urut = { N5: 0, N4: 0 };
  const lihat = new Set();
  const out = [];
  for (const r of rows) {
    const level = teks(r["Level"]);
    if (level !== "N5" && level !== "N4") continue;
    const kanji = teks(r["Kanji"]);
    if (!kanji) continue;
    const kunci = `${level}|${kanji}`;
    if (lihat.has(kunci)) {
      console.warn("Dobel dilewati:", kunci);
      continue;
    }
    lihat.add(kunci);
    const idx = urut[level]++;
    out.push({
      level,
      satuan: angka(r["Unit"]) ?? Math.floor(idx / UKURAN.kanji) + 1,
      urutan: idx + 1,
      kanji,
      baca_on: teks(r["Baca on"]),
      baca_on_latin: teks(r["Baca on (latin)"]),
      baca_kun: teks(r["Baca kun"]),
      baca_kun_latin: teks(r["Baca kun (latin)"]),
      arti_en: teks(r["Arti Inggris (acuan)"]),
      arti_id: teks(r["Arti (Indonesia)"]),
      goresan: angka(r["Jumlah goresan"]),
      sumber: teks(r["Sumber data"]),
      status: teks(r["Status periksa"]) ?? "Belum diperiksa",
    });
  }
  return out;
}

function potong(daftar, ukuran = 200) {
  const hasil = [];
  for (let i = 0; i < daftar.length; i += ukuran) hasil.push(daftar.slice(i, i + ukuran));
  return hasil;
}

async function simpanKosakata(client, daftar) {
  for (const b of potong(daftar)) {
    const k = (nama) => b.map((x) => x[nama]);
    await client.query(
      `INSERT INTO kosakata (level, satuan, urutan, kata, bacaan, romaji, arti_en, arti_id, contoh, sumber, status_periksa)
       SELECT * FROM unnest($1::text[], $2::int[], $3::int[], $4::text[], $5::text[], $6::text[], $7::text[], $8::text[], $9::text[], $10::text[], $11::text[])
       ON CONFLICT (level, kata, (COALESCE(bacaan, ''))) DO UPDATE SET
         satuan = EXCLUDED.satuan,
         urutan = EXCLUDED.urutan,
         romaji = EXCLUDED.romaji,
         arti_en = EXCLUDED.arti_en,
         arti_id = COALESCE(EXCLUDED.arti_id, kosakata.arti_id),
         contoh = EXCLUDED.contoh,
         sumber = EXCLUDED.sumber`,
      [k("level"), k("satuan"), k("urutan"), k("kata"), k("bacaan"), k("romaji"), k("arti_en"), k("arti_id"), k("contoh"), k("sumber"), k("status")]
    );
  }
}

async function simpanKanji(client, daftar) {
  for (const b of potong(daftar)) {
    const k = (nama) => b.map((x) => x[nama]);
    await client.query(
      `INSERT INTO kanji (level, satuan, urutan, kanji, baca_on, baca_on_latin, baca_kun, baca_kun_latin, arti_en, arti_id, goresan, sumber, status_periksa)
       SELECT * FROM unnest($1::text[], $2::int[], $3::int[], $4::text[], $5::text[], $6::text[], $7::text[], $8::text[], $9::text[], $10::text[], $11::int[], $12::text[], $13::text[])
       ON CONFLICT (level, kanji) DO UPDATE SET
         satuan = EXCLUDED.satuan,
         urutan = EXCLUDED.urutan,
         baca_on = EXCLUDED.baca_on,
         baca_on_latin = EXCLUDED.baca_on_latin,
         baca_kun = EXCLUDED.baca_kun,
         baca_kun_latin = EXCLUDED.baca_kun_latin,
         arti_en = EXCLUDED.arti_en,
         arti_id = COALESCE(EXCLUDED.arti_id, kanji.arti_id),
         goresan = EXCLUDED.goresan,
         sumber = EXCLUDED.sumber`,
      [k("level"), k("satuan"), k("urutan"), k("kanji"), k("baca_on"), k("baca_on_latin"), k("baca_kun"), k("baca_kun_latin"), k("arti_en"), k("arti_id"), k("goresan"), k("sumber"), k("status")]
    );
  }
}

async function main() {
  const rowsKosakata = bacaCsv("kosakata.csv", "Kata");
  const rowsKanji = bacaCsv("kanji.csv", "Kanji");
  if (!rowsKosakata && !rowsKanji) {
    throw new Error("Tidak ada file CSV di be/data");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (rowsKosakata) await simpanKosakata(client, siapkanKosakata(rowsKosakata));
    if (rowsKanji) await simpanKanji(client, siapkanKanji(rowsKanji));
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }

  for (const tabel of ["kosakata", "kanji"]) {
    const { rows } = await pool.query(
      `SELECT level, COUNT(*)::int AS jumlah, MAX(satuan)::int AS satuan FROM ${tabel} GROUP BY level ORDER BY level DESC`
    );
    console.log(`\n${tabel}:`);
    console.table(rows);
  }
  await pool.end();
}

main().catch((e) => {
  console.error("Impor gagal:", e.message);
  process.exit(1);
});
