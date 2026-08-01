import { useTheme } from '../../context/ThemeContext';
import './DarkModeToggle.css';

/**
 * DarkModeToggle
 * ---------------------------------------------------------------------------
 * Small switch that flips the `theme` value in ThemeContext between
 * 'light' and 'dark'. Icon-only, accessible via aria-label + aria-pressed.
 * ---------------------------------------------------------------------------
 */
export default function DarkModeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className="fh-theme-toggle"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span className="fh-theme-toggle__icon">{isDark ? '☀️' : '🌙'}</span>
    </button>
  );
}
