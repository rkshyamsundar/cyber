import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'

/**
 * 03 · THE PATH — a pinned, horizontal walk through a scam, start to finish.
 *
 * Five panels travel sideways as the reader scrolls. Without JS (or in
 * Simple Mode) the same panels become a native horizontal scroller with
 * scroll-snap, so the content is never trapped behind a scroll trick.
 */

const PANELS = [
  {
    step: '01',
    title: 'The lure',
    body: 'A message arrives in the thread where the bank usually writes — a "KYC update", a "delivery failed", a "free gift" waiting to be claimed.',
    tell: 'tell · the sender looks right, the link does not',
  },
  {
    step: '02',
    title: 'The tap',
    body: 'The link opens a page copied pixel for pixel from the real site, served from a raw IP address. Nothing about it feels unusual, which is the point.',
    tell: 'tell · a bank never links to a bare number like 198.51.100.24',
  },
  {
    step: '03',
    title: 'The ask',
    body: 'The page asks for a card number to "verify" it. Or it asks for an APK — a side-loaded app, outside every store, installed from that same link.',
    tell: 'tell · "install to continue" is the most expensive sentence in this story',
  },
  {
    step: '04',
    title: 'The wait',
    body: 'Nothing happens. No icon, no notifications, no battery drain you would notice. The app simply sits there, listening for your next message.',
    tell: 'tell · a rogue app is patient — it only wakes up when it matters',
  },
  {
    step: '05',
    title: 'The drain',
    body: 'The details leave in seconds. OTPs arrive in the same phone and are read by an accessibility service. The money moves long before you notice.',
    tell: 'tell · freeze the card first — the bank can only stop what has not been sent',
  },
]

export default function ScamPath() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)
      const track = q('.path__track')[0]
      const stage = q('.path__stage')[0]
      if (!track) return undefined

      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
      const panels = q('.path__panel')

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scope.current,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.6}`,
          pin: stage,
          scrub: 0.9,
          anticipatePin: 1,
        },
      })

      // Each panel brightens as it crosses the middle of the screen.
      tl.to(track, {
        x: () => -distance(),
        ease: 'none',
        duration: 1,
        onUpdate: () => {
          const vw = window.innerWidth
          panels.forEach((panel) => {
            const box = panel.getBoundingClientRect()
            const offset = Math.abs(box.left + box.width / 2 - vw / 2) / (vw / 2)
            panel.style.opacity = String(Math.max(0.3, 1 - offset * 0.8))
          })
        },
      })

      return undefined
    },
    { scope, dependencies: [simpleMode], revertOnUpdate: true },
  )

  return (
    <section id="path" ref={scope} data-section data-label="The path" className="path">
      <div className="wrap path__stage">
        <div className="path__intro">
          <p className="meta">Anatomy of a scam</p>
          <h2 className="h-section">Five steps from a message to a drained account.</h2>
        </div>

        <div className="path__track">
          {PANELS.map((panel) => (
            <article className="path__panel" key={panel.step}>
              <p className="path__step">{panel.step}</p>
              <h3 className="path__title">{panel.title}</h3>
              <p className="path__body">{panel.body}</p>
              <p className="path__tell">{panel.tell}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
