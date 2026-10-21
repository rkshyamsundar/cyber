import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * The scroll-driven mood of the background.
 *
 * One shared, mutable object that the field reads every frame. A single
 * scrubbed timeline walks the story beats of the home sequence and
 * interpolates the palette position, speed and density between them — no
 * hard cuts, every transition eased.
 *
 * `tint` is a position on the palette ramp: 0 ink · 1 soft · 2 amber ·
 * 3 crimson · 4 teal.
 */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

const CALM = {
  speed: 1,
  density: 0.5,
  converge: 0,
  stream: 0,
  grid: 0,
  scan: 0,
  pulse: 0,
  tint: 0,
}

const BEATS = {
  hero: { speed: 1, density: 0.5, converge: 0, stream: 0, grid: 0, scan: 0, pulse: 0, tint: 0 },
  threat: { speed: 2, density: 0.85, converge: 0.9, stream: 0, grid: 0, scan: 0, pulse: 0, tint: 2 },
  path: { speed: 3.1, density: 1, converge: 0.12, stream: 1, grid: 0, scan: 0, pulse: 1, tint: 3 },
  tools: { speed: 1.3, density: 0.72, converge: 0, stream: 0, grid: 1, scan: 1, pulse: 0, tint: 4 },
  impact: { speed: 0.8, density: 0.42, converge: 0, stream: 0, grid: 0, scan: 0, pulse: 0, tint: 1 },
  emergency: { speed: 0.6, density: 0.32, converge: 0, stream: 0, grid: 0, scan: 0, pulse: 0, tint: 0 },
  finale: { speed: 1, density: 0.58, converge: 0, stream: 0, grid: 0, scan: 0, pulse: 0, tint: 0 },
}

export const mood = {
  ...CALM,
  /** How present each section is right now — drives the depth layers. */
  focus: {},
  /** Page scroll progress, 0 → 1. */
  scroll: 0,
  /** Scan line position in client pixels. */
  scanY: -9999,
}

function reset() {
  Object.assign(mood, CALM)
  mood.focus = {}
  mood.scroll = 0
  mood.scanY = -9999
  cache = []
}

/** Document-space geometry, refreshed with the layout — never read per frame. */
let cache = []

/**
 * Bind the home story to the scroll. Returns a teardown function.
 * Pages without story sections simply stay in the calm evening mood.
 */
export function attachMoodScroll() {
  reset()

  const sections = Array.from(document.querySelectorAll('section[data-section]')).filter(
    (section) => BEATS[section.id],
  )
  if (!sections.length) return () => {}

  const scrollRange = () =>
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight)

  /** Document-space geometry, refreshed with the layout — never read per frame. */
  const recache = () => {
    cache = sections.map((section) => {
      const rect = section.getBoundingClientRect()
      return { id: section.id, top: rect.top + window.scrollY, height: rect.height }
    })
  }

  const centreOf = (element) => {
    const rect = element.getBoundingClientRect()
    const top = rect.top + window.scrollY
    return clamp((top + rect.height / 2 - window.innerHeight / 2) / scrollRange(), 0, 1)
  }

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      invalidateOnRefresh: true,
      onRefresh: (self) => {
        recache()
        measure(self.progress)
      },
      onUpdate: (self) => measure(self.progress),
    },
  })

  let previous = 0
  sections.forEach((section) => {
    const beat = BEATS[section.id]
    if (!beat) return
    const at = centreOf(section)
    const duration = Math.max(0.04, at - previous)
    timeline.to(mood, { ...beat, duration, ease: 'power2.inOut' }, Math.max(0, at - duration))
    previous = at
  })

  // The breach pulses once, then settles into the drain.
  const pathAt = sections.findIndex((section) => section.id === 'path')
  if (pathAt >= 0) {
    const at = centreOf(sections[pathAt])
    timeline.to(mood, { pulse: 0, duration: 0.06, ease: 'power2.out' }, at + 0.03)
  }

  // Make sure the last beat holds all the way to the end of the page.
  timeline.to(mood, { duration: 0.001 }, 1)

  recache()
  measure(0)

  return () => {
    timeline.scrollTrigger?.kill()
    timeline.kill()
    reset()
  }
}

/**
 * Per-section presence + the scan sweep, recomputed as the page scrolls.
 * Reads the cached geometry, not the layout — this runs on every frame.
 */
function measure(progress) {
  mood.scroll = progress
  const vh = window.innerHeight
  const scrollY = window.scrollY

  cache.forEach((section) => {
    const top = Math.max(section.top, scrollY)
    const bottom = Math.min(section.top + section.height, scrollY + vh)
    const overlap = Math.max(0, bottom - top)
    mood.focus[section.id] = clamp(overlap / Math.min(section.height, vh), 0, 1)
  })

  const defense = cache.find((section) => section.id === 'tools')
  if (defense) {
    const local = clamp((scrollY + vh - defense.top) / (defense.height + vh), 0, 1)
    mood.scanY = vh * (1.15 - local * 1.3)
  }
}
