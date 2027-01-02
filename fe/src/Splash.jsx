import { Box, Typography } from '@mui/material';
import logo from './assets/logo.png';

export const SPLASH_MS = 5000;

export default function Splash() {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        bgcolor: '#fff',
        '@keyframes pop': {
          '0%': { opacity: 0, transform: 'scale(0.7)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
        '@keyframes rise': {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        '@keyframes fill': {
          '0%': { width: '0%' },
          '100%': { width: '100%' },
        },
      }}
    >
      <Box
        sx={{
          width: 170,
          height: 170,
          borderRadius: '50%',
          overflow: 'hidden',
          boxShadow: 3,
          bgcolor: '#fff',
          animation: 'pop 0.7s ease-out both',
        }}
      >
        <Box component="img" src={logo} alt="LPK Ganbaru" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </Box>
      <Typography fontWeight={800} fontSize={28} color="primary.main" sx={{ animation: 'rise 0.7s ease-out 0.3s both' }}>
        LPK Ganbaru
      </Typography>
      <Typography color="text.secondary" sx={{ animation: 'rise 0.7s ease-out 0.5s both' }}>
        Belajar bahasa Jepang N5 dan N4
      </Typography>
      <Box sx={{ mt: 3, width: 220, height: 8, borderRadius: 999, bgcolor: '#f3d9d9', overflow: 'hidden' }}>
        <Box
          sx={{
            height: '100%',
            width: '0%',
            borderRadius: 999,
            bgcolor: '#D32F2F',
            animation: `fill ${SPLASH_MS}ms ease-in-out forwards`,
          }}
        />
      </Box>
    </Box>
  );
}


