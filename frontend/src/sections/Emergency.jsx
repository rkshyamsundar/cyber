import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import Icon from '../components/ui/Icon'
import { EMERGENCY_STEPS, EASE } from './data'

/**
 * 05 · EMERGENCY — pinned storytelling #2, on the one inverted band.
 * The dark panel slides up over the section above (rounded top +
 * negative margin curtain), then the big line scrubs and the four
 * steps stagger in. Mobile drops the pin for a plain reveal.
 */
export default function Emergency() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scope.current,
            start: 'top 62%',
            end: 'bottom bottom',
            pin: q('.js-emg-inner')[0],
            scrub: 0.7,
            anticipatePin: 1,
          },
        })
        tl.from(q('.js-emg-title'), { yPercent: 24, ease: 'none' }, 0)
        tl.from(q('.js-emg-cards'), {
          y: 110,
          opacity: 0.15,
          ease: 'power2.out',
          stagger: 0.12,
        }, 0.05)
        tl.from(q('.js-emg-actions'), { y: 40, opacity: 0, ease: 'power2.out' }, 0.4)
      })

      mm.add('(max-width: 1023px)', () => {
        gsap.from(q('.js-emg-cards > *'), {
          opacity: 0,
          y: 30,
          duration: 0.6,
          stagger: 0.1,
          ease: EASE.softOut,
          scrollTrigger: { trigger: q('.js-emg-cards')[0], start: 'top 85%' },
        })
      })

      return () => mm.revert()
    },
    { scope, dependencies: [simpleMode], revertOnUpdate: true },
  )

  return (
    <section
      id="emergency"
      ref={scope}
      data-section
      data-label="Emergency"
      className="relative"
      style={{ scrollMarginTop: '4rem' }}
    >
      <div className="band-inverse js-emg-curtain rounded-t-[2.5rem] lg:-mt-16">
        <div className="js-emg-inner wrap section">
          <div className="max-w-2xl">
            <p className="meta js-emg-title">Emergency help</p>
            <h2 className="h-section js-emg-title mt-3">If a scam is happening right now</h2>
            <p className="lede mt-4">You are not in trouble. Do these four things, in this order.</p>
          </div>

          <ol className="js-emg-cards emergency__steps">
            {EMERGENCY_STEPS.map((s, i) => (
              <li key={s.title} className="emergency__step">
                <span className="emergency__num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="emergency__title">{s.title}</h3>
                  <p className="emergency__body">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="js-emg-actions mt-10 flex flex-wrap items-center gap-4">
            <a href="tel:1930" className="btn btn-solid btn-lg">
              Call 1930
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-lg"
            >
              cybercrime.gov.in
              <Icon name="external" size={16} />
            </a>
          </div>
          <p className="mt-6 max-w-xl text-ink-soft">
            IsItAScam? prepares you to act — it does not submit official complaints. Reporting
            happens through 1930, the cybercrime portal, and your bank.
          </p>
        </div>
      </div>
    </section>
  )
}
