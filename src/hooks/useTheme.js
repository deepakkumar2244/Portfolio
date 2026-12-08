import { useState, useEffect, useCallback } from 'react';

const THEME_KEY = 'dk-theme';

export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    // Dark is the designed default; light is opt-in via the toggle.
    return localStorage.getItem(THEME_KEY) || 'dark';
  });

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);

    const favicon = document.getElementById('portfolio-favicon');
    if (favicon) {
      const tone = theme === 'light' ? 'black' : 'white';
      favicon.href = import.meta.env.BASE_URL + 'brand/logo-' + tone + '.png';
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggleTheme };
}
