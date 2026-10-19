import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const hitStyle = {
  backgroundColor: 'rgba(230,184,77,0.28)',
  boxShadow: 'inset 0 -2px 0 0 rgba(230,184,77,0.9)',
}

const SIGNALS = [
  { label: 'urgency cue', y: 16 },
  { label: 'expiry claim', y: 45 },
  { label: 'raw IP link', y: 74 },
]

export default function ScanDemo() {
  const { simpleMode } = useSimpleMode()
  const rootRef = useRef(null)
  const lineRef = useRef(null)
  const statusRef = useRef(null)
  const tlRef = useRef(null)

  useGSAP(
    () => {
      if (simpleMode) return
      const tl = gsap.timeline({
        scrollTrigger: { trigger: rootRef.current, start: 'top 80%', once: true },
      })
      tlRef.current = tl
      tl.from('.scan-panel', { opacity: 0, y: 24, duration: 0.6, ease: 'power2.out' })
        .set(statusRef.current, { textContent: 'Scanning message…' })
        .fromTo(
          lineRef.current,
          { top: '0%' },
          { top: '100%', duration: 1.6, ease: 'none' },
          '<0.15',
        )
        .to(
          '.scan-hit',
          {
            backgroundColor: hitStyle.backgroundColor,
            boxShadow: hitStyle.boxShadow,
            duration: 0.28,
            stagger: 0.3,
            ease: 'power1.out',
          },
          '<0.35',
        )
        .set(statusRef.current, { textContent: '3 risk phrases matched' })
        .to('.sig-line', { strokeDashoffset: 0, duration: 0.45, stagger: 0.12, ease: 'power1.out' }, '<')
        .from('.scan-verdict', { opacity: 0, y: 12, duration: 0.5, ease: 'power2.out' }, '<0.35')
        .to(lineRef.current, { opacity: 0, duration: 0.35 }, '<')
    },
    { scope: rootRef, dependencies: [simpleMode] },
  )

  const replay = () => tlRef.current?.restart()

  return (
    <div
      ref={rootRef}
      className="reveal relative overflow-hidden rounded-[24px] border border-cream/15 bg-forest-deep/70 p-6 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="meta">Signal analysis · sample SMS</p>
        {!simpleMode && (
          <button
            type="button"
            onClick={replay}
            className="meta underline underline-offset-4 hover:text-cream"
          >
            Replay
          </button>
        )}
      </div>
      <p ref={statusRef} className="mt-1 text-sm text-cream/55">
        {simpleMode ? '3 risk phrases matched' : 'Awaiting input…'}
      </p>

      <div className="relative mt-4 overflow-hidden rounded-2xl border border-cream/10 bg-black/25 p-4">
        <p className="font-mono text-[0.8rem] leading-relaxed text-cream/80">
          <span className="scan-hit rounded px-1" style={simpleMode ? hitStyle : undefined}>
            URGENT:
          </span>{' '}
          Your bank KYC has expired. Verify immediately at{' '}
          <span className="scan-hit rounded px-1" style={simpleMode ? hitStyle : undefined}>
            http://192.168.1.45/kyc
          </span>{' '}
          or your account will be{' '}
          <span className="scan-hit rounded px-1" style={simpleMode ? hitStyle : undefined}>
            permanently frozen
          </span>
          . Reply YES to confirm.
        </p>
        {!simpleMode && (
          <div
            ref={lineRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#5A9B79] to-transparent"
            style={{ boxShadow: '0 0 12px 1px rgba(90,155,121,0.7)' }}
          />
        )}
      </div>

      <svg
        viewBox="0 0 300 90"
        className="mt-4 w-full"
        role="img"
        aria-label="Illustration: three risk signals connecting to a verdict"
      >
        {SIGNALS.map((s) => (
          <line
            key={s.label}
            className="sig-line"
            x1="92"
            y1={s.y}
            x2="158"
            y2="45"
            pathLength="1"
            stroke="#5A9B79"
            strokeWidth="1.2"
            style={simpleMode ? { strokeDashoffset: 0 } : undefined}
          />
        ))}
        <line
          className="sig-line"
          x1="172"
          y1="45"
          x2="238"
          y2="45"
          pathLength="1"
          stroke="#E6B84D"
          strokeWidth="1.4"
          style={simpleMode ? { strokeDashoffset: 0 } : undefined}
        />
        {SIGNALS.map((s) => (
          <g key={`n-${s.label}`}>
            <circle cx="88" cy={s.y} r="4" fill="#1B4D3E" stroke="#5A9B79" strokeWidth="1.2" />
            <text x="10" y={s.y + 3} fill="rgba(243,226,200,0.6)" fontSize="8.5" fontFamily="ui-monospace, monospace">
              {s.label}
            </text>
          </g>
        ))}
        <circle cx="165" cy="45" r="7" fill="#071F1A" stroke="#E6B84D" strokeWidth="1.5" />
        <text x="150" y="66" fill="rgba(230,184,77,0.85)" fontSize="8.5" fontFamily="ui-monospace, monospace" textAnchor="middle">
          verdict
        </text>
        <circle cx="242" cy="45" r="5" fill="#6C151E" stroke="#E6B84D" strokeWidth="1.2" />
        <text x="252" y="48" fill="rgba(243,226,200,0.75)" fontSize="8.5" fontFamily="ui-monospace, monospace">
          suspicious
        </text>
      </svg>

      <div
        className="scan-verdict mt-4 rounded-2xl border border-amber/50 bg-amber/10 p-4"
        style={simpleMode ? { opacity: 1 } : undefined}
      >
        <p className="font-display text-lg font-semibold text-amber">Suspicious</p>
        <p className="mt-1 text-sm text-cream/80">
          Urgency cue · fake-expiry claim · raw IP link
        </p>
        <p className="mt-2 text-sm text-cream/75">
          Suggested action: don’t click the link, don’t pay anything, and preserve the evidence.
        </p>
      </div>
      <p className="mt-3 text-xs text-cream/50">
        Illustrative sample with rule-style phrase highlighting — not a live result from the
        detection engine.
      </p>
    </div>
  )
}
