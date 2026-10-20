import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import Icon from '../components/ui/Icon'
import { Spot } from '../components/ui/kit'
import { MODULES } from './data'

/**
 * 03 · SAFETY TOOLS — the horizontal scroll section.
 * Desktop: the section pins and the seven module cards travel sideways,
 * driven by vertical scroll, with a progress rule underneath.
 * Mobile: the track becomes a native snap-scroller (pin dropped).
 */
export default function ToolsRail() {
  const scope = useRef(null)
  const indexRef = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)
      const viewport = q('.js-rail-viewport')[0]
      const track = q('.js-rail-track')[0]
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px)', () => {
        gsap.set(viewport, { overflow: 'hidden' })
        const distance = () => Math.max(0, track.scrollWidth - viewport.offsetWidth)

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scope.current,
            start: 'top top',
            end: () => '+=' + distance(),
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(MODULES.length - 1, Math.round(self.progress * (MODULES.length - 1)))
              if (indexRef.current) indexRef.current.textContent = String(idx + 1).padStart(2, '0')
            },
          },
        })
        tl.to(track, { x: () => -distance(), ease: 'none' }, 0)
        tl.fromTo(q('.js-rail-progress'), { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
      })

      mm.add('(max-width: 1023px)', () => {
        gsap.from(q('.js-rail-card'), {
          opacity: 0,
          y: 30,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: viewport, start: 'top 82%' },
        })
      })

      return () => mm.revert()
    },
    { scope, dependencies: [simpleMode] },
  )

  return (
    <section id="tools" ref={scope} data-section data-label="Tools" className="band-stone" style={{ scrollMarginTop: '4rem' }}>
      <div className="section flex flex-col justify-center pt-16 pb-14 lg:min-h-screen">
        <div className="wrap flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="meta">Seven safety modules</p>
            <h2 className="h-section mt-3">Everything you need to verify</h2>
            <p className="lede mt-4">
              One product, seven focused tools. Start with the Scam Checker when you have a message
              in hand.
            </p>
          </div>
          <p className="meta tabular-nums">
            <span ref={indexRef} className="text-emphasis">
              01
            </span>{' '}
            / 07
          </p>
        </div>

        <div className="js-rail-viewport mt-10 overflow-x-auto pb-2" data-lenis-prevent style={{ scrollSnapType: 'x mandatory' }}>
          <div
            className="js-rail-track flex gap-5"
            style={{ paddingInline: 'max(1.25rem, calc((100vw - 1180px) / 2 + 2rem))' }}
          >
            {MODULES.map((m) => (
              <Link
                key={m.to}
                to={m.to}
                className="js-rail-card group block w-[min(80vw,24rem)] shrink-0"
                style={{ scrollSnapAlign: 'start' }}
              >
                <Spot className="card flex h-full min-h-[19rem] flex-col p-7">
                  <span className="text-ink-soft transition-colors group-hover:text-ink">
                    <Icon name={m.icon} size={26} />
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-ink">{m.title}</h3>
                  <p className="mt-2 flex-1 leading-relaxed text-ink-soft">{m.desc}</p>
                  <span className="tlink-accent mt-4 inline-flex items-center gap-1.5 text-sm">
                    Open
                    <Icon name="arrowRight" size={15} />
                  </span>
                </Spot>
              </Link>
            ))}
          </div>
        </div>

        <div className="wrap mt-6">
          <div className="h-px w-full overflow-hidden" style={{ background: 'var(--line)' }}>
            <div className="js-rail-progress h-full w-full origin-left" style={{ background: 'var(--brand)' }} />
          </div>
        </div>
      </div>
    </section>
  )
}
