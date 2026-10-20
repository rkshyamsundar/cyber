import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Scroll-reveal for every `.reveal` element inside the returned scope.
 * Nothing is hidden unless JS + animation are both allowed.
 */
export default function useReveal(deps = []) {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode || prefersReducedMotion()) {
        document.documentElement.classList.remove('js-reveal')
        return undefined
      }
      const els = gsap.utils.toArray('.reveal', scope.current)
      if (!els.length) return undefined

      document.documentElement.classList.add('js-reveal')
      gsap.set(els, { opacity: 0, y: 22 })

      const triggers = ScrollTrigger.batch(els, {
        start: 'top 88%',
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.6,
            ease: 'power2.out',
            overwrite: true,
          }),
        onLeaveBack: (batch) =>
          gsap.to(batch, { opacity: 0, y: 22, duration: 0.35, ease: 'power2.in', overwrite: true }),
      })

      return () => {
        triggers.forEach((t) => t.kill())
        document.documentElement.classList.remove('js-reveal')
        gsap.set(els, { clearProps: 'opacity,transform' })
      }
    },
    { scope, dependencies: [simpleMode, ...deps] },
  )

  return scope
}
