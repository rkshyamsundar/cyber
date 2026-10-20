import { FLAG_LABELS } from '../lib/checker'
import { linkFlagLabel } from '../lib/i18n'
import Icon from './ui/Icon'

export default function LinkFlags({ flags, dense = false, lang = 'en' }) {
  if (!flags || flags.length === 0) {
    return <p className="text-ink-soft">No suspicious link patterns found in what you pasted.</p>
  }
  return (
    <ul className={`flex flex-wrap ${dense ? 'gap-2' : 'gap-2.5'}`}>
      {flags.map((flag, i) => (
        <li
          key={flag}
          className="rounded-lg border px-3 py-1.5 text-sm"
          style={{
            borderColor: i === 0 ? 'var(--danger)' : 'var(--warn)',
            background: 'color-mix(in srgb, var(--surface) 88%, transparent)',
          }}
        >
          <span className="flex items-center gap-1.5 font-semibold text-ink">
            <Icon name="alert" size={13} strokeWidth={2} />
            {flag.replaceAll('_', ' ')}
          </span>
          <span className="block text-xs text-ink-soft">
            {linkFlagLabel(flag, FLAG_LABELS[flag], lang)}
          </span>
        </li>
      ))}
    </ul>
  )
}
