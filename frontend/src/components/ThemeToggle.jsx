import { useTheme } from '../context/ThemeContext'
import Icon from './ui/Icon'

export default function ThemeToggle({ showLabel = false }) {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark theme"
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={toggle}
      className="inline-flex items-center gap-2 rounded-lg border border-line px-2 py-2 text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
    >
      <span aria-hidden="true" className="grid h-5 w-5 place-items-center">
        <Icon name={isDark ? 'moon' : 'sun'} size={18} />
      </span>
      {showLabel ? (
        <span className="text-sm font-semibold">{isDark ? 'Dark' : 'Light'}</span>
      ) : (
        <span className="sr-only">{isDark ? 'Dark theme on' : 'Light theme on'}</span>
      )}
    </button>
  )
}
