import { useEffect, useState } from 'react';

const PREFIX = 'socialmind.child.pref.';

// ---------- Text size ----------

export type TextSize = 'sm' | 'md' | 'lg';

export function applyTextSize(size: TextSize) {
  const root = document.documentElement;
  root.classList.remove('text-size-sm', 'text-size-md', 'text-size-lg');
  root.classList.add(`text-size-${size}`);
}

export function getStoredTextSize(): TextSize {
  try {
    const v = localStorage.getItem(PREFIX + 'textSize');
    if (v === 'sm' || v === 'md' || v === 'lg') return v;
  } catch { /* noop */ }
  return 'md';
}

export function useTextSize(): [TextSize, (s: TextSize) => void] {
  const [size, setSize] = useState<TextSize>(() => getStoredTextSize());
  useEffect(() => {
    applyTextSize(size);
    try { localStorage.setItem(PREFIX + 'textSize', size); } catch { /* noop */ }
  }, [size]);
  return [size, setSize];
}

// ---------- Theme ----------

export type Theme = 'light' | 'dark' | 'system';

function systemPrefersDark(): boolean {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function applyTheme(theme: Theme) {
  const isDark = theme === 'dark' || (theme === 'system' && systemPrefersDark());
  document.documentElement.classList.toggle('dark', isDark);
}

export function getStoredTheme(): Theme {
  try {
    const v = localStorage.getItem(PREFIX + 'theme');
    if (v === 'light' || v === 'dark' || v === 'system') return v;
  } catch { /* noop */ }
  return 'light';
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());
  useEffect(() => {
    applyTheme(theme);
    try { localStorage.setItem(PREFIX + 'theme', theme); } catch { /* noop */ }
  }, [theme]);

  // Re-apply when system theme changes (only matters when theme === 'system')
  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const handler = () => applyTheme('system');
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, [theme]);

  return [theme, setTheme];
}
