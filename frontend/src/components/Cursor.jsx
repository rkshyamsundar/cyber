import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useSimpleMode } from '../context/SimpleModeContext'

const MAGNETIC = 'a, button, [data-magnetic]'

/**
 * Desktop-only custom cursor with a magnetic pull on buttons/links.
 * Transform-only, one rAF loop shared with GSAP. Disabled for touch
 * devices, reduced motion, and Simple Mode.
 */
export default function Cursor() {
  const ringRef = useRef(null)
  const dotRef = useRef(null)
  const { simpleMode } = useSimpleMode()

  useEffect(() => {
    if (simpleMode) return undefined
    const fine = window.matchMedia('(pointer: fine)').matches
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || noMotion) return undefined

    const ring = ringRef.current
    const dot = dotRef.current
    const root = document.documentElement
    root.classList.add('has-cursor')

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power2.out' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power2.out' })
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' })

    let magnetic = null

    const resetMagnetic = () => {
      if (!magnetic) return
      gsap.to(magnetic, { x: 0, y: 0, duration: 0.5, ease: 'power3.out' })
      magnetic = null
    }

    const onMove = (e) => {
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)

      if (magnetic) {
        const r = magnetic.getBoundingClientRect()
        const mx = e.clientX - (r.left + r.width / 2)
        const my = e.clientY - (r.top + r.height / 2)
        gsap.to(magnetic, { x: mx * 0.28, y: my * 0.28, duration: 0.5, ease: 'power3.out' })
      }
    }

    const onOver = (e) => {
      const target = e.target.closest?.(MAGNETIC)
      gsap.to(ring, { scale: target ? 1.7 : 1, duration: 0.35, ease: 'power3.out' })
      if (target && !magnetic) magnetic = target
    }

    const onOut = (e) => {
      const target = e.target.closest?.(MAGNETIC)
      if (target === magnetic) resetMagnetic()
    }

    const onLeave = () => gsap.to([dot, ring], { autoAlpha: 0, duration: 0.2 })
    const onEnter = () => gsap.to([dot, ring], { autoAlpha: 1, duration: 0.2 })

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('pointerout', onOut, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerenter', onEnter)

    return () => {
      root.classList.remove('has-cursor')
      resetMagnetic()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerout', onOut)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerenter', onEnter)
    }
  }, [simpleMode])

  if (simpleMode) return null

  return (
    <>
      <div ref={ringRef} className="cursor__ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor__dot" aria-hidden="true" />
    </>
  )
}
