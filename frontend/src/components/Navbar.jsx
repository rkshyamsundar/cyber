import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import SimpleModeToggle from './SimpleModeToggle'

const TOOL_LINKS = [
  { to: '/scam-checker', label: 'Scam Checker' },
  { to: '/digital-arrest-trainer', label: 'Digital Arrest Trainer' },
  { to: '/app-scanner', label: 'App Safety Scanner' },
  { to: '/pause-protect', label: 'Pause & Protect' },
  { to: '/report-scam', label: 'Report a Scam' },
]

function navClass({ isActive }) {
  return isActive
    ? 'nav-link nav-link-active'
    : 'nav-link'
}

function ToolsMenu({ open, onToggle, onNavigate }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onToggle(false)
    }
    function onKey(e) {
      if (e.key === 'Escape') onToggle(false)
    }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onToggle])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => onToggle(!open)}
        className={`nav-link inline-flex items-center gap-1 ${open ? 'nav-link-active' : ''}`}
      >
        Tools
        <svg width="10" height="7" viewBox="0 0 10 7" aria-hidden="true" className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <ul
          role="menu"
          className="absolute left-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-[#334155] bg-[#1E293B] p-2 shadow-2xl"
        >
          {TOOL_LINKS.map((t, i) => (
            <li key={t.to} role="none">
              <NavLink
                to={t.to}
                role="menuitem"
                onClick={() => {
                  onNavigate()
                  onToggle(false)
                }}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2.5 text-[0.95rem] transition-colors ${
                    isActive
                      ? 'bg-cream/12 font-semibold text-cream'
                      : 'text-cream/80 hover:bg-cream/8 hover:text-cream'
                  }`
                }
              >
                {t.label}
                {i === 0 && (
                  <span className="rounded-full bg-cream/12 px-2 py-0.5 font-mono text-[0.65rem] text-cream/70">
                    primary
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    setToolsOpen(false)
  }, [location.pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-[#334155] bg-[#1E293B]/92 backdrop-blur-md">
      <nav aria-label="Main" className="wrap flex h-16 w-full items-center">
        <div className="flex w-full items-center justify-between px-0 sm:px-2">
          <div className="flex flex-1 justify-start">
            <Link to="/" className="flex items-baseline gap-2 leading-none" aria-label="Kavach Scam Shield, home">
              <span className="font-display text-[1.35rem] font-semibold tracking-tight text-cream">
                Kavach
              </span>
              <span className="hidden font-mono text-[0.7rem] text-cream/60 sm:inline">
                scam shield
              </span>
            </Link>
          </div>

          <div className="hidden flex-1 items-center justify-center gap-6 md:flex">
            <ul className="flex items-center gap-1">
              <li>
                <NavLink to="/" end className={navClass}>
                  Home
                </NavLink>
              </li>
              <li>
                <ToolsMenu open={toolsOpen} onToggle={setToolsOpen} onNavigate={() => {}} />
              </li>
              <li>
                <NavLink to="/scam-radar" className={navClass}>
                  Scam Radar
                </NavLink>
              </li>
              <li>
                <NavLink to="/learn" className={navClass}>
                  Learn
                </NavLink>
              </li>
            </ul>
          </div>

          <div className="flex flex-1 items-center justify-end gap-3">
            <div className="hidden sm:block">
              <SimpleModeToggle />
            </div>
            <Link to="/#emergency" className="btn btn-danger !px-4 !py-2 !text-sm">
              Emergency Help
            </Link>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cream/25 text-cream md:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true">
                {mobileOpen ? (
                  <path d="M2 2l14 10M16 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                ) : (
                  <path d="M0 1h18M0 7h18M0 13h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-[#334155] bg-[#1E293B] px-4 pb-5 pt-3 md:hidden">
          <ul className="flex flex-col gap-1">
            <li>
              <NavLink to="/" end className={navClass}>
                Home
              </NavLink>
            </li>
            <li className="mt-2 px-3 pb-1 font-mono text-[0.7rem] text-cream/55">Tools</li>
            {TOOL_LINKS.map((t) => (
              <li key={t.to}>
                <NavLink to={t.to} className={({ isActive }) => `nav-link !pl-6 ${isActive ? 'nav-link-active' : ''}`}>
                  {t.label}
                </NavLink>
              </li>
            ))}
            <li className="mt-2">
              <NavLink to="/scam-radar" className={navClass}>
                Scam Radar
              </NavLink>
            </li>
            <li>
              <NavLink to="/learn" className={navClass}>
                Learn
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={navClass}>
                About
              </NavLink>
            </li>
            <li className="mt-3 border-t border-cream/12 pt-3">
              <SimpleModeToggle />
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
