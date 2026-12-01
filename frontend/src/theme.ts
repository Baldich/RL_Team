import { useLayoutEffect, useState } from 'react';

const key = 'protube-theme';
type Theme = 'dark' | 'light';

function loadTheme(): Theme {
  try {
    return localStorage.getItem(key) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(loadTheme);

  useLayoutEffect(() => {
    document.documentElement.dataset.bsTheme = theme;
  }, [theme]);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // The current page still uses the selected theme when storage is unavailable.
    }
  }

  return { theme, toggleTheme };
}
