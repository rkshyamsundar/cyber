import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import { whenIntroDone } from '../lib/intro'
import { splitWords } from '../lib/split'
import ScamCheckerTool from '../components/ScamCheckerTool'
import Icon from '../components/ui/Icon'
import { EASE } from './data'

/**
 * 01 · HERO — loads with a masked word reveal, then scrubs on scroll:
 * headline drifts up, the aura blobs and grid part at different rates,
 * the checker card rises, and the scroll cue fades out.
 */
export default function Hero() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      const q = gsap.utils.selector(scope)
      const words = simpleMode ? [] : splitWords(q('.hero-title')[0])

      let unsubscribe = () => {}

      if (!simpleMode) {
        const intro = gsap.timeline({ paused: true })
        intro
          .from(q('.hero-eyebrow'), { autoAlpha: 0, y: 12, duration: 0.6, ease: EASE.softOut, immediateRender: false })
          .from(words, { yPercent: 118, duration: 1.05, ease: EASE.out, stagger: 0.045, immediateRender: false }, 0.05)
          .from(q('.hero-lede'), { autoAlpha: 0, y: 26, duration: 0.8, ease: EASE.softOut, immediateRender: false }, '-=0.7')
          .from(q('.hero-cta > *'), { autoAlpha: 0, y: 22, duration: 0.7, stagger: 0.08, ease: EASE.softOut, immediateRender: false }, '-=0.55')
          .from(q('.hero-meta'), { autoAlpha: 0, y: 12, duration: 0.6, ease: EASE.softOut, immediateRender: false }, '-=0.45')
          .from(q('.hero-card'), { autoAlpha: 0, y: 60, duration: 1, ease: EASE.out, immediateRender: false }, 0.3)

        unsubscribe = whenIntroDone(() => intro.play(0))
      }

      if (!simpleMode) {
        const base = { trigger: scope.current, start: 'top top', end: 'bottom top' }
        gsap.to(q('.hero-title'), { yPercent: -18, ease: 'none', scrollTrigger: { ...base, scrub: 0.8 } })
        gsap.to(q('.hero-aura--a'), { xPercent: 10, yPercent: 36, ease: 'none', scrollTrigger: { ...base, scrub: 1 } })
        gsap.to(q('.hero-aura--b'), { xPercent: -8, yPercent: -28, ease: 'none', scrollTrigger: { ...base, scrub: 1 } })
        gsap.to(q('.hero-grid'), { yPercent: 12, ease: 'none', scrollTrigger: { ...base, scrub: 1 } })
        gsap.to(q('.hero-card'), { yPercent: -7, ease: 'none', scrollTrigger: { ...base, scrub: 0.9 } })
        gsap.to(q('.hero-watermark'), { xPercent: -10, ease: 'none', scrollTrigger: { ...base, scrub: 1.2 } })
        gsap.to(q('.hero-cue'), {
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: scope.current, start: 'top top', end: '20% top', scrub: true },
        })
      }

      return () => unsubscribe()
    },
    { scope, dependencies: [simpleMode] },
  )

  return (
    <section id="hero" ref={scope} data-section data-label="Start" className="relative overflow-hidden">
      {/* background field */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="hero-grid tex-lines absolute inset-0" />
        <div className="tex-grid absolute inset-0" />
        <span
          className="hero-aura hero-aura--a"
          style={{
            width: '42vw',
            height: '42vw',
            top: '-12%',
            left: '-8%',
            background: 'color-mix(in srgb, var(--brand) 60%, transparent)',
          }}
        />
        <span
          className="hero-aura hero-aura--b"
          style={{
            width: '34vw',
            height: '34vw',
            bottom: '-14%',
            right: '-6%',
            background: 'color-mix(in srgb, var(--accent-2) 42%, transparent)',
          }}
        />
      </div>

      <span
        className="hero-watermark pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      >
        VERIFY
      </span>

      <div className="wrap relative grid items-center gap-12 pt-16 pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pt-24">
        <div>
          <p className="meta hero-eyebrow">Cyber-safety, explained</p>
          <h1 className="hero-title h-display mt-5 max-w-[15ch]">
            Pause before you <span className="text-emphasis">pay</span>.
            <br />
            Pause before you click.
          </h1>
          <p className="lede hero-lede mt-6 max-w-xl">
            Check suspicious messages, links and digital interactions before they cost you money.
            Plain-language verdicts, the exact phrases that stood out, and clear next steps — nothing
            you check is stored.
          </p>
          <div className="hero-cta mt-8 flex flex-wrap items-center gap-4">
            <Link to="/scam-checker" className="btn btn-primary btn-lg">
              Open Scam Checker
              <Icon name="arrowRight" size={17} />
            </Link>
            <a href="#tools" className="btn btn-outline btn-lg">
              Explore safety tools
            </a>
          </div>
          <p className="meta hero-meta mt-8">
            Trust Nothing. Verify Everything. · Rule-based risk indicators, not AI claims.
          </p>
        </div>

        <div className="hero-card">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="meta">Live preview · real /api/check</p>
            <Link to="/scam-checker" className="tlink-accent text-sm">
              Open full tool
            </Link>
          </div>
          <ScamCheckerTool
            compact
            emptyTitle="Preview before you send"
            emptyBody="Pick an example or paste a message. The verdict, matched phrases and next steps appear here — nothing is stored."
          />
        </div>
      </div>

      <div
        className="hero-cue absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
        aria-hidden="true"
      >
        <span className="meta">Scroll</span>
        <span className="cue-line block h-10 w-px" style={{ background: 'var(--ink-faint)' }} />
      </div>
    </section>
  )
}
