import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Carrega tema do localStorage
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const useDark = saved === 'dark' || (saved === null && prefersDark);
    
    console.log('Theme loaded:', useDark ? 'dark' : 'light');
    setIsDark(useDark);
    applyTheme(useDark);
  }, []);

  const applyTheme = (dark: boolean) => {
    console.log('Applying theme:', dark ? 'dark' : 'light');
    const html = document.documentElement;
    
    if (dark) {
      html.classList.add('dark');
      html.classList.remove('light');
    } else {
      html.classList.add('light');
      html.classList.remove('dark');
    }
    
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  };

  const toggleTheme = () => {
    console.log('Toggle clicked, current theme:', isDark ? 'dark' : 'light');
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    applyTheme(newIsDark);
  };

  return (
    <>
      {children}
    </>
  );
}
