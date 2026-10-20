import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import { whenIntroDone } from '../lib/intro'
import { splitWords } from '../lib/split'
import Icon from '../components/ui/Icon'
import { EASE } from './data'

/**
 * 01 · HERO — a cinematic, editorial opener.
 *
 * Left: eyebrow, serif headline (masked word reveal), lede, two CTAs,
 * and the trust line. Right: a "signal" composition — concentric radar
 * rings, a sweeping scan arc, and drifting node marks. It reads as a
 * designed focal point rather than a product card, and layers react
 * subtly to scroll and pointer movement.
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
          .from(
            q('.hero-signal'),
            { autoAlpha: 0, scale: 0.92, duration: 1.1, ease: EASE.out, immediateRender: false },
            0.25,
          )
          .from(
            q('.hero-ring'),
            { autoAlpha: 0, scale: 0.86, duration: 0.9, stagger: 0.08, ease: EASE.softOut, immediateRender: false },
            0.4,
          )
          .from(
            q('.hero-node'),
            { autoAlpha: 0, scale: 0.4, duration: 0.6, stagger: 0.05, ease: EASE.softOut, immediateRender: false },
            0.55,
          )
          .from(
            q('.hero-scan'),
            { autoAlpha: 0, duration: 0.9, ease: EASE.softOut, immediateRender: false },
            0.7,
          )
          .from(
            q('.hero-signal-meta'),
            { autoAlpha: 0, y: 14, duration: 0.7, ease: EASE.softOut, immediateRender: false },
            0.7,
          )

        unsubscribe = whenIntroDone(() => intro.play(0))
      }

      if (!simpleMode) {
        const base = { trigger: scope.current, start: 'top top', end: 'bottom top' }

        gsap.to(q('.hero-title'), { yPercent: -16, ease: 'none', scrollTrigger: { ...base, scrub: 0.8 } })
        gsap.to(q('.hero-copy'), { yPercent: -6, ease: 'none', scrollTrigger: { ...base, scrub: 0.9 } })
        gsap.to(q('.hero-aura--a'), { xPercent: 10, yPercent: 36, ease: 'none', scrollTrigger: { ...base, scrub: 1 } })
        gsap.to(q('.hero-aura--b'), { xPercent: -8, yPercent: -28, ease: 'none', scrollTrigger: { ...base, scrub: 1 } })
        gsap.to(q('.hero-grid'), { yPercent: 12, ease: 'none', scrollTrigger: { ...base, scrub: 1 } })
        gsap.to(q('.hero-signal'), { yPercent: -12, scale: 1.04, ease: 'none', scrollTrigger: { ...base, scrub: 0.9 } })
        gsap.to(q('.hero-signal-glow'), { yPercent: 20, ease: 'none', scrollTrigger: { ...base, scrub: 1.2 } })
        gsap.to(q('.hero-watermark'), { xPercent: -10, ease: 'none', scrollTrigger: { ...base, scrub: 1.2 } })
        gsap.to(q('.hero-cue'), {
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: scope.current, start: 'top top', end: '20% top', scrub: true },
        })

        // Restrained pointer parallax on the signal — pointer-fine only.
        const stage = q('.hero-stage')[0]
        if (stage && window.matchMedia('(pointer: fine)').matches) {
          const rings = q('.hero-ring-layer')[0]
          const glow = q('.hero-signal-glow')[0]
          const rX = rings ? gsap.quickTo(rings, 'x', { duration: 0.8, ease: 'power3' }) : null
          const rY = rings ? gsap.quickTo(rings, 'y', { duration: 0.8, ease: 'power3' }) : null
          const gX = glow ? gsap.quickTo(glow, 'x', { duration: 1.1, ease: 'power3' }) : null
          const gY = glow ? gsap.quickTo(glow, 'y', { duration: 1.1, ease: 'power3' }) : null

          const onMove = (e) => {
            const r = stage.getBoundingClientRect()
            const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
            const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
            rX?.(nx * 14)
            rY?.(ny * 14)
            gX?.(nx * -24)
            gY?.(ny * -24)
          }
          const onLeave = () => {
            rX?.(0)
            rY?.(0)
            gX?.(0)
            gY?.(0)
          }
          stage.addEventListener('pointermove', onMove)
          stage.addEventListener('pointerleave', onLeave)

          return () => {
            unsubscribe()
            stage.removeEventListener('pointermove', onMove)
            stage.removeEventListener('pointerleave', onLeave)
          }
        }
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

      <div className="wrap relative grid items-center gap-14 pt-16 pb-24 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pt-24">
        <div className="hero-copy">
          <p className="meta hero-eyebrow">Cyber-safety, explained</p>
          <h1 className="hero-title h-display mt-6 max-w-[14ch]">
            Pause before you <span className="text-emphasis">pay</span>.
            <br />
            Pause before you click.
          </h1>
          <p className="lede hero-lede mt-7 max-w-xl">
            Check suspicious messages, links and digital interactions before they cost you money.
            Plain-language verdicts, the exact phrases that stood out, and clear next steps — nothing
            you check is stored.
          </p>
          <div className="hero-cta mt-9 flex flex-wrap items-center gap-4">
            <Link to="/scam-checker" className="btn btn-primary btn-lg">
              Open Scam Checker
              <Icon name="arrowRight" size={17} />
            </Link>
            <a href="#tools" className="btn btn-outline btn-lg">
              Explore safety tools
            </a>
          </div>
          <p className="meta hero-meta mt-9">
            Trust Nothing. Verify Everything. · Rule-based risk indicators, not AI claims.
          </p>
        </div>

        {/* Cinematic signal composition — decorative, no product UI. */}
        <div className="hero-stage relative mx-auto flex w-full max-w-[34rem] items-center justify-center lg:mx-0 lg:justify-end">
          <div className="hero-signal relative aspect-square w-full" aria-hidden="true">
            <div
              className="hero-signal-glow absolute inset-[8%] rounded-full"
              style={{
                background:
                  'radial-gradient(closest-side, color-mix(in srgb, var(--brand) 30%, transparent), transparent 74%)',
                filter: 'blur(28px)',
              }}
            />

            <div className="hero-ring-layer absolute inset-0">
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 400 400"
                fill="none"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <linearGradient id="heroRing" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--emphasis)" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="var(--emphasis)" stopOpacity="0.1" />
                  </linearGradient>
                  <linearGradient id="heroSweep" x1="0.5" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--accent-2)" stopOpacity="0" />
                    <stop offset="70%" stopColor="var(--accent-2)" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.9" />
                  </linearGradient>
                </defs>

                {/* outer measure ticks */}
                <g stroke="var(--line-strong)" strokeWidth="1">
                  <line x1="200" y1="10" x2="200" y2="26" />
                  <line x1="200" y1="374" x2="200" y2="390" />
                  <line x1="10" y1="200" x2="26" y2="200" />
                  <line x1="374" y1="200" x2="390" y2="200" />
                </g>

                {/* concentric rings */}
                <circle className="hero-ring" cx="200" cy="200" r="184" stroke="var(--line)" strokeWidth="1" />
                <circle className="hero-ring" cx="200" cy="200" r="146" stroke="var(--line)" strokeWidth="1" />
                <circle
                  className="hero-ring"
                  cx="200"
                  cy="200"
                  r="108"
                  stroke="url(#heroRing)"
                  strokeWidth="1.25"
                />
                <circle className="hero-ring" cx="200" cy="200" r="70" stroke="var(--line-strong)" strokeWidth="1" />
                <circle
                  className="hero-ring"
                  cx="200"
                  cy="200"
                  r="34"
                  stroke="var(--emphasis)"
                  strokeWidth="1.5"
                  strokeOpacity="0.7"
                />

                {/* crosshair guides */}
                <g stroke="var(--line)" strokeWidth="1">
                  <line x1="200" y1="16" x2="200" y2="70" />
                  <line x1="200" y1="330" x2="200" y2="384" />
                  <line x1="16" y1="200" x2="70" y2="200" />
                  <line x1="330" y1="200" x2="384" y2="200" />
                </g>

                {/* scan sector — the sweeping arc */}
                <path
                  className="hero-scan"
                  d="M200 200 L200 16 A184 184 0 0 1 330 84 Z"
                  fill="url(#heroSweep)"
                />
                <line
                  className="hero-scan"
                  x1="200"
                  y1="200"
                  x2="330"
                  y2="84"
                  stroke="var(--accent-2)"
                  strokeWidth="1.5"
                  strokeOpacity="0.8"
                />

                {/* signal nodes */}
                <g fill="var(--emphasis)">
                  <circle className="hero-node" cx="306" cy="140" r="3.5" />
                  <circle className="hero-node" cx="120" cy="262" r="3" />
                  <circle className="hero-node" cx="252" cy="300" r="2.5" fill="var(--accent-2)" />
                </g>
                <circle cx="200" cy="200" r="4" fill="var(--ink)" />
              </svg>
            </div>
          </div>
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
