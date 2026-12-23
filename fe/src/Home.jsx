import { useNavigate } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import { getUser, clearSession } from './api.js';

export default function Home() {
  const navigate = useNavigate();
  const user = getUser();

  function logout() {
    clearSession();
    navigate('/masuk');
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5">Halo, {user?.name}</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Peran: {user?.role === 'teacher' ? 'Guru' : 'Murid'}
      </Typography>
      <Button variant="outlined" onClick={logout}>
        Keluar
      </Button>
    </Box>
  );
}
