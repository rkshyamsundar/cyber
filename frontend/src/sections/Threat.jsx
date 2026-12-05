import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'

/**
 * 02 · THE THREAT — four full-screen moments, one idea each.
 *
 * The section pins and scrubs: each moment holds the screen for a beat,
 * then hands over to the next. The evidence lines under each moment are
 * the literal patterns the Scam Checker and the App Scanner look for.
 */

const MOMENTS = [
  {
    id: 'urgency',
    num: '01',
    title: 'Your bank needs you. Right now.',
    body: 'A KYC message with a raw IP-address link, a two-hour deadline, and your name in the first line. Urgency is not information — it is the product.',
    evidence: [
      { t: 'matched', v: 'urgency phrase · shortened link · raw IP url · bank name without a valid sender id' },
      { t: 'why it works', v: 'urgency is used in place of verification' },
    ],
  },
  {
    id: 'call',
    num: '02',
    title: 'The badge on the screen looks official.',
    body: 'Digital-arrest scripts: a fake police or CBI video call, a case number, and a demand for a "verification deposit".',
    evidence: [
      { t: 'rule', v: 'no real agency asks for money or an OTP on a call', hard: true },
      { t: 'tell', v: 'a case number, a video call, and a "verification deposit"' },
    ],
  },
  {
    id: 'app',
    num: '03',
    title: 'A flashlight app that reads your messages.',
    body: 'Runtime permissions are the whole story. READ_SMS and BIND_ACCESSIBILITY_SERVICE turn a utility into an OTP reader.',
    evidence: [
      { t: 'permissions', v: 'READ_SMS · BIND_ACCESSIBILITY_SERVICE · REQUEST_INSTALL_PACKAGES', hard: true },
      { t: 'tell', v: 'declared in the manifest, requested at runtime' },
    ],
  },
  {
    id: 'loss',
    num: '04',
    title: 'The money moves long before you notice.',
    body: 'Card number, OTP and contacts leave in seconds. A bank can freeze what has not been sent yet — that window is minutes wide, not hours.',
    evidence: [
      { t: 'window', v: 'minutes wide, not hours — freeze the card first', hard: true },
      { t: 'then', v: 'preserve screenshots, urls and transaction ids · report on cybercrime.gov.in' },
    ],
  },
]

export default function Threat() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)
      const moments = q('.moment')
      const ticks = q('.threat__tick')
      const stage = q('.threat__stage')[0]

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scope.current,
          start: 'top top',
          end: '+=320%',
          pin: stage,
          scrub: 0.9,
          anticipatePin: 1,
        },
      })

      // The first moment is already on screen when the pin begins.
      gsap.set(moments[0], { autoAlpha: 1 })

      moments.forEach((moment, i) => {
        // The first moment is already on screen when the pin begins.
        if (i > 0) {
          tl.fromTo(
            moment,
            { autoAlpha: 0, y: 48 },
            { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out', immediateRender: false },
            i,
          )
        }
        // The last moment holds the screen until the pin releases.
        if (i < moments.length - 1) {
          tl.to(
            moment,
            { autoAlpha: 0, y: -40, duration: 0.12, ease: 'power1.in', immediateRender: false },
            i + 0.88,
          )
        }
        tl.fromTo(
          ticks[i],
          { autoAlpha: 0.2 },
          { autoAlpha: 1, duration: 0.1, immediateRender: false },
          i,
        )
        if (i < ticks.length - 1) {
          tl.to(ticks[i], { autoAlpha: 0.2, duration: 0.1, immediateRender: false }, i + 0.9)
        }
      })

      return undefined
    },
    { scope, dependencies: [simpleMode], revertOnUpdate: true },
  )

  return (
    <section id="threat" ref={scope} data-section data-label="Threat" className="threat">
      <div className="wrap threat__stage">
        {MOMENTS.map((moment) => (
          <article className="moment" key={moment.id}>
            <p className="moment__num">{moment.num} — the threat</p>
            <h2 className="moment__title">{moment.title}</h2>
            <p className="moment__body">{moment.body}</p>
            <dl className="moment__evidence">
              {moment.evidence.map((row) => (
                <div className="moment__row" key={row.t} data-hard={row.hard ? 'true' : undefined}>
                  <dt>{row.t}</dt>
                  <dd>{row.v}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      <div className="threat__rail" aria-hidden="true">
        {MOMENTS.map((moment) => (
          <span className="threat__tick" key={moment.id} />
        ))}
      </div>
    </section>
  )
}
