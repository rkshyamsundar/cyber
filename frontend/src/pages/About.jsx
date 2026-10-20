import useReveal from '../hooks/useReveal'
import AboutHero from './about/AboutHero'
import AboutProblem from './about/AboutProblem'
import AboutHelp from './about/AboutHelp'
import AboutTrust from './about/AboutTrust'
import AboutClosing from './about/AboutClosing'
import './about/about.css'

/**
 * About — the editorial explainer for IsItAScam?.
 *
 * Five movements: the mission, the problem and the principle, the tools,
 * the transparency, the close.
 *
 * Scope: this page only. It reads the shared tokens so it belongs to the
 * same product, but it does not change any shared component, token or route.
 */
export default function About() {
  const scope = useReveal()

  return (
    <div ref={scope} className="about-page">
      <AboutHero />
      <AboutProblem />
      <AboutHelp />
      <AboutTrust />
      <AboutClosing />
    </div>
  )
}
