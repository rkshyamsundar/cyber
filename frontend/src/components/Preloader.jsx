import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { markIntroDone } from '../lib/intro'
import { stopScroll, startScroll } from '../lib/scroll'
import { useSimpleMode } from '../context/SimpleModeContext'

let started = false

/**
 * Intro curtain: a mono counter to 100, a rule that fills, then the
 * whole panel wipes up and the hero takes over. Fully skipped in
 * Simple Mode / reduced motion.
 */
export default function Preloader() {
  const rootRef = useRef(null)
  const numRef = useRef(null)
  const { simpleMode } = useSimpleMode()

  useEffect(() => {
    if (simpleMode) {
      markIntroDone()
      return undefined
    }
    if (started) return undefined
    started = true

    const root = rootRef.current
    const num = { v: 0 }
    const counter = numRef.current

    stopScroll()
    document.body.classList.add('is-intro')

    const tl = gsap.timeline({
      onComplete: () => {
        document.body.classList.remove('is-intro')
        startScroll()
        ScrollTrigger.refresh()
        gsap.set(root, { display: 'none' })
      },
    })

    tl.to(num, {
      v: 100,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (counter) counter.textContent = String(Math.round(num.v)).padStart(3, '0')
      },
    })
      .fromTo(
        '.preloader__bar',
        { scaleX: 0 },
        { scaleX: 1, duration: 1.35, ease: 'power2.inOut' },
        0,
      )
      .add(markIntroDone)
      .to('.preloader__content', { yPercent: -30, autoAlpha: 0, duration: 0.5, ease: 'power3.in' }, '>')
      .to(root, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '<0.1')

    return undefined
  }, [simpleMode])

  if (simpleMode) return null

  return (
    <div ref={rootRef} className="preloader" role="status" aria-label="Loading IsItAScam">
      <div className="preloader__content flex flex-col items-center gap-6">
        <p className="meta" style={{ color: 'rgba(242,239,233,0.6)' }}>
          IsItAScam? · Trust nothing, verify everything
        </p>
        <p ref={numRef} className="preloader__num">
          000
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <div className="preloader__bar" />
      </div>
    </div>
  )
}
