'use client';

import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'trip-planner-theme';

function isTheme(value: string | null): value is Theme {
  return value === 'light' || value === 'dark';
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

export function ThemeSelector() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const applySavedTheme = () => {
      const savedTheme = window.localStorage.getItem(STORAGE_KEY);
      const nextTheme = isTheme(savedTheme) ? savedTheme : preference.matches ? 'dark' : 'light';
      setTheme(nextTheme);
      applyTheme(nextTheme);
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) applySavedTheme();
    };
    const handlePreference = () => {
      if (!isTheme(window.localStorage.getItem(STORAGE_KEY))) applySavedTheme();
    };

    applySavedTheme();
    window.addEventListener('storage', handleStorage);
    preference.addEventListener('change', handlePreference);
    return () => {
      window.removeEventListener('storage', handleStorage);
      preference.removeEventListener('change', handlePreference);
    };
  }, []);

  function chooseTheme(nextTheme: Theme) {
    setTheme(nextTheme);
    applyTheme(nextTheme);
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
  }

  return (
    <div className="theme-selector" role="group" aria-label="Tema de afișare">
      <button
        className={`theme-option${theme === 'light' ? ' active' : ''}`}
        type="button"
        aria-pressed={theme === 'light'}
        onClick={() => chooseTheme('light')}
      >
        <span aria-hidden="true">☼</span> Deschis
      </button>
      <button
        className={`theme-option${theme === 'dark' ? ' active' : ''}`}
        type="button"
        aria-pressed={theme === 'dark'}
        onClick={() => chooseTheme('dark')}
      >
        <span aria-hidden="true">☾</span> Întunecat
      </button>
    </div>
  );
}
