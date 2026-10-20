import Hero from '../sections/Hero'
import Marquee from '../sections/Marquee'
import HowItWorks from '../sections/HowItWorks'
import ToolsRail from '../sections/ToolsRail'
import Impact from '../sections/Impact'
import Emergency from '../sections/Emergency'
import Finale from '../sections/Finale'

/**
 * Home — a scroll-driven sequence of art-directed sections.
 * Each section owns its own GSAP setup and clean-up.
 */
export default function Home() {
  return (
    <main>
      <Hero />
      <Marquee />
      <HowItWorks />
      <ToolsRail />
      <Impact />
      <Emergency />
      <Finale />
    </main>
  )
}
