import React, { useEffect, useState } from 'react';

export default function DarkModeToggle() {
  const [dark, setDark] = useState(() => !!localStorage.getItem('dark'));
  useEffect(() => {
    const root = window.document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('dark', '1');
    } else {
      root.classList.remove('dark');
      localStorage.removeItem('dark');
    }
  }, [dark]);

  return <button onClick={()=>setDark(d=>!d)} className="px-3 py-1 border rounded">{dark ? 'Light' : 'Dark'}</button>;
}
