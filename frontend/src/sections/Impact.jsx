import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { getStats } from '../api'
import { useSimpleMode } from '../context/SimpleModeContext'
import { splitWords } from '../lib/split'
import { GUIDES, PATTERNS, STAT_LABELS, EASE } from './data'

/**
 * 05 · AWARENESS — the quote rises word by word, the demo counters count
 * up and their SVG rules draw in (stroke-dashoffset), and the guide and
 * pattern lists stagger in.
 *
 * The counters come from the running demo server. They are labelled as
 * such on the page: they are not population statistics.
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
    { scope, dependencies: [simpleMode, stats], revertOnUpdate: true },
  )

  return (
    <section id="impact" ref={scope} data-section data-label="Awareness" className="section relative">
      <div className="wrap">
        <div className="impact__grid">
          <div>
            <p className="meta">Awareness</p>
            <h2 className="h-section mt-3">Spot the pattern before it works</h2>

            <blockquote className="mt-8">
              <p className="js-quote impact__quote">
                “All three use the same tricks: urgency, fake authority, and isolation.”
              </p>
            </blockquote>

            <div className="mt-10">
              <p className="meta">From this demo server</p>
              <dl className="impact__stats mt-5">
                {STAT_LABELS.map((s) => (
                  <div key={s.key} className="js-stat" data-value={stats?.[s.key] ?? 0}>
                    <svg
                      viewBox="0 0 200 2"
                      preserveAspectRatio="none"
                      className="h-px w-full"
                      aria-hidden="true"
                    >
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
                    <dd className="js-stat-value impact__stat-value">
                      {stats ? (stats[s.key] ?? '—') : '–'}
                    </dd>
                    <dt className="impact__stat-label">{s.label}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-ink-soft">
                Counts from this running demo server since it started — not population statistics.
              </p>
            </div>
          </div>

          <div>
            <p className="meta">Guides</p>
            <ul className="js-guide-list impact__list mt-4">
              {GUIDES.map((g) => (
                <li key={g.title} className="js-guide impact__row">
                  <Link to={g.to} className="impact__link">
                    <span className="impact__link-title">{g.title}</span>
                    <span className="meta">{g.cat}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="meta mt-12">Current scam patterns · demo data</p>
            <ul className="js-patterns impact__list mt-4">
              {PATTERNS.map((p, i) => (
                <li key={p} className="js-pattern impact__row impact__row--pattern">
                  <span className="impact__index">{String(i + 1).padStart(2, '0')}</span>
                  <span className="impact__pattern-text">{p}</span>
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
      </div>
    </section>
  )
}
