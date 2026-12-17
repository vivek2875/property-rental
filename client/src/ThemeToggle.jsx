import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <button
      onClick={() => setDark(!dark)}
      className="fixed bottom-6 right-6 z-[1100] rounded-full bg-blue-600 text-white px-4 py-3 shadow-lg hover:bg-blue-700 cursor-pointer"
    >
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
}