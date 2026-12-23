import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BottomNavigation, BottomNavigationAction, Box, Paper } from '@mui/material';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';

const tabs = [
  { path: '/belajar', label: 'Belajar', icon: <SchoolOutlined /> },
  { path: '/latihan', label: 'Latihan', icon: <AssignmentOutlined /> },
  { path: '/profil', label: 'Profil', icon: <PersonOutlined /> },
];

export default function MainLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = tabs.findIndex((t) => pathname.startsWith(t.path));

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#e9e9ee', display: 'flex', justifyContent: 'center' }}>
      <Box sx={{ width: '100%', maxWidth: 440, minHeight: '100dvh', bgcolor: '#f7f7f7', position: 'relative', pb: 9 }}>
        <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 200, background: "linear-gradient(180deg, #fbd5d5 0%, #f7f7f7 100%)" }} />
        <Box sx={{ position: "relative" }}>
          <Outlet />
        </Box>
        <Paper
          elevation={8}
          sx={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 440, zIndex: 10 }}
        >
          <BottomNavigation showLabels value={current < 0 ? 0 : current} onChange={(_, i) => navigate(tabs[i].path)}>
            {tabs.map((t) => (
              <BottomNavigationAction key={t.path} label={t.label} icon={t.icon} />
            ))}
          </BottomNavigation>
        </Paper>
      </Box>
    </Box>
  );
}

