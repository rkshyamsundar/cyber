import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SimpleModeToggle from './SimpleModeToggle'
import ThemeToggle from './ThemeToggle'
import Wordmark from './Wordmark'
import Icon from './ui/Icon'
import { Button } from './ui/kit'
import { useSimpleMode } from '../context/SimpleModeContext'

const GROUPS = [
  {
    label: 'Check & verify',
    links: [
      { to: '/scam-checker', label: 'Scam Checker', desc: 'Paste a message or link' },
      { to: '/app-scanner', label: 'App Safety Scanner', desc: 'Review app permissions' },
      { to: '/digital-arrest-trainer', label: 'Digital Arrest Trainer', desc: 'Practise the call' },
    ],
  },
  {
    label: 'Act & recover',
    links: [
      { to: '/pause-protect', label: 'Pause & Protect', desc: 'A calm 60-second pause' },
      { to: '/report-scam', label: 'Report a Scam', desc: 'Build a ready-to-share report' },
    ],
  },
]

/* Top-level destinations, shown in the nav island and in the mobile menu.
   Kept separate from GROUPS so the Tools dropdown can stay focused. */
const TOP_NAV = [
  { to: '/scam-radar', label: 'Scam Radar' },
  { to: '/learn', label: 'Learn' },
  { to: '/about', label: 'About' },
]

/* ---------- notch wings ----------
   Inverted-radius corners that "notch" the nav island into its bar.
   Filled with the island's own surface colour via currentColor, so they
   follow light/dark themes with no extra tokens. */

function NotchLeftWing({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
      className={`notch-wing notch-wing--left ${className}`}
    >
      <path d="M 0 0 C 11.046 0 20 8.954 20 20 H 21 V -1 H 0 Z" fill="currentColor" />
    </svg>
  )
}

function NotchRightWing({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
      className={`notch-wing notch-wing--right ${className}`}
    >
      <path d="M 20 0 C 8.954 0 0 8.954 0 20 H -1 V -1 H 20 Z" fill="currentColor" />
    </svg>
  )
}

/* Corner wings sit under the left/right edges and flare the notch outward. */

function navClass({ isActive }) {
  return isActive ? 'nav-link nav-link-active' : 'nav-link'
}

/**
 * Desktop nav island: every item (Tools, Scam Radar, Learn) sits centered
 * in a notched surface, and a single pill slides between them with a
 * spring-like ease — mirroring the reference `layoutId` pill. The pill
 * follows the active route, then the hovered item, then back.
 */
