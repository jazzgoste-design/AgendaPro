import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Carrega tema do localStorage ou do sistema
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const useDark = saved ? saved === 'dark' : prefersDark;
    
    setIsDark(useDark);
    updateTheme(useDark);
    setMounted(true);
  }, []);

  // Aplica mudanças de tema quando isDark muda
  useEffect(() => {
    if (mounted) {
      updateTheme(isDark);
    }
  }, [isDark, mounted]);

  const updateTheme = (dark: boolean) => {
    const html = document.documentElement;
    if (dark) {
      html.classList.add('dark');
      html.style.colorScheme = 'dark';
    } else {
      html.classList.remove('dark');
      html.style.colorScheme = 'light';
    }
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  };

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  if (!mounted) return <>{children}</>;

  return (
    <>
      {children}
      <button
        onClick={toggleTheme}
        className="fixed bottom-6 right-6 p-3 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all hover:scale-110 z-50 flex items-center justify-center cursor-pointer"
        data-testid="button-toggle-theme"
        title={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
        aria-label="Toggle theme"
        type="button"
      >
        {isDark ? (
          <Sun className="w-5 h-5" />
        ) : (
          <Moon className="w-5 h-5" />
        )}
      </button>
    </>
  );
}
