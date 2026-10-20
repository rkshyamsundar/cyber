import { memo, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import { adviceFor, reasonLabel, typeLabel, verdictLabel } from '../lib/i18n'
import { StatusPill } from './ui/kit'

const VERDICT_STYLE = {
  safe: { tone: 'ok' },
  suspicious: { tone: 'warn' },
  scam: { tone: 'danger' },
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

function VerdictCard({ result, compact = false, lang = 'en' }) {
  const style = VERDICT_STYLE[result.verdict] || VERDICT_STYLE.safe
  const title = verdictLabel(result.verdict, lang)
  const textReasons = result.reasons.filter(
    (r) => !result.link_flags.includes(r.code.toLowerCase()),
  )
  const shown = compact ? textReasons.slice(0, 2) : textReasons
  const rootRef = useRef(null)
  const scoreRef = useRef(null)
  const { simpleMode } = useSimpleMode() || {}

  useGSAP(
    () => {
      const scoreEl = scoreRef.current
      if (!scoreEl) return undefined
      scoreEl.textContent = String(result.score)
      const reduce =
        simpleMode ||
        import.meta.env.MODE === 'test' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reduce) return undefined

      scoreEl.textContent = '0'
      const counter = { value: 0 }
      const count = gsap.to(counter, {
        value: result.score,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          scoreEl.textContent = String(Math.round(counter.value))
        },
      })
      const reveal = gsap.from(rootRef.current, {
        y: 10,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.out',
      })
      const stagger = gsap.from(rootRef.current.querySelectorAll('[data-reason]'), {
        y: 8,
        opacity: 0,
        duration: 0.22,
        stagger: 0.05,
        delay: 0.08,
        ease: 'power2.out',
      })

      return () => {
        count.kill()
        reveal.kill()
        stagger.kill()
        scoreEl.textContent = String(result.score)
      }
    },
    { scope: rootRef, dependencies: [result, simpleMode], revertOnUpdate: true },
  )

  return (
    <article
      ref={rootRef}
      className="rounded-2xl border border-line bg-surface p-6 shadow-xl"
      aria-labelledby="verdict-title"
    >
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone={style.tone}>{title}</StatusPill>
        <span className="font-mono text-sm text-ink-soft">
          Risk score <span ref={scoreRef}>{result.score}</span>/100
        </span>
      </div>

      <h2 id="verdict-title" className="h-section mt-3 text-ink">
        {title}
      </h2>
      <p className="mt-1 text-lg font-semibold text-ink">{typeLabel(result.scam_type, lang)}</p>

      {compact ? null : <ScoreGauge score={result.score} />}

      {shown.length > 0 ? (
        <>
          <h3 className="mt-5 h-sub text-ink">Why we flagged this</h3>
          <ul className="mt-2 space-y-2">
            {shown.map((r, i) => (
              <li key={`${r.code}-${i}`} data-reason className="leading-relaxed">
                <span className="font-semibold text-ink">{reasonLabel(r, lang)}.</span>{' '}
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
      <p className="mt-1 leading-relaxed text-ink-soft">{adviceFor(result, lang)}</p>

      <p className="meta mt-4 border-t border-line pt-3">
        Risk indicators, not a guarantee. When in doubt, don&rsquo;t pay or click.
      </p>
    </article>
  )
}

export default memo(VerdictCard)
