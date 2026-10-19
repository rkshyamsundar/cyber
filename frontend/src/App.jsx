import { useEffect } from 'react'
import { Outlet, Routes, Route, Link, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import EmergencyButton from './components/EmergencyButton'
import Home from './pages/Home'
import ScamChecker from './pages/ScamChecker'
import Trainer from './pages/Trainer'
import AppScanner from './pages/AppScanner'
import PauseProtect from './pages/PauseProtect'
import ReportScam from './pages/ReportScam'
import ScamRadar from './pages/ScamRadar'
import Learn from './pages/Learn'
import About from './pages/About'

function Layout() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, location.hash])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <EmergencyButton />
      <div className="grain" aria-hidden="true" />
    </div>
  )
}

function NotFound() {
  return (
    <main className="wrap section">
      <h1 className="h-section">That page does not exist</h1>
      <p className="lede mt-4 text-cream/75">
        The link may be old. Head back to the homepage or open the Scam Checker.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn btn-solid">Go home</Link>
        <Link to="/scam-checker" className="btn btn-outline">Open Scam Checker</Link>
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
        <Route path="/scam-radar" element={<ScamRadar />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
