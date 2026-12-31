import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, CircularProgress, IconButton, Typography } from "@mui/material";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { useLevel } from "./level.js";
import { ambilLevel, isiSatuan } from "./materiApi.js";
import ItemMateri from "./ItemMateri.jsx";

export default function SatuanIsi() {
  const navigate = useNavigate();
  const { jenis, no } = useParams();
  const level = ambilLevel(useLevel());
  const [item, setItem] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let batal = false;
    setMemuat(true);
    setGagal(false);
    isiSatuan(jenis, level, no)
      .then((d) => { if (!batal) setItem(d.item); })
      .catch(() => { if (!batal) setGagal(true); })
      .finally(() => { if (!batal) setMemuat(false); });
    return () => { batal = true; };
  }, [jenis, level, no]);

  const kembali = () => navigate(`/kosakata?tab=teori&jenis=${jenis}`, { replace: true });

  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: "#e9e9ee", display: "flex", justifyContent: "center" }}>
      <Box sx={{ width: "100%", maxWidth: 440, minHeight: "100dvh", bgcolor: "#f4f4f4" }}>
        <Box sx={{ bgcolor: "#f7f7f7", height: 56, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <IconButton onClick={kembali} sx={{ position: "absolute", left: 8 }}>
            <ArrowBack />
          </IconButton>
          <Typography fontWeight={700} fontSize={18}>
            {jenis === "kanji" ? "Kanji" : "Kosakata"} {level} - Satuan {no}
          </Typography>
        </Box>

        <Box sx={{ p: 2 }}>
          {memuat && (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={28} />
            </Box>
          )}
          {gagal && (
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              Gagal memuat materi. Coba lagi.
            </Typography>
          )}
          {!memuat && !gagal && item.map((x) => (
            <ItemMateri key={x.id} jenis={jenis} item={x} />
          ))}
        </Box>
      </Box>
    </Box>
  );
}