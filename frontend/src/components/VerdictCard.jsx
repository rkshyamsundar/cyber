const VERDICT_STYLE = {
  safe: {
    title: 'Safe-looking',
    badge: 'bg-forest text-cream',
    border: 'border-l-forest',
    heading: 'text-forest',
    marker: 'bg-forest',
  },
  suspicious: {
    title: 'Suspicious',
    badge: 'bg-amber text-forest',
    border: 'border-l-amber',
    heading: 'text-forest',
    marker: 'bg-amber',
  },
  scam: {
    title: 'Dangerous',
    badge: 'bg-burgundy text-cream',
    border: 'border-l-burgundy',
    heading: 'text-burgundy',
    marker: 'bg-burgundy',
  },
}

const TYPE_LABELS = {
  phishing: 'Phishing-style message',
  digital_arrest: 'Digital arrest script',
  malicious_app: 'Malicious app pattern',
  other: 'Other scam pattern',
  unknown: 'No clear scam pattern',
}

function ScoreGauge({ score, marker }) {
  const pct = Math.max(2, Math.min(98, score))
  return (
    <div className="mt-4">
      <div className="relative">
        <div className="flex h-2 overflow-hidden rounded-full" aria-hidden="true">
          <span className="flex-1 bg-forest/70" />
          <span className="flex-1 bg-amber" />
          <span className="flex-1 bg-burgundy" />
        </div>
        <span
          className={`absolute -top-[3px] h-[22px] w-[3px] rounded-sm ${marker}`}
          style={{ left: `calc(${pct}% - 1.5px)` }}
          aria-hidden="true"
        />
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[0.7rem] text-forest/60">
        <span>0 safe</span>
        <span>30 suspicious</span>
        <span>60 dangerous</span>
        <span>100</span>
      </div>
    </div>
  )
}

export default function VerdictCard({ result }) {
  const style = VERDICT_STYLE[result.verdict] || VERDICT_STYLE.safe
  const textReasons = result.reasons.filter(
    (r) => !result.link_flags.includes(r.code.toLowerCase()),
  )

  return (
    <article
      className={`rounded-xl border border-forest/25 border-l-8 ${style.border} bg-cream p-6 text-forest shadow-xl`}
      aria-labelledby="verdict-title"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-sm font-bold uppercase tracking-wide ${style.badge}`}>
          {style.title}
        </span>
        <span className="font-mono text-sm text-forest/70">Risk score {result.score}/100</span>
      </div>

      <h2 id="verdict-title" className={`mt-3 font-display text-3xl font-semibold ${style.heading}`}>
        {style.title}
      </h2>
      <p className="mt-1 text-lg font-semibold">{TYPE_LABELS[result.scam_type]}</p>

      <ScoreGauge score={result.score} marker={style.marker} />

      {textReasons.length > 0 ? (
        <>
          <h3 className="mt-5 text-lg font-bold">Why we flagged this</h3>
          <ul className="mt-2 space-y-2">
            {textReasons.map((r, i) => (
              <li key={`${r.code}-${i}`} className="leading-relaxed">
                <span className="font-semibold">{r.label}.</span>{' '}
                <mark className="rounded bg-amber/60 px-1 text-forest">
                  &ldquo;{r.evidence}&rdquo;
                </mark>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-5 leading-relaxed">
          Nothing in the wording matched our scam patterns.
        </p>
      )}

      <h3 className="mt-5 text-lg font-bold">What to do</h3>
      <p className="mt-1 leading-relaxed">{result.advice}</p>
    </article>
  )
}
