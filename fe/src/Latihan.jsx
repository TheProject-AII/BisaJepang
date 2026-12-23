import { useNavigate } from 'react-router-dom';
import { Box, Card, CardActionArea, Chip, Typography } from '@mui/material';
import ChevronRight from '@mui/icons-material/ChevronRight';

const levels = [
  { code: 'N5', title: 'Dasar', tests: 0 },
  { code: 'N4', title: 'Dasar lanjutan', tests: 0 },
];

export default function Latihan() {
  const navigate = useNavigate();

  return (
    <Box sx={{ p: 2 }}>
      <Typography fontWeight={800} fontSize={22} sx={{ mb: 2 }}>
        Latihan ujian
      </Typography>
      <Typography fontWeight={700} sx={{ mb: 1.5 }}>
        Pilih level latihan
      </Typography>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {levels.map((l) => (
          <Card key={l.code} variant="outlined" sx={{ borderRadius: 3 }}>
            <CardActionArea onClick={() => navigate(`/latihan/${l.code}`)} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 2,
                  bgcolor: 'primary.main',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 20,
                }}
              >
                {l.code}
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={700}>{l.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {l.tests} tes
                </Typography>
              </Box>
              <Chip size="small" label={`Poin lulus: ${l.code === 'N5' ? 80 : 90}`} variant="outlined" />
              <ChevronRight />
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
