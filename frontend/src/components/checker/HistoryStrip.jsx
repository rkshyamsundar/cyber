import { verdictLabel } from '../../lib/i18n'

export default function HistoryStrip({ entries, lang = 'en' }) {
  if (!entries || entries.length === 0) return null
  return (
    <section aria-labelledby="history-title" className="mt-6 border-t border-line pt-4">
      <h3 id="history-title" className="meta">
        Check another
      </h3>
      <p className="meta mt-1">Last 5 verdicts in this tab. No message bodies are kept.</p>
      <ol className="mt-2 space-y-1.5">
        {entries.map((entry) => (
          <li key={entry.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-ink">{verdictLabel(entry.verdict, lang)}</span>
            <span className="meta tabular-nums">
              {entry.score}/100 · {new Date(entry.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
