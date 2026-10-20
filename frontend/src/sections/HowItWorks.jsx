import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import Icon from '../components/ui/Icon'
import { STEPS } from './data'

/**
 * 02 · HOW IT WORKS — pinned storytelling #1.
 * Desktop: the section pins and the three steps light up one by one
 * as you scrub, while the oversized counter and progress rule advance.
 * Mobile: the pin is dropped and steps simply fade in.
 */
export default function HowItWorks() {
  const scope = useRef(null)
  const numRef = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)
      const steps = q('.js-step')
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px)', () => {
        let current = -1
        const setActive = (i) => {
          if (i === current) return
          current = i
          if (numRef.current) numRef.current.textContent = String(i + 1).padStart(2, '0')
          steps.forEach((el, k) => el.classList.toggle('is-active', k === i))
        }

        gsap.set(steps.slice(1), { opacity: 0.14, y: 22 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scope.current,
            start: 'top top',
            end: () => '+=' + window.innerHeight * (steps.length - 0.35),
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              setActive(Math.min(steps.length - 1, Math.floor(self.progress * steps.length)))
            },
          },
        })

        steps.forEach((step, i) => {
          if (i === 0) return
          tl.to(step, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, i - 1)
        })
        tl.fromTo(
          q('.js-how-progress'),
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', duration: steps.length - 1 },
          0,
        )

        setActive(0)
      })

      mm.add('(max-width: 1023px)', () => {
        gsap.from(steps, {
          opacity: 0,
          y: 30,
          duration: 0.7,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.js-steps')[0], start: 'top 82%' },
        })
      })

      return () => mm.revert()
    },
    { scope, dependencies: [simpleMode] },
  )

  return (
    <section id="how" ref={scope} data-section data-label="How it works" className="relative">
      <div className="wrap section grid gap-12 lg:min-h-screen lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="meta">How IsItAScam works</p>
          <h2 className="h-section mt-3">Three steps, no guesswork</h2>
          <p className="lede mt-4">
            No system catches every scam. IsItAScam shows risk indicators — when something feels
            wrong, verify through official channels.
          </p>

          <div className="mt-10 flex items-end gap-4">
            <span ref={numRef} className="sec-num leading-none">
              01
            </span>
            <span className="meta mb-1.5">/ 03 steps</span>
          </div>

          <div className="mt-6 h-px w-full overflow-hidden" style={{ background: 'var(--line)' }}>
            <div className="js-how-progress h-full w-full origin-left" style={{ background: 'var(--brand)' }} />
          </div>

          <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
            <p className="flex items-center gap-2 font-bold text-ink">
              <Icon name="lock" size={18} />
              Privacy, built in
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Your message stays in your browser. The checker only sends what you paste, it is never
              stored, and there are no accounts, no history, no profile.
            </p>
          </div>
        </div>

        <ol className="js-steps space-y-8 lg:col-span-6 lg:col-start-7">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="js-step flex gap-5 border-l-2 border-line-strong pl-5 [&.is-active]:border-emphasis"
            >
              <span className="font-display text-3xl font-semibold text-emphasis" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl font-semibold text-ink">{s.title}</h3>
                <p className="mt-1 text-ink-soft">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
