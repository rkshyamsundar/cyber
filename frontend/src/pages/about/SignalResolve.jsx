import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../../context/SimpleModeContext'
import { prefersReducedMotion } from '../../hooks/useReveal'

const CX = 200
const CY = 200

/* Three concentric rings. Each starts as a broken dashed circle — a signal
   that has not resolved yet — and closes into a continuous one. */
const RINGS = [
  { r: 62, dash: '14 11', spin: -140 },
  { r: 98, dash: '22 17', spin: 210 },
  { r: 134, dash: '9 13', spin: -80 },
]

/* Short radial ticks sitting just outside the rings. Authored in their final
   position; the animation scatters them outward and pulls them back. */
const FRAGMENTS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + 0.21
  const r = 152 + (i % 3) * 11
  const len = 6 + (i % 4) * 4
  return {
    key: `f${i}`,
    x1: CX + Math.cos(angle) * r,
    y1: CY + Math.sin(angle) * r,
    x2: CX + Math.cos(angle) * (r + len),
    y2: CY + Math.sin(angle) * (r + len),
    push: 26 + (i % 5) * 9,
    spin: (i % 2 ? 1 : -1) * (30 + (i % 4) * 22),
  }
})

/**
 * The About hero's abstract visual: fragmented signals resolving into a
 * coherent pattern. No shield, no lock, no stock illustration.
 *
 * The SVG is authored in its RESOLVED state, so with JS disabled — or in
 * Simple Mode, or with reduced motion — the reader still sees a finished
 * diagram. GSAP only plays the journey from scattered to coherent.
 */
export default function SignalResolve() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      const q = gsap.utils.selector(scope)
      const rings = q('.about-signal__ring')
      const frags = q('.about-signal__frag')
      const node = q('.about-signal__node')
      const halo = q('.about-signal__halo')
      const sweep = q('.about-signal__sweep')

      if (simpleMode || prefersReducedMotion()) {
        gsap.set(rings, { rotation: 0, strokeDasharray: '1000 1000', opacity: 1 })
        gsap.set(frags, { opacity: 1, x: 0, y: 0, rotation: 0 })
        gsap.set(node, { scale: 1, opacity: 1, transformOrigin: '50% 50%' })
        gsap.set(halo, { scale: 1, opacity: 0.28, transformOrigin: '50% 50%' })
        gsap.set(sweep, { opacity: 0 })
        return undefined
      }

      // Scatter: broken rings, displaced fragments, dark centre.
      gsap.set(rings, {
        rotation: (i) => RINGS[i].spin,
        strokeDasharray: (i) => RINGS[i].dash,
        opacity: 0.35,
        transformOrigin: '50% 50%',
      })
      gsap.set(frags, {
        opacity: 0,
        x: (i) => FRAGMENTS[i].push,
        y: (i) => -FRAGMENTS[i].push * 0.6,
        rotation: (i) => FRAGMENTS[i].spin,
        transformOrigin: '50% 50%',
      })
      gsap.set(node, { scale: 0.3, opacity: 0, transformOrigin: '50% 50%' })
      gsap.set(halo, { scale: 0.55, opacity: 0, transformOrigin: '50% 50%' })
      gsap.set(sweep, { opacity: 0, scaleY: 0, transformOrigin: '50% 50%' })

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.to(rings, {
        rotation: 0,
        strokeDasharray: '1000 1000',
        opacity: 1,
        duration: 1.5,
        stagger: 0.14,
      })
        .to(
          frags,
          {
            opacity: 0.9,
            x: 0,
            y: 0,
            rotation: 0,
            duration: 1.1,
            stagger: { each: 0.035, from: 'random' },
          },
          0.15,
        )
        .to(node, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2)' }, 0.5)
        .to(halo, { scale: 1, opacity: 0.28, duration: 1.1 }, 0.45)
        .fromTo(
          sweep,
          { opacity: 0.7, scaleY: 0 },
          { opacity: 0, scaleY: 1, duration: 1.2, ease: 'power2.inOut' },
          0.75,
        )

      // A very slow counter-rotation keeps the resolved form alive without
      // demanding attention. Transform-only, so it stays cheap.
      const spin = gsap.to(q('.about-signal__outer'), {
        rotation: 360,
        duration: 120,
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%',
      })

      return () => {
        spin.kill()
        tl.kill()
      }
    },
    { scope, dependencies: [simpleMode] },
  )

  return (
    <svg
      ref={scope}
      className="about-signal"
      viewBox="0 0 400 400"
      role="img"
      aria-label="Abstract diagram: scattered signal fragments and broken rings resolving into three continuous concentric rings with a solid centre."
    >
      <g className="about-signal__outer">
        {RINGS.map((ring) => (
          <circle
            key={ring.r}
            className="about-signal__ring"
            cx={CX}
            cy={CY}
            r={ring.r}
            fill="none"
            stroke="var(--emphasis)"
            strokeWidth={ring.r === 62 ? 2 : 1.25}
            strokeDasharray={ring.dash}
            opacity={0.35}
          />
        ))}
      </g>

      <circle
        className="about-signal__halo"
        cx={CX}
        cy={CY}
        r={52}
        stroke="var(--emphasis)"
        fill="none"
        opacity={0.28}
      />

      <g className="about-signal__frags">
        {FRAGMENTS.map((f) => (
          <line
            key={f.key}
            className="about-signal__frag"
            x1={f.x1}
            y1={f.y1}
            x2={f.x2}
            y2={f.y2}
          />
        ))}
      </g>

      <g className="about-signal__coherent">
        <line x1={CX - 22} y1={CY} x2={CX - 8} y2={CY} />
        <line x1={CX + 8} y1={CY} x2={CX + 22} y2={CY} />
        <line x1={CX} y1={CY - 22} x2={CX} y2={CY - 8} />
        <line x1={CX} y1={CY + 8} x2={CX} y2={CY + 22} />
      </g>

      <circle className="about-signal__node" cx={CX} cy={CY} r={6} />

      <rect
        className="about-signal__sweep"
        x={CX - 0.75}
        y={CY - 150}
        width={1.5}
        height={300}
        fill="var(--emphasis)"
        opacity={0}
      />
    </svg>
  )
}
