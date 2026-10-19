import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle}
      className="flex items-center gap-2.5 text-cream"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span className="text-sm font-medium">{isDark ? 'Dark' : 'Light'} Mode</span>
      <span
        aria-hidden="true"
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300 ${
          isDark ? 'border-cream bg-cream' : 'border-cream/40 bg-forest-lift'
        }`}
      >
        <span
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all duration-300 ${
            isDark ? 'left-6 bg-forest' : 'left-[3px] bg-cream/70'
          }`}
        />
      </span>
      <span className="sr-only">{isDark ? 'Currently dark mode, switch to light mode' : 'Currently light mode, switch to dark mode'}</span>
    </button>
  )
}
