import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollToTarget } from '../lib/scroll'
import { useSimpleMode } from '../context/SimpleModeContext'

/**
 * Persistent scroll UI:
 *  - a top progress bar that fills with page scroll
 *  - a right-hand section rail built from [data-section] blocks
 *  - `html.is-inverted` while an inverted (dark) band crosses the nav
 */
export default function ScrollProgress() {
  const barRef = useRef(null)
  const [sections, setSections] = useState([])
  const [activeId, setActiveId] = useState(null)
  const location = useLocation()
  const { simpleMode } = useSimpleMode()

  // Top progress bar — one scrub, transform-only.
  useEffect(() => {
    if (simpleMode) return undefined
    const bar = barRef.current
    if (!bar) return undefined
    const tween = gsap.to(bar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [location.pathname, simpleMode])

  // Section rail — rescanned per route.
  useEffect(() => {
    if (simpleMode) return undefined
    const els = Array.from(document.querySelectorAll('[data-section]'))
    setSections(els.map((el) => ({ id: el.id, label: el.dataset.label || el.id })))

    const triggers = els.map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom center',
        onToggle: (self) => {
          if (self.isActive) setActiveId(el.id)
        },
      }),
    )
    return () => triggers.forEach((t) => t.kill())
  }, [location.pathname, simpleMode])

  // Color shift when the inverted band reaches the nav.
  useEffect(() => {
    if (simpleMode) {
      document.documentElement.classList.remove('is-inverted')
      return undefined
    }
    const inverted = gsap.utils.toArray('.band-inverse')
    if (!inverted.length) {
      document.documentElement.classList.remove('is-inverted')
      return undefined
    }
    const active = new Set()
    const sync = () => document.documentElement.classList.toggle('is-inverted', active.size > 0)
    const triggers = inverted.map((el, i) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 76px',
        end: 'bottom 76px',
        onToggle: (self) => {
          if (self.isActive) active.add(i)
          else active.delete(i)
          sync()
        },
      }),
    )
    return () => {
      triggers.forEach((t) => t.kill())
      active.clear()
      document.documentElement.classList.remove('is-inverted')
    }
  }, [location.pathname, simpleMode])

  if (simpleMode) return null

  return (
    <>
      <div ref={barRef} className="scrollbar" aria-hidden="true" />
      {sections.length > 1 ? (
        <nav className="rail hidden lg:flex" aria-label="Page sections">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              data-label={s.label}
              aria-label={`Scroll to ${s.label}`}
              aria-current={activeId === s.id ? 'true' : undefined}
              className={`rail__dot ${activeId === s.id ? 'is-active' : ''}`}
              onClick={() => scrollToTarget(`#${s.id}`)}
            />
          ))}
        </nav>
      ) : null}
    </>
  )
}
