import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Card, IconButton, Snackbar, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import ArrowBackIosNew from '@mui/icons-material/ArrowBackIosNew';
import logoHeader from './assets/logo-header.png';

const PASS = { N5: 80, N4: 90 };

function buildTabs(level) {
  return {
    full: {
      label: 'Full Test',
      items: [1, 2, 3].map((n) => ({ title: `Uji ${n} - JLPT ${level}`, minutes: null, pass: PASS[level] })),
    },
    mini: {
      label: 'Mini Test',
      items: [1, 2, 3].map((n) => ({ title: `Uji ${n} - JLPT ${level}`, minutes: null, pass: null })),
    },
    skill: {
      label: 'Skill Test',
      items: ['Kosakata', 'Kanji', 'Tata bahasa'].map((s) => ({ title: `Tes ${s} 1 - JLPT ${level}`, minutes: null, pass: null })),
    },
  };
}

export default function LatihanUjian() {
  const navigate = useNavigate();
  const { level } = useParams();
  const lv = (level || '').toUpperCase();
  const [tab, setTab] = useState('full');
  const [msg, setMsg] = useState('');

  if (!PASS[lv]) return <Navigate to="/latihan" replace />;
  const tabs = buildTabs(lv);

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#e9e9ee', display: 'flex', justifyContent: 'center' }}>
      <Box sx={{ width: '100%', maxWidth: 440, minHeight: '100dvh', bgcolor: '#f4f4f6', position: 'relative' }}>
        <Box sx={{ bgcolor: '#fff', display: 'flex', alignItems: 'center', px: 1, height: 56, position: 'sticky', top: 0, zIndex: 2 }}>
          <IconButton onClick={() => navigate(-1)}>
            <ArrowBackIosNew fontSize="small" />
          </IconButton>
          <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mr: 5 }}>
            <Box component="img" src={logoHeader} alt="LPK Ganbaru" sx={{ height: 44, display: "block" }} />
            <Typography fontWeight={800} fontSize={20} sx={{ color: "#ED8B00" }}>{lv}</Typography>
          </Box>
        </Box>

        <Box sx={{ p: 2 }}>
          <ToggleButtonGroup
            exclusive
            fullWidth
            value={tab}
            onChange={(_, v) => v && setTab(v)}
            sx={{
              bgcolor: '#ececf0',
              borderRadius: 3,
              p: 0.5,
              mb: 2,
              '& .MuiToggleButton-root': {
                border: 0,
                borderRadius: 2.5,
                textTransform: 'none',
                fontWeight: 600,
                color: 'text.primary',
                '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'primary.main', color: '#fff' },
              },
            }}
          >
            {Object.entries(tabs).map(([key, t]) => (
              <ToggleButton key={key} value={key}>
                {t.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          <Box sx={{ display: 'grid', gap: 1.5 }}>
            {tabs[tab].items.map((it) => (
              <Card key={it.title} elevation={0} sx={{ borderRadius: 4, p: 2 }}>
                <Typography fontWeight={700}>{it.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Waktu: {it.minutes ?? '-'} menit • Nilai kelulusan: {it.pass ?? '-'}
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => setMsg('Segera hadir')}
                  sx={{ borderRadius: 2, textTransform: 'none', px: 3, fontWeight: 700 }}
                >
                  Mulai
                </Button>
              </Card>
            ))}
          </Box>
        </Box>

        <Snackbar
          open={!!msg}
          autoHideDuration={1500}
          onClose={() => setMsg('')}
          message={msg}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        />
      </Box>
    </Box>
  );
}

