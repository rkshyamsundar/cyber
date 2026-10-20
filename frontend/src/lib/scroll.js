import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * One Lenis instance for the whole app, driven by GSAP's ticker so
 * ScrollTrigger and the smooth scroll share a single rAF loop.
 * Returns null when motion is not wanted (Simple Mode / reduced motion).
 */
let lenis = null
let raf = null

export function initSmoothScroll({ enabled = true } = {}) {
  if (!enabled || typeof window === 'undefined') return null
  if (lenis) return lenis

  lenis = new Lenis({
    // lerp (not duration+easing): continuous, frame-rate-independent smoothing
    // that tracks the input device instead of gliding for a fixed tail.
    lerp: 0.1,
    smoothWheel: true,
    wheelMultiplier: 1,
    // Smooth scrolling on touch too, so phones/tablets feel the same as desktop.
    syncTouch: true,
    syncTouchLerp: 0.09,
    touchMultiplier: 1.4,
    // Inertia follows native momentum on trackpads rather than a fixed duration.
    overscroll: true,
    // In-page anchors (#tools, #emergency) glide through Lenis, not native jump.
    anchors: { offset: -8 },
    // A click on an internal link should not keep drifting afterwards.
    stopInertiaOnNavigate: true,
    // We drive rAF ourselves through GSAP's ticker — no second loop.
    autoRaf: false,
  })

  lenis.on('scroll', ScrollTrigger.update)

  raf = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  return lenis
}

export function destroySmoothScroll() {
  if (!lenis) return
  if (raf) gsap.ticker.remove(raf)
  lenis.destroy()
  lenis = null
  raf = null
}

export function getLenis() {
  return lenis
}

/** Route changes should jump, not smooth-scroll, to the top. */
export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true })
  else window.scrollTo({ top: 0, behavior: 'auto' })
}

export function stopScroll() {
  lenis?.stop()
}

export function startScroll() {
  lenis?.start()
}

export function scrollToTarget(target, options = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset: -8, duration: 0.9, ...options })
    return
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
