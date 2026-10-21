import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSimpleMode } from '../../context/SimpleModeContext'

gsap.registerPlugin(ScrollTrigger)

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * One-shot scroll reveal for the Learn page.
 *
 * Each marked block fades up the first time it enters the viewport and then
 * stays put — unlike the site-wide hook, nothing is hidden again when you
 * scroll back up, which matters on a page you actually read.
 *
 * With no JS, in Simple Mode, or under reduced motion, every block is
 * simply visible: the hidden state is only ever set from JS.
 */
export default function useLearnReveal(scopeRef, deps = []) {
  const { simpleMode } = useSimpleMode()
  // The deps only exist to re-run the effect; a string key keeps the
  // dependency array statically checkable.
  const depKey = (deps || []).join('|')

  useEffect(() => {
    const scope = scopeRef.current
    if (!scope) return undefined
    if (simpleMode) return undefined
    if (prefersReducedMotion()) return undefined

    const els = gsap.utils.toArray('.learn-reveal', scope)
    if (!els.length) return undefined

    gsap.set(els, { opacity: 0, y: 18 })

    const triggers = els.map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () =>
          gsap.to(el, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', overwrite: true }),
      }),
    )

    return () => {
      triggers.forEach((t) => t.kill())
      gsap.set(els, { clearProps: 'opacity,transform' })
    }
  }, [scopeRef, simpleMode, depKey])
}
