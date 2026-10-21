import { useEffect } from 'react'
import { Outlet, Routes, Route, Link, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import EmergencyButton from './components/EmergencyButton'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import ScrollProgress from './components/ScrollProgress'
import RouteErrorBoundary from './components/RouteErrorBoundary'
import AmbientField from './ambient/AmbientField'
import { DESIGN_PROPS } from './config/design'
import { useSimpleMode } from './context/SimpleModeContext'
import { initSmoothScroll, destroySmoothScroll, resetScroll, scrollToTarget } from './lib/scroll'
import Home from './pages/Home'
import ScamChecker from './pages/ScamChecker'
import Trainer from './pages/Trainer'
import AppScanner from './pages/AppScanner'
import PauseProtect from './pages/PauseProtect'
import ReportScam from './pages/ReportScam'
import ScamRadar from './pages/ScamRadar'
import Learn from './pages/Learn'
import About from './pages/About'
import Step3Guide from './pages/Step3Guide'

function Layout() {
  const location = useLocation()
  const { simpleMode } = useSimpleMode()

  // Smooth scroll (Lenis) — off in Simple Mode / reduced motion.
  useEffect(() => {
    if (simpleMode) {
      destroySmoothScroll()
      return undefined
    }
    initSmoothScroll()
    const refresh = () => ScrollTrigger.refresh()
    if (document.fonts?.ready) document.fonts.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [simpleMode])

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash)
      if (el) {
        scrollToTarget(el)
        requestAnimationFrame(() => ScrollTrigger.refresh())
        return
      }
    }
    resetScroll()
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [location.pathname, location.hash])

  return (
    <div className="flex min-h-screen flex-col">
      <AmbientField />
      <Preloader />
      <Cursor />
      <ScrollProgress />
      <a
        href="#main"
        className="sr-only z-[70] rounded-lg bg-[var(--ink)] px-4 py-2 font-bold text-[var(--bg)] focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar />
      <div id="main" className="flex-1" {...DESIGN_PROPS}>
        <RouteErrorBoundary key={location.pathname}>
          <Outlet />
        </RouteErrorBoundary>
      </div>
      <div {...DESIGN_PROPS}>
        <Footer />
      </div>
      <EmergencyButton />
      <div className="grain" aria-hidden="true" />
    </div>
  )
}

function NotFound() {
  return (
    <main className="wrap section">
      <p className="meta">404</p>
      <h1 className="h-section mt-3">That page does not exist</h1>
      <p className="lede mt-4">
        The link may be old. Head back to the homepage or open the Scam Checker.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-primary">
          Go home
        </Link>
        <Link to="/scam-checker" className="btn btn-outline">
          Open Scam Checker
        </Link>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/scam-checker" element={<ScamChecker />} />
        <Route path="/digital-arrest-trainer" element={<Trainer />} />
        <Route path="/app-scanner" element={<AppScanner />} />
        <Route path="/pause-protect" element={<PauseProtect />} />
        <Route path="/report-scam" element={<ReportScam />} />
        <Route path="/report-help" element={<ReportScam />} />
        <Route path="/step3" element={<Step3Guide />} />
        <Route path="/scam-radar" element={<ScamRadar />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
