import { useSimpleMode } from '../context/SimpleModeContext'

export default function SimpleModeToggle({ compact = false }) {
  const { simpleMode, toggle } = useSimpleMode()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={simpleMode}
      onClick={toggle}
      className="flex items-center gap-2.5 py-1 text-ink"
      title="Simple Mode: larger text and no animation"
    >
      <span className={compact ? 'text-sm font-medium' : 'text-sm font-semibold'}>Simple Mode</span>
      <span
        aria-hidden="true"
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200 ${
          simpleMode ? 'border-ink bg-ink' : 'border-line-strong bg-surface'
        }`}
      >
        <span
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all duration-200 ${
            simpleMode ? 'left-6 bg-[var(--bg)]' : 'left-[3px] bg-[var(--ink-soft)]'
          }`}
        />
      </span>
      <span className="sr-only">Simple Mode is {simpleMode ? 'on' : 'off'}</span>
    </button>
  )
}