function NavIsland({ toolsOpen, setToolsOpen }) {
  const navRef = useRef(null)
  const pillRef = useRef(null)
  const { simpleMode } = useSimpleMode()
  const location = useLocation()

  const activeKey = useMemo(() => {
    if (toolsOpen) return 'tools'
    if (location.pathname.startsWith('/scam-radar')) return '/scam-radar'
    if (location.pathname.startsWith('/learn')) return '/learn'
    if (location.pathname.startsWith('/about')) return '/about'
    return null
  }, [toolsOpen, location.pathname])

  const [hoverKey, setHoverKey] = useState(null)
  const targetKey = hoverKey ?? activeKey

  const move = useCallback(
    (animate) => {
      const pill = pillRef.current
      const nav = navRef.current
      if (!pill || !nav) return
      const el = targetKey ? nav.querySelector(`[data-nav-key="${targetKey}"]`) : null
      if (!el) {
        gsap.to(pill, { autoAlpha: 0, overwrite: true, duration: animate ? 0.2 : 0 })
        return
      }
      const navRect = nav.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      const to = {
        x: rect.left - navRect.left,
        y: rect.top - navRect.top,
        width: rect.width,
        height: rect.height,
        autoAlpha: 1,
      }
      if (animate && !simpleMode) {
        gsap.to(pill, { ...to, duration: 0.5, ease: 'back.out(1.4)', overwrite: true })
      } else {
        gsap.set(pill, to)
      }
    },
    [targetKey, simpleMode],
  )

  const firstRef = useRef(true)
  useLayoutEffect(() => {
    move(!firstRef.current)
    firstRef.current = false
    const nav = navRef.current
    if (!nav) return undefined
    const ro = new ResizeObserver(() => move(false))
    ro.observe(nav)
    const onResize = () => move(false)
    window.addEventListener('resize', onResize)
    // Centered layout can shift when webfonts swap without changing the
    // island's own size, so re-measure once fonts settle.
    let cancelled = false
    document.fonts?.ready.then(() => {
      if (!cancelled) move(false)
    })
    return () => {
      cancelled = true
      ro.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [move])

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className="nav-island items-center"
      onPointerLeave={() => setHoverKey(null)}
    >
      <span ref={pillRef} className="nav-pill" aria-hidden="true" />

      <div className="relative z-10 flex items-center gap-1">
        <ToolsMenu
          open={toolsOpen}
          setOpen={setToolsOpen}
          dataNavKey="tools"
          onEnter={() => setHoverKey('tools')}
          onLeave={() => setHoverKey(null)}
        />
        {TOP_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={navClass}
            data-nav-key={item.to}
            onPointerEnter={() => setHoverKey(item.to)}
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

function ToolsMenu({ open, setOpen, dataNavKey, onEnter, onLeave }) {
  const ref = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    function onDocPointer(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDocPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDocPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, setOpen])

  return (
    <div ref={ref} className="relative" onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="tools-panel"
        onClick={() => setOpen(!open)}
        data-nav-key={dataNavKey}
        className={`nav-link ${open ? 'nav-link-active' : ''}`}
      >
        Tools
        <Icon
          name="chevronDown"
          size={14}
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open ? (
        <div
          id="tools-panel"
          className="absolute left-0 top-full z-50 mt-3 w-[min(42rem,calc(100vw-2rem))] rounded-xl border border-line-strong bg-[var(--bg)] p-5 shadow-2xl"
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-3">
            {GROUPS.map((group) => (
              <div key={group.label}>
                <p className="meta">{group.label}</p>
                <ul className="mt-2 space-y-0.5">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <NavLink
                        to={link.to}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `block rounded-lg px-2 py-1.5 transition-colors ${
                            isActive
                              ? 'bg-[color-mix(in_srgb,var(--ink)_10%,transparent)]'
                              : 'hover:bg-[color-mix(in_srgb,var(--ink)_7%,transparent)]'
                          }`
                        }
                      >
                        <span className="block text-sm font-bold text-ink">{link.label}</span>
                        <span className="block text-xs text-ink-soft">{link.desc}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
            <p className="text-xs text-ink-soft">Five safety modules, grouped by what you need.</p>
            <Link
              to="/scam-checker"
              onClick={() => setOpen(false)}
              className="tlink-accent text-sm"
            >
              Check a scam
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const location = useLocation()
  const menuButtonRef = useRef(null)
  const headerRef = useRef(null)

  // Hide the bar on scroll-down, bring it back on scroll-up.
  useEffect(() => {
    const header = headerRef.current
    if (!header) return undefined
    const trigger = ScrollTrigger.create({
      start: 'top -90',
      end: 99999,
      onUpdate: (self) => {
        const hidden = self.direction === 1 && window.scrollY > 320
        header.classList.toggle('is-hidden', hidden && !mobileOpen)
      },
    })
    return () => trigger.kill()
  }, [mobileOpen])

  useEffect(() => {
    setMobileOpen(false)
    setToolsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return undefined
    function onKey(e) {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  return (
    <header ref={headerRef} className="site-nav">
      <div className="wrap flex h-16 items-center justify-between gap-4 xl:hidden">
        <Wordmark />

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={19} />
          </button>
        </div>
      </div>

      <div className="relative hidden h-16 xl:block">
        <div className="notch-bar">
          <NotchLeftWing />
          <NotchRightWing />

          <Wordmark />

          <span className="notch-sep" aria-hidden="true" />

          <NavIsland toolsOpen={toolsOpen} setToolsOpen={setToolsOpen} />

          <span className="notch-sep" aria-hidden="true" />

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <SimpleModeToggle compact />
            <Button to="/scam-checker" size="sm" variant="primary">
              Check a scam
              <Icon name="arrowRight" size={16} />
            </Button>
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-menu"
          data-lenis-prevent
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-[var(--bg)] px-4 pb-6 pt-4 lg:hidden"
        >
          <Button to="/scam-checker" variant="primary" className="w-full" onClick={() => setMobileOpen(false)}>
            Check a scam
            <Icon name="arrowRight" size={16} />
          </Button>

          <div className="mt-5 space-y-5">
            {GROUPS.map((group) => (
              <div key={group.label}>
                <p className="meta px-1">{group.label}</p>
                <ul className="mt-1.5">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <NavLink
                        to={link.to}
                        className={({ isActive }) =>
                          `flex items-baseline justify-between gap-3 rounded-lg px-2 py-2 transition-colors ${
                            isActive
                              ? 'bg-[color-mix(in_srgb,var(--ink)_10%,transparent)] text-ink'
                              : 'text-ink-soft hover:bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] hover:text-ink'
                          }`
                        }
                      >
                        <span className="text-[0.98rem] font-semibold">{link.label}</span>
                        <span className="text-right text-xs text-ink-soft">{link.desc}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <p className="meta px-1">More</p>
              <ul className="mt-1.5">
                {TOP_NAV.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `block rounded-lg px-2 py-2 text-[0.98rem] font-semibold transition-colors ${
                          isActive
                            ? 'bg-[color-mix(in_srgb,var(--ink)_10%,transparent)] text-ink'
                            : 'text-ink-soft hover:bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] hover:text-ink'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
            <SimpleModeToggle />
            <Link
              to="/#emergency"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2 text-sm font-bold"
              style={{ color: 'var(--danger)' }}
            >
              Emergency help
              <Icon name="arrowRight" size={15} />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
