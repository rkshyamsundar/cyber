import Hero from '../sections/Hero'
import Threat from '../sections/Threat'
import ScamPath from '../sections/ScamPath'
import Defense from '../sections/Defense'
import Impact from '../sections/Impact'
import Emergency from '../sections/Emergency'
import Finale from '../sections/Finale'
import '../sections/story.css'

/**
 * Home — a scroll-driven sequence of art-directed sections.
 * Each section owns its own GSAP setup and clean-up.
 */
export default function Home() {
  return (
    <main>
      <Hero />
      <Threat />
      <ScamPath />
      <Defense />
      <Impact />
      <Emergency />
      <Finale />
    </main>
  )
}
