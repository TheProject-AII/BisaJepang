CREATE TABLE IF NOT EXISTS kosakata (
  id SERIAL PRIMARY KEY,
  level TEXT NOT NULL CHECK (level IN ('N5', 'N4')),
  satuan INT NOT NULL,
  urutan INT NOT NULL,
  kata TEXT NOT NULL,
  bacaan TEXT,
  romaji TEXT,
  arti_en TEXT,
  arti_id TEXT,
  contoh TEXT,
  sumber TEXT,
  status_periksa TEXT NOT NULL DEFAULT 'Belum diperiksa'
);
CREATE UNIQUE INDEX IF NOT EXISTS kosakata_unik ON kosakata (level, kata, (COALESCE(bacaan, '')));
CREATE INDEX IF NOT EXISTS kosakata_satuan ON kosakata (level, satuan, urutan);

CREATE TABLE IF NOT EXISTS kanji (
  id SERIAL PRIMARY KEY,
  level TEXT NOT NULL CHECK (level IN ('N5', 'N4')),
  satuan INT NOT NULL,
  urutan INT NOT NULL,
  kanji TEXT NOT NULL,
  baca_on TEXT,
  baca_on_latin TEXT,
  baca_kun TEXT,
  baca_kun_latin TEXT,
  arti_en TEXT,
  arti_id TEXT,
  goresan INT,
  sumber TEXT,
  status_periksa TEXT NOT NULL DEFAULT 'Belum diperiksa'
);
CREATE UNIQUE INDEX IF NOT EXISTS kanji_unik ON kanji (level, kanji);
CREATE INDEX IF NOT EXISTS kanji_satuan ON kanji (level, satuan, urutan);
