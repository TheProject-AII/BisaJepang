import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  ButtonBase,
  CircularProgress,
  IconButton,
  InputAdornment,
  LinearProgress,
  Snackbar,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBack from "@mui/icons-material/ArrowBack";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircle from "@mui/icons-material/CheckCircle";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { useLevel } from "./level.js";
import { ambilLevel, cariMateri, daftarSatuan } from "./materiApi.js";
import ItemMateri from "./ItemMateri.jsx";

const MONDAI = "\u3082\u3093\u3060\u3044";
const HURUF = { kanji: "\u6F22", kosakata: "\u8A9E" };

const LATIHAN = [
  { no: 1, nama: "Cara baca kanji" },
  { no: 2, nama: "Penulisan kata" },
  { no: 3, nama: "Makna sesuai konteks" },
  { no: 4, nama: "Parafrase (sinonim)" },
];

function Bar({ nilai = 0 }) {
  return (
    <LinearProgress
      variant="determinate"
      value={nilai}
      sx={{
        height: 6,
        borderRadius: 3,
        bgcolor: "#ececec",
        "& .MuiLinearProgress-bar": { borderRadius: 3 },
      }}
    />
  );
}

export default function Kosakata() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [pesan, setPesan] = useState("");
  const [daftar, setDaftar] = useState([]);
  const [memuat, setMemuat] = useState(false);
  const [gagal, setGagal] = useState(false);
  const [q, setQ] = useState("");
  const [hasil, setHasil] = useState(null);

  const level = ambilLevel(useLevel());

  const tab = params.get("tab") === "teori" ? "teori" : "latihan";
  const jenis = params.get("jenis") === "kosakata" ? "kosakata" : "kanji";

  function ubah(tabBaru, jenisBaru) {
    setQ("");
    setParams({ tab: tabBaru, jenis: jenisBaru }, { replace: true });
  }

  useEffect(() => {
    if (tab !== "teori") return;
    let batal = false;
    setMemuat(true);
    setGagal(false);
    daftarSatuan(jenis, level)
      .then((d) => { if (!batal) setDaftar(d.satuan); })
      .catch(() => { if (!batal) setGagal(true); })
      .finally(() => { if (!batal) setMemuat(false); });
    return () => { batal = true; };
  }, [tab, jenis, level]);

  useEffect(() => {
    const kata = q.trim();
    if (tab !== "teori" || kata === "") {
      setHasil(null);
      return;
    }
    let batal = false;
    const t = setTimeout(() => {
      cariMateri(jenis, level, kata)
        .then((d) => { if (!batal) setHasil(d.item); })
        .catch(() => { if (!batal) setHasil([]); });
    }, 300);
    return () => { batal = true; clearTimeout(t); };
  }, [q, tab, jenis, level]);

  const total = daftar.reduce((a, s) => a + s.jumlah, 0);
  const satuanKata = jenis === "kanji" ? "kanji" : "kata";

  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: "#e9e9ee", display: "flex", justifyContent: "center" }}>
      <Box sx={{ width: "100%", maxWidth: 440, minHeight: "100dvh", bgcolor: "#f4f4f4" }}>
        {/* Judul */}
        <Box sx={{ bgcolor: "#f7f7f7", height: 56, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <IconButton onClick={() => navigate("/belajar")} sx={{ position: "absolute", left: 8 }}>
            <ArrowBack />
          </IconButton>
          <Typography fontWeight={700} fontSize={18}>Kosakata</Typography>
        </Box>

        {/* Tab Latihan / Teori */}
        <Box sx={{ bgcolor: "#fff" }}>
          <Tabs
            value={tab}
            onChange={(e, v) => ubah(v, jenis)}
            variant="fullWidth"
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab value="latihan" label={`Latihan ${level}`} sx={{ textTransform: "none", fontWeight: 600 }} />
            <Tab value="teori" label={`Teori ${level}`} sx={{ textTransform: "none", fontWeight: 600 }} />
          </Tabs>
        </Box>

        {tab === "latihan" ? (
          <Box sx={{ p: 2 }}>
            {/* Statistik */}
            <Box
              sx={{
                background: "linear-gradient(135deg, #e53935 0%, #c62828 100%)",
                color: "#fff",
                borderRadius: 3,
                p: 2.5,
                mb: 2,
              }}
            >
              <Typography fontSize={14}>Dijawab <b>0</b></Typography>
              <Typography fontSize={14} sx={{ mb: 1.5 }}>Benar <b>0</b></Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <LinearProgress
                  variant="determinate"
                  value={0}
                  sx={{
                    flex: 1,
                    height: 8,
                    borderRadius: 4,
                    bgcolor: "rgba(255,255,255,0.35)",
                    "& .MuiLinearProgress-bar": { bgcolor: "#fff", borderRadius: 4 },
                  }}
                />
                <Typography fontSize={13}>0%</Typography>
              </Box>
            </Box>

            {/* Kartu latihan */}
            {LATIHAN.map((l) => (
              <ButtonBase
                key={l.no}
                onClick={() => setPesan("Soal segera hadir")}
                sx={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  bgcolor: "#fff",
                  borderRadius: 3,
                  p: 2,
                  mb: 1.5,
                }}
              >
                <Typography fontWeight={700} sx={{ mb: 0.5 }}>
                  {MONDAI} {l.no} - {l.nama}
                </Typography>
                <Typography fontSize={13} color="text.secondary" sx={{ mb: 0.5 }}>
                  Tingkat yang tepat: 0% (0/0)
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Typography fontSize={13} color="text.secondary">Kemajuan (0/0)</Typography>
                  <Box sx={{ flex: 1 }}><Bar /></Box>
                </Box>
              </ButtonBase>
            ))}

            {/* Ulang soal salah */}
            <ButtonBase
              onClick={() => setPesan("Belum ada soal yang salah")}
              sx={{
                width: "100%",
                textAlign: "left",
                justifyContent: "space-between",
                background: "linear-gradient(90deg, #ef5350 0%, #d32f2f 100%)",
                color: "#fff",
                borderRadius: 3,
                p: 2.5,
                mt: 1,
              }}
            >
              <Box>
                <Typography fontWeight={700} fontSize={17}>Ulangi soal yang salah</Typography>
                <Typography fontSize={13} sx={{ opacity: 0.9, mt: 0.5 }}>Pertanyaan: 0</Typography>
              </Box>
              <ChevronRight />
            </ButtonBase>
          </Box>
        ) : (
          <Box>
            {/* Toggle Kanji / Kosakata */}
            <Box sx={{ bgcolor: "#fff", display: "flex", gap: 1.5, px: 2, pb: 1.5, pt: 1.5 }}>
              {[
                ["kanji", "Kanji"],
                ["kosakata", "Kosakata"],
              ].map(([k, nama]) => (
                <ButtonBase
                  key={k}
                  onClick={() => ubah("teori", k)}
                  sx={{
                    flex: 1,
                    height: 40,
                    borderRadius: 999,
                    fontWeight: jenis === k ? 700 : 400,
                    color: jenis === k ? "primary.main" : "text.secondary",
                    bgcolor: jenis === k ? "#fdeaea" : "#efefef",
                  }}
                >
                  {nama}
                </ButtonBase>
              ))}
            </Box>

            <Box sx={{ p: 2 }}>
              <TextField
                fullWidth
                size="small"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={jenis === "kanji" ? "Cari kanji, bacaan, atau arti" : "Cari kata, bacaan, atau arti"}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start"><SearchIcon /></InputAdornment>
                  ),
                }}
                sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 2, bgcolor: "#fff" } }}
              />

              {q.trim() !== "" ? (
                <Box>
                  {hasil === null && (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                      <CircularProgress size={24} />
                    </Box>
                  )}
                  {hasil !== null && hasil.length === 0 && (
                    <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                      Tidak ada hasil
                    </Typography>
                  )}
                  {hasil !== null && hasil.map((x) => (
                    <ItemMateri key={x.id} jenis={jenis} item={x} tampilSatuan />
                  ))}
                </Box>
              ) : (
                <Box>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 1,
                      bgcolor: "#fff",
                      borderRadius: 999,
                      px: 1.5,
                      py: 0.75,
                      mb: 2,
                    }}
                  >
                    <CheckCircle color="primary" fontSize="small" />
                    <Typography fontWeight={700}>
                      0/{total} {satuanKata}
                    </Typography>
                  </Box>

                  {memuat && (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                      <CircularProgress size={28} />
                    </Box>
                  )}
                  {gagal && (
                    <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                      Gagal memuat materi. Coba lagi.
                    </Typography>
                  )}

                  {!memuat && !gagal && (
                    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1.5 }}>
                      {daftar.map((s) => (
                        <ButtonBase
                          key={s.satuan}
                          onClick={() => navigate(`/materi/${jenis}/${s.satuan}`)}
                          sx={{ flexDirection: "column", gap: 0.5 }}
                        >
                          <Box
                            sx={{
                              width: "100%",
                              aspectRatio: "1 / 1",
                              bgcolor: "#fff",
                              borderRadius: 3,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Box
                              sx={{
                                width: "56%",
                                aspectRatio: "1 / 1",
                                borderRadius: 2,
                                bgcolor: "#fdeaea",
                                color: "primary.main",
                                fontSize: 26,
                                fontWeight: 800,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {HURUF[jenis]}
                            </Box>
                          </Box>
                          <Typography fontSize={13}>Satuan {s.satuan}</Typography>
                          <Typography fontSize={11} color="text.secondary">
                            {s.jumlah} {satuanKata}
                          </Typography>
                        </ButtonBase>
                      ))}
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          </Box>
        )}

        <Snackbar
          open={!!pesan}
          autoHideDuration={1800}
          onClose={() => setPesan("")}
          message={pesan}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        />
      </Box>
    </Box>
  );
}