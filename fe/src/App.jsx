import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './AuthPage.jsx';
import Home from './Home.jsx';
import Splash, { SPLASH_MS } from './Splash.jsx';
import { getToken } from './api.js';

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
      <Route path="/" element={getToken() ? <Home /> : <Navigate to="/masuk" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
