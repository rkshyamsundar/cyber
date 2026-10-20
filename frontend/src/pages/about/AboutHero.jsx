import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { splitWords } from '../../lib/split'
import { useSimpleMode } from '../../context/SimpleModeContext'
import { prefersReducedMotion } from '../../hooks/useReveal'
import Icon from '../../components/ui/Icon'
import { Button } from '../../components/ui/kit'
import SignalResolve from './SignalResolve'
import { HERO } from './aboutContent'

/**
 * Section 1 — mission hero.
 * The headline is split into masked words and rises into place; the copy and
 * calls to action follow. Without JS the text is simply there.
 */
export default function AboutHero() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode || prefersReducedMotion()) return undefined

      const q = gsap.utils.selector(scope)
      const inners = splitWords(q('.about-hero__title')[0])

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from(inners, { yPercent: 108, duration: 0.85, stagger: 0.045 })
        .from(q('.about-hero__copy'), { opacity: 0, y: 18, duration: 0.7 }, 0.35)
        .from(q('.about-hero__actions'), { opacity: 0, y: 14, duration: 0.6 }, 0.5)
        .from(q('.about-hero__caption'), { opacity: 0, duration: 0.6 }, 0.65)

      return () => tl.kill()
    },
    { scope, dependencies: [simpleMode] },
  )

  return (
    <section
      id="about-hero"
      data-section
      data-label="Mission"
      className="about-hero band-inverse relative overflow-hidden"
      aria-labelledby="about-hero-title"
    >
      <div className="about-hero__grid" aria-hidden="true" />
      <div className="about-hero__aura about-hero__aura--one" aria-hidden="true" />
      <div className="about-hero__aura about-hero__aura--two" aria-hidden="true" />

      <div className="wrap section relative">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="meta about-hero__caption">{HERO.eyebrow}</p>

            <h1 id="about-hero-title" className="about-hero__title mt-4">
              {HERO.headline.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>

            <p className="about-lede about-hero__copy mt-6">{HERO.copy}</p>

            <div className="about-hero__actions mt-7 flex flex-wrap items-center gap-3">
              <Button to={HERO.primary.to} variant="primary" size="lg">
                {HERO.primary.label}
                <Icon name="arrowRight" size={16} />
              </Button>
              <Button to={HERO.secondary.to} variant="secondary" size="lg">
                {HERO.secondary.label}
              </Button>
            </div>

            <p className="about-hero__caption mt-6">{HERO.caption}</p>
          </div>

          <div className="lg:col-span-5">
            <SignalResolve />
          </div>
        </div>
      </div>
    </section>
  )
}
