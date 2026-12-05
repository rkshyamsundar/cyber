import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useSimpleMode } from '../context/SimpleModeContext'
import { attachMoodScroll, mood } from './mood'
import { mountField, mountField2D } from './field'
import './ambient.css'

if (import.meta.env.DEV) {
  window.__ambientMood = mood
}

/**
 * The ambient layer: one fixed canvas behind everything, plus the scroll
 * mood that ties it to the story.
 *
 * It starts after the first paint (so it never delays the hero), stops when
 * the tab is hidden, and stands down entirely in Simple Mode or under
 * prefers-reduced-motion — the static gradient and grain carry the page then.
 */
export default function AmbientField() {
  const { simpleMode } = useSimpleMode()
  const { pathname } = useLocation()
  const ref = useRef(null)

  useEffect(() => {
    if (simpleMode) return undefined

    let cancelled = false
    let handle = null

    async function boot() {
      try {
        const THREE = await import('three')
        if (cancelled || !ref.current) return
        handle = mountField(ref.current, THREE)
      } catch {
        if (cancelled || !ref.current) return
        ref.current.querySelector('canvas')?.remove()
        handle = mountField2D(ref.current)
      }
    }

    const timer = window.setTimeout(boot, 400)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      handle?.destroy()
      handle = null
    }
  }, [simpleMode])

  useEffect(() => {
    const detach = attachMoodScroll()
    return detach
  }, [pathname])

  return (
    <div className="ambient" ref={ref} aria-hidden="true">
      {/* soft pools of light — paper only, the dark theme keeps its own air */}
      <span className="ambient__orbs">
        <span className="ambient__orb ambient__orb--sand" />
        <span className="ambient__orb ambient__orb--sage" />
        <span className="ambient__orb ambient__orb--blush" />
      </span>
    </div>
  )
}
