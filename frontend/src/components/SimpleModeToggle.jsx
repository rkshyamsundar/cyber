import { useSimpleMode } from '../context/SimpleModeContext'

export default function SimpleModeToggle() {
  const { simpleMode, toggle } = useSimpleMode()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={simpleMode}
      onClick={toggle}
      className="flex items-center gap-2.5 text-cream"
      title="Simple Mode: larger text, no animation, no 3D"
    >
      <span className="text-sm font-medium">Simple Mode</span>
      <span
        aria-hidden="true"
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300 ${
          simpleMode ? 'border-cream bg-cream' : 'border-cream/40 bg-forest-lift'
        }`}
      >
        <span
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all duration-300 ${
            simpleMode ? 'left-6 bg-forest' : 'left-[3px] bg-cream/70'
          }`}
        />
      </span>
      <span className="sr-only">Simple Mode is {simpleMode ? 'on' : 'off'}</span>
    </button>
  )
}
