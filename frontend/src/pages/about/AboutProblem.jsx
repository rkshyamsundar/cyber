import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../../context/SimpleModeContext'
import { prefersReducedMotion } from '../../hooks/useReveal'
import Icon from '../../components/ui/Icon'
import { PROBLEM } from './aboutContent'

/**
 * Section 2 — the problem, and the principle that answers it.
 * The six pressures that get engineered, then the three moves that answer
 * them. One band, one story.
 */
export default function AboutProblem() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode || prefersReducedMotion()) return undefined

      const q = gsap.utils.selector(scope)
      const stages = q('.about-stage')
      const link = q('.about-stages__link span')[0]
      if (!stages.length) return undefined

      // The connector draws across the three stages as they come into view,
      // and each stage's rule lights up as the scroll passes it.
      gsap.fromTo(
        link,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: q('.about-stages')[0],
            start: 'top 74%',
            end: 'bottom 66%',
            scrub: 0.6,
            onUpdate: (self) => {
              const p = self.progress
              stages.forEach((el, i) => {
                const at = ((i + 1) / stages.length) * 0.85
                el.setAttribute('data-active', p >= at ? 'true' : 'false')
              })
            },
          },
        },
      )

      return () => undefined
    },
    { scope, dependencies: [simpleMode] },
  )

  return (
    <section
      id="about-problem"
      data-section
      data-label="The problem"
      className="about-section"
      aria-labelledby="about-problem-title"
      ref={scope}
    >
      <div className="band-stone">
        <div className="wrap section">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="meta">{PROBLEM.eyebrow}</p>
              <h2 id="about-problem-title" className="h-section mt-3 text-ink">
                {PROBLEM.title}
              </h2>
              <p className="about-body mt-5">{PROBLEM.body}</p>
            </div>

            <div className="lg:col-span-7">
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PROBLEM.pressures.map((p) => (
                  <li key={p.title} className="about-pressure reveal">
                    <span className="about-pressure__icon">
                      <Icon name={p.icon} size={18} />
                    </span>
                    <h3 className="about-pressure__title mt-2.5">{p.title}</h3>
                    <p className="about-pressure__body">{p.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Programme alignment — a full-width strip, not a cramped column. */}
          <ul className="about-mappings mt-9">
            {PROBLEM.mappings.map((m) => (
              <li key={m.po}>
                <p className="font-mono text-xs text-ink-faint">{m.po}</p>
                <h3 className="mt-0.5 text-sm font-bold text-ink">{m.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{m.text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-14">
            <p className="meta">The core principle</p>
            <h3 className="mt-2 font-display text-2xl text-ink sm:text-3xl">
              Pause. Verify. Then act.
            </h3>

            <div className="about-stages mt-9">
              <div className="about-stages__link" aria-hidden="true">
                <span />
              </div>

              {PROBLEM.stages.map((s, i) => (
                <article key={s.key} className="about-stage">
                  <p className="about-stage__num">
                    Stage {String(i + 1).padStart(2, '0')}
                  </p>
                  <h4 className="about-stage__title">{s.title}</h4>
                  <p className="about-stage__body">{s.body}</p>
                  <p className="about-stage__note">{s.note}</p>
                </article>
              ))}
            </div>

            <p className="about-body mt-10 max-w-2xl border-l-2 border-[var(--line-strong)] pl-5">
              {PROBLEM.caveat}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
