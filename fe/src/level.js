import { useState } from 'react';

export function useLevel() {
  const [level, setLevelState] = useState(() => localStorage.getItem('level') || 'N5');
  const setLevel = (v) => {
    localStorage.setItem('level', v);
    setLevelState(v);
  };
  return [level, setLevel];
}
