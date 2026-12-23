import { useNavigate } from 'react-router-dom';
import { Box, Button, Card, Typography } from '@mui/material';
import { clearSession, getUser } from './api.js';

export default function Profil() {
  const navigate = useNavigate();
  const user = getUser();

  function logout() {
    clearSession();
    navigate('/masuk');
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography fontWeight={800} fontSize={22} sx={{ mb: 2 }}>
        Profil
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
            fontWeight: 800,
          }}
        >
          {(user?.name || '?').charAt(0).toUpperCase()}
        </Box>
        <Box>
          <Typography fontWeight={700}>{user?.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.email} · {user?.role === 'teacher' ? 'Guru' : 'Murid'}
          </Typography>
        </Box>
      </Box>

      <Card variant="outlined" sx={{ borderRadius: 3, p: 2, mb: 3 }}>
        <Typography fontWeight={700}>Kemajuan belajar</Typography>
        <Typography variant="body2" color="text.secondary">
          Belum ada data. Mulai belajar dari tab Belajar.
        </Typography>
      </Card>

      <Button variant="outlined" fullWidth onClick={logout} sx={{ borderRadius: 999 }}>
        Keluar
      </Button>
    </Box>
  );
}
