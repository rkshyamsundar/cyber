import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SimpleModeToggle from './SimpleModeToggle'
import ThemeToggle from './ThemeToggle'
import Wordmark from './Wordmark'
import Icon from './ui/Icon'
import { Button } from './ui/kit'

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
      { to: '/scam-radar', label: 'Scam Radar', desc: 'Patterns and official guidance' },
    ],
  },
  {
    label: 'Learn',
    links: [
      { to: '/learn', label: 'Awareness Hub', desc: 'Guides and a quick quiz' },
      { to: '/about', label: 'About IsItAScam?', desc: 'What is real, what is not' },
    ],
  },
]

function navClass({ isActive }) {
  return isActive ? 'nav-link nav-link-active' : 'nav-link'
}

function ToolsMenu({ open, setOpen }) {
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
    <div ref={ref} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="tools-panel"
        onClick={() => setOpen(!open)}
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
          className="absolute left-0 top-full z-50 mt-2 w-[min(42rem,calc(100vw-2rem))] rounded-xl border border-line-strong bg-[var(--bg)] p-5 shadow-2xl"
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
            <p className="text-xs text-ink-soft">All seven safety modules, grouped by what you need.</p>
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
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Wordmark />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <ToolsMenu open={toolsOpen} setOpen={setToolsOpen} />
          <NavLink to="/scam-radar" className={navClass}>
            Scam Radar
          </NavLink>
          <NavLink to="/learn" className={navClass}>
            Learn
          </NavLink>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <div className="hidden xl:block">
            <SimpleModeToggle compact />
          </div>
          <Button to="/scam-checker" size="sm" variant="primary" className="hidden sm:inline-flex">
            Check a scam
            <Icon name="arrowRight" size={16} />
          </Button>

          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={19} />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-menu"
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
                          `flex items-baseline justify-between gap-3 rounded-lg px-2 py-2 ${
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
