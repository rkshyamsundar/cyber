import { StatusPill } from './ui/kit'

const VERDICT_STYLE = {
  safe: { title: 'Safe-looking', tone: 'ok' },
  suspicious: { title: 'Suspicious', tone: 'warn' },
  scam: { title: 'Dangerous', tone: 'danger' },
}

const TYPE_LABELS = {
  phishing: 'Phishing-style message',
  digital_arrest: 'Digital arrest script',
  malicious_app: 'Malicious app pattern',
  other: 'Other scam pattern',
  unknown: 'No clear scam pattern',
}

function ScoreGauge({ score }) {
  const pct = Math.max(2, Math.min(98, score))
  return (
    <div className="mt-4">
      <div className="relative">
        <div className="flex h-2 overflow-hidden rounded-full" aria-hidden="true">
          <span className="flex-1" style={{ background: 'color-mix(in srgb, var(--ok) 70%, transparent)' }} />
          <span className="flex-1" style={{ background: 'var(--warn)' }} />
          <span className="flex-1" style={{ background: 'var(--danger)' }} />
        </div>
        <span
          className="absolute -top-[3px] h-[22px] w-[3px] rounded-sm bg-[var(--ink)]"
          style={{ left: `calc(${pct}% - 1.5px)` }}
          aria-hidden="true"
        />
      </div>
      <div className="meta mt-1.5 flex justify-between">
        <span>0 safe</span>
        <span>30 suspicious</span>
        <span>60 dangerous</span>
        <span>100</span>
      </div>
    </div>
  )
}

export default function VerdictCard({ result, compact = false }) {
  const style = VERDICT_STYLE[result.verdict] || VERDICT_STYLE.safe
  const textReasons = result.reasons.filter(
    (r) => !result.link_flags.includes(r.code.toLowerCase()),
  )
  const shown = compact ? textReasons.slice(0, 2) : textReasons

  return (
    <article
      className="rounded-2xl border border-line bg-surface p-6 shadow-xl"
      aria-labelledby="verdict-title"
    >
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone={style.tone}>{style.title}</StatusPill>
        <span className="font-mono text-sm text-ink-soft">Risk score {result.score}/100</span>
      </div>

      <h2 id="verdict-title" className="h-section mt-3 text-ink">
        {style.title}
      </h2>
      <p className="mt-1 text-lg font-semibold text-ink">{TYPE_LABELS[result.scam_type]}</p>

      {compact ? null : <ScoreGauge score={result.score} />}

      {shown.length > 0 ? (
        <>
          <h3 className="mt-5 h-sub text-ink">Why we flagged this</h3>
          <ul className="mt-2 space-y-2">
            {shown.map((r, i) => (
              <li key={`${r.code}-${i}`} className="leading-relaxed">
                <span className="font-semibold text-ink">{r.label}.</span>{' '}
                <mark
                  className="rounded px-1 text-ink"
                  style={{ background: 'color-mix(in srgb, var(--warn) 28%, transparent)' }}
                >
                  &ldquo;{r.evidence}&rdquo;
                </mark>
              </li>
            ))}
          </ul>
          {compact && textReasons.length > shown.length ? (
            <p className="meta mt-2">
              + {textReasons.length - shown.length} more indicator
              {textReasons.length - shown.length > 1 ? 's' : ''} on the full report
            </p>
          ) : null}
        </>
      ) : (
        <p className="mt-5 leading-relaxed text-ink">
          Nothing in the wording matched our scam patterns.
        </p>
      )}

      <h3 className="mt-5 h-sub text-ink">What to do</h3>
      <p className="mt-1 leading-relaxed text-ink-soft">{result.advice}</p>

      <p className="meta mt-4 border-t border-line pt-3">
        Risk indicators, not a guarantee. When in doubt, don&rsquo;t pay or click.
      </p>
    </article>
  )
}
