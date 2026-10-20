import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { getStats } from '../api'
import { useSimpleMode } from '../context/SimpleModeContext'
import { splitWords } from '../lib/split'
import { GUIDES, PATTERNS, STAT_LABELS, EASE } from './data'

/**
 * 04 · AWARENESS / IMPACT — the quote rises word by word, the demo
 * counters count up and their SVG rules draw in (stroke-dashoffset),
 * and the guide + pattern lists stagger in.
 */
export default function Impact() {
  const scope = useRef(null)
  const [stats, setStats] = useState(null)
  const { simpleMode } = useSimpleMode()

  useEffect(() => {
    let alive = true
    getStats()
      .then((s) => alive && setStats(s))
      .catch(() => alive && setStats({ messages_checked: null, apps_scanned: null, reports_submitted: null }))
    return () => {
      alive = false
    }
  }, [])

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)

      splitWords(q('.js-quote')[0])
      gsap.from(q('.js-quote .word-inner'), {
        yPercent: 115,
        duration: 0.9,
        stagger: 0.035,
        ease: EASE.out,
        scrollTrigger: { trigger: q('.js-quote')[0], start: 'top 84%' },
      })

      gsap.from(q('.js-guide'), {
        opacity: 0,
        x: 24,
        duration: 0.6,
        stagger: 0.1,
        ease: EASE.softOut,
        scrollTrigger: { trigger: q('.js-guide-list')[0], start: 'top 84%' },
      })

      gsap.from(q('.js-pattern'), {
        opacity: 0,
        x: 20,
        duration: 0.5,
        stagger: 0.1,
        ease: EASE.softOut,
        scrollTrigger: { trigger: q('.js-patterns')[0], start: 'top 88%' },
      })

      q('.js-stat').forEach((el) => {
        const line = el.querySelector('.js-stat-line')
        const numEl = el.querySelector('.js-stat-value')
        const value = Number(el.dataset.value || 0)

        if (line) {
          gsap.fromTo(
            line,
            { strokeDashoffset: 200 },
            {
              strokeDashoffset: 0,
              duration: 1.1,
              ease: 'power2.out',
              scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            },
          )
        }
        if (value > 0 && numEl) {
          const proxy = { v: 0 }
          gsap.to(proxy, {
            v: value,
            duration: 1.4,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            onUpdate: () => {
              numEl.textContent = Math.round(proxy.v).toLocaleString()
            },
          })
        }
      })

      return undefined
    },
    { scope, dependencies: [simpleMode, stats] },
  )

  return (
    <section id="impact" ref={scope} data-section data-label="Impact" className="relative">
      <div className="wrap section grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="meta">Awareness</p>
          <h2 className="h-section mt-3">Spot the pattern before it works</h2>

          <blockquote className="mt-8">
            <p className="js-quote font-display text-[clamp(1.6rem,3.2vw,2.4rem)] leading-snug font-medium italic text-ink">
              “All three use the same tricks: urgency, fake authority, and isolation.”
            </p>
          </blockquote>

          <div className="mt-10">
            <p className="meta">From this demo server</p>
            <dl className="mt-4 grid grid-cols-3 gap-4">
              {STAT_LABELS.map((s) => (
                <div key={s.key} className="js-stat" data-value={stats?.[s.key] ?? 0}>
                  <svg viewBox="0 0 200 2" preserveAspectRatio="none" className="h-0.5 w-full" aria-hidden="true">
                    <line x1="0" y1="1" x2="200" y2="1" stroke="var(--line-strong)" strokeWidth="2" />
                    <line
                      className="js-stat-line"
                      x1="0"
                      y1="1"
                      x2="200"
                      y2="1"
                      stroke="var(--brand)"
                      strokeWidth="2"
                      strokeDasharray="200"
                      strokeDashoffset="200"
                    />
                  </svg>
                  <dd className="js-stat-value mt-3 font-display text-4xl font-semibold text-ink">
                    {stats ? (stats[s.key] ?? '—') : '–'}
                  </dd>
                  <dt className="mt-1 text-xs text-ink-soft">{s.label}</dt>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-ink-soft">
              Counts from this running demo server since it started — not population statistics.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p className="meta">Guides</p>
          <ul className="js-guide-list mt-3 border-t border-line">
            {GUIDES.map((g) => (
              <li key={g.title} className="js-guide border-b border-line">
                <Link
                  to={g.to}
                  className="flex items-baseline justify-between gap-4 py-4 text-ink transition-colors hover:text-emphasis"
                >
                  <span className="text-lg font-semibold">{g.title}</span>
                  <span className="meta">{g.cat}</span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="meta mt-9">Current scam patterns · demo data</p>
          <ul className="js-patterns mt-3 space-y-3">
            {PATTERNS.map((p) => (
              <li key={p} className="js-pattern flex gap-3 text-ink">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: 'var(--accent-2)' }}
                  aria-hidden="true"
                />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-soft">
            Illustrative examples for demonstration — not a live threat feed.
          </p>

          <p className="mt-8">
            <Link to="/learn" className="tlink-accent font-semibold">
              Read the guides in Learn &amp; Practice
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
