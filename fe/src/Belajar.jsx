import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardActionArea,
  MenuItem,
  Select,
  Snackbar,
  Typography,
} from "@mui/material";
import Translate from "@mui/icons-material/Translate";
import MenuBook from "@mui/icons-material/MenuBook";
import AssignmentOutlined from "@mui/icons-material/AssignmentOutlined";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { useLevel } from "./level.js";
import logoHeader from "./assets/logo-header.png";

const Kanji = (
  <Box component="span" sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1 }}>
    字
  </Box>
);

const skills = [
  { title: "Kosakata", color: "#D32F2F", icon: <Translate /> },
  { title: "Kanji", color: "#ED8B00", icon: Kanji },
  { title: "Tata bahasa", color: "#1976D2", icon: <MenuBook /> },
];

export default function Belajar() {
  const [level, setLevel] = useLevel();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const soon = () => setMsg("Segera hadir");
  const buka = (s, teori) => {
    if (s.title === "Kosakata") {
      navigate(teori ? "/kosakata?tab=teori&jenis=kosakata" : "/kosakata?tab=latihan");
    } else if (s.title === "Kanji" && teori) {
      navigate("/kosakata?tab=teori&jenis=kanji");
    } else {
      soon();
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Box
          component="img"
          src={logoHeader}
          alt="LPK Ganbaru"
          sx={{ height: 56, display: "block" }}
        />
        <Select
          size="small"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          sx={{
            bgcolor: "#ececf0",
            fontWeight: 600,
            borderRadius: 3,
            "& fieldset": { border: "none" },
          }}
        >
          <MenuItem value="N5">JLPT N5</MenuItem>
          <MenuItem value="N4">JLPT N4</MenuItem>
        </Select>
      </Box>

      <Card variant="outlined" sx={{ borderRadius: 1.5, mb: 3 }}>
        <CardActionArea
          onClick={() => navigate(`/latihan/${level}`)}
          sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}
        >
          <AssignmentOutlined color="primary" fontSize="large" />
          <Box sx={{ flex: 1 }}>
            <Typography fontWeight={700}>Latihan ujian</Typography>
            <Typography variant="body2" color="text.secondary">
              Bank soal JLPT {level}
            </Typography>
          </Box>
          <ChevronRight />
        </CardActionArea>
      </Card>

      <Typography fontWeight={800} fontSize={18} sx={{ mb: 1.5 }}>
        Latihan per keterampilan
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 1.5,
          mb: 3,
        }}
      >
        {skills.map((s) => (
          <Card
            key={s.title}
            variant="outlined"
            sx={{ borderRadius: 1.5, borderColor: s.color, borderWidth: 2 }}
          >
            <CardActionArea
              onClick={() => buka(s, false)}
              sx={{
                p: 1.5,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                justifyContent: "flex-start",
              }}
            >
              <Box sx={{ color: s.color, display: "flex" }}>{s.icon}</Box>
              <Box>
                <Typography fontWeight={700}>{s.title}</Typography>
                <Typography variant="caption" color="text.secondary">
                  Belum ada soal
                </Typography>
              </Box>
            </CardActionArea>
          </Card>
        ))}
      </Box>

      <Typography fontWeight={800} fontSize={18} sx={{ mb: 1.5 }}>
        Teori
      </Typography>
      <Card variant="outlined" sx={{ borderRadius: 1.5 }}>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}>
          {skills.map((s) => (
            <CardActionArea
              key={s.title}
              onClick={() => buka(s, true)}
              sx={{
                py: 2,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 0.5,
              }}
            >
              <Box sx={{ color: s.color, display: "flex" }}>{s.icon}</Box>
              <Typography variant="body2">{s.title}</Typography>
            </CardActionArea>
          ))}
        </Box>
      </Card>

      <Snackbar
        open={!!msg}
        autoHideDuration={1500}
        onClose={() => setMsg("")}
        message={msg}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      />
    </Box>
  );
}
