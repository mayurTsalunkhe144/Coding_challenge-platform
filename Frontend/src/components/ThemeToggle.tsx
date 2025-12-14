import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '@/store/themeStore';

export const ThemeToggle = () => {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className={`fixed bottom-6 right-6 p-3 rounded-full shadow-lg transition-all hover:scale-110 z-50 border ${
        isDark
          ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700 border-slate-700'
          : 'bg-white text-slate-600 hover:bg-slate-100 border-slate-200'
      }`}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <Sun size={24} /> : <Moon size={24} />}
    </button>
  );
};
