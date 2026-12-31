import { useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import AuthPage from './AuthPage.jsx';
import MainLayout from './MainLayout.jsx';
import Belajar from './Belajar.jsx';
import Latihan from './Latihan.jsx';
import LatihanUjian from './LatihanUjian.jsx';
import Kosakata from './Kosakata.jsx';
import SatuanIsi from './SatuanIsi.jsx';
import Profil from './Profil.jsx';
import Splash, { SPLASH_MS } from './Splash.jsx';
import { getToken } from './api.js';

function AuthOnly() {
  return getToken() ? <Outlet /> : <Navigate to="/masuk" replace />;
}

export default function App() {
  const [splash, setSplash] = useState(() => !sessionStorage.getItem('splash'));

  useEffect(() => {
    if (!splash) return;
    const t = setTimeout(() => {
      sessionStorage.setItem('splash', '1');
      setSplash(false);
    }, SPLASH_MS);
    return () => clearTimeout(t);
  }, [splash]);

  if (splash) return <Splash />;

  return (
    <Routes>
      <Route path="/masuk" element={<AuthPage />} />
      <Route element={<AuthOnly />}>
        <Route element={<MainLayout />}>
          <Route path="/belajar" element={<Belajar />} />
          <Route path="/latihan" element={<Latihan />} />
          <Route path="/profil" element={<Profil />} />
        </Route>
        <Route path="/latihan/:level" element={<LatihanUjian />} />
        <Route path="/kosakata" element={<Kosakata />} />
        <Route path="/materi/:jenis/:no" element={<SatuanIsi />} />
      </Route>
      <Route path="*" element={<Navigate to="/belajar" replace />} />
    </Routes>
  );
}