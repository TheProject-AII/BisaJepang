import { Typography } from '@mui/material'
import { useLocation } from 'react-router-dom'

/* Tampil di Profil, tepat di atas menu bawah */
export default function VersiTeks() {
  const { pathname } = useLocation()
  if (!pathname.startsWith('/profil')) return null

  return (
    <Typography
      variant="caption"
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 68,
        textAlign: 'center',
        color: 'text.disabled',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      Versi {__APP_VERSION__} (build {__APP_BUILD__})
    </Typography>
  )
}
