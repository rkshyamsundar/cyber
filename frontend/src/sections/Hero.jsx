import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import { whenIntroDone } from '../lib/intro'
import Icon from '../components/ui/Icon'

/**
 * 01 · HERO — a scroll-scrubbed opening sequence in four beats.
 *
 *  1. A quiet, normal moment — a payment goes through.
 *  2. Something is off — a message that looks like your bank.
 *  3. The breach — card details and OTPs drain away, the stage goes cold.
 *  4. The turn — a scanner sweeps in and the project names itself.
 *
 * The art is hand-built vector + CSS: no stock footage, no generated
 * imagery, nothing to download. Only transform and opacity move.
 * Without JS, in Simple Mode, or under reduced motion, the four beats
 * stack as a plain editorial sequence.
 */

const BEATS = [
  {
    id: 'quiet',
    label: '01 · A normal evening',
    title: 'Nothing feels wrong.',
    body: 'A payment goes through at 6:42 pm. You put the phone down and get on with your evening.',
  },
  {
    id: 'off',
    label: '02 · Something is off',
    title: 'Then a message that looks like your bank.',
    body: 'It has a link. It has a deadline. It has your name — and it does not look quite right.',
  },
  {
    id: 'breach',
    label: '03 · The breach',
    title: 'Everything you typed leaves with it.',
    body: 'Card number. One-time password. The last of your trust, gone in a single tap.',
  },
  {
    id: 'turn',
    label: '04 · The turn',
    title: 'Know before you install.',
    body: 'IsItAScam? checks the message and the link before they reach you. Prefer chat? Forward any suspicious SMS or WhatsApp text to our Telegram bot and get a score in seconds.',
  },
]

export default function Hero() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)
      const beats = q('.beat')
      const screens = q('.scr')
      const chips = q('.chip')
      const stage = q('.cinematic__stage')[0]

      // The first beat is already on screen: the curtain has just lifted.
      gsap.set([beats[0], screens[0]], { autoAlpha: 1 })
      gsap.set(chips, { autoAlpha: 0 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scope.current,
          start: 'top top',
          end: '+=340%',
          pin: stage,
          scrub: 0.9,
          anticipatePin: 1,
        },
      })

      beats.forEach((beat, i) => {
        if (i > 0) {
          tl.fromTo(
            beat,
            { autoAlpha: 0, y: 34 },
            { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out', immediateRender: false },
            i - 0.04,
          )
          tl.fromTo(
            screens[i],
            { autoAlpha: 0, scale: 0.98 },
            { autoAlpha: 1, scale: 1, duration: 0.14, ease: 'power2.out', immediateRender: false },
            i - 0.04,
          )
        }
        if (i < beats.length - 1) {
          tl.to(
            beat,
            { autoAlpha: 0, y: -28, duration: 0.14, ease: 'power1.in', immediateRender: false },
            i + 0.84,
          )
          tl.to(screens[i], { autoAlpha: 0, duration: 0.14, ease: 'power1.in', immediateRender: false }, i + 0.84)
        }
      })

      // The breach: data leaves the device, one chip at a time.
      tl.fromTo(chips, { autoAlpha: 0, y: 0 }, { autoAlpha: 1, duration: 0.06, immediateRender: false }, 2.0)
      tl.to(
        chips,
        { y: 230, autoAlpha: 0, stagger: 0.08, duration: 0.34, ease: 'power2.in', immediateRender: false },
        2.08,
      )
      tl.fromTo(q('.veil'), { opacity: 0 }, { opacity: 0.55, duration: 0.2, immediateRender: false }, 2.05)
      tl.to(q('.veil'), { opacity: 0, duration: 0.16, immediateRender: false }, 2.82)

      // The turn: a scan sweeps the device and finds the answer.
      tl.fromTo(
        q('.scanline'),
        { opacity: 0, yPercent: -30 },
        { opacity: 1, yPercent: 320, duration: 0.34, ease: 'none', immediateRender: false },
        2.9,
      )

      // The last line drifts up inside the closing beat.
      tl.fromTo(
        beats[3].querySelectorAll('.beat__title, .beat__body, .beat__cta'),
        { y: 18 },
        { y: 0, duration: 0.16, stagger: 0.05, ease: 'power2.out', immediateRender: false },
        3.0,
      )

      // Camera drift — the device settles back as the story resolves.
      tl.fromTo(
        q('.phone'),
        { y: 0, rotate: 0 },
        { y: 18, rotate: -1.4, duration: 0.5, ease: 'none', immediateRender: false },
        0,
      )
      tl.to(q('.phone'), { y: 0, rotate: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, 2.9)

      // The scroll cue only makes sense before the sequence starts.
      tl.to(q('.cinematic__cue'), { autoAlpha: 0, duration: 0.06, immediateRender: false }, 0.04)

      // The brand line holds the first scene, then leaves with it.
      tl.to(
        q('.hero__tagline'),
        { autoAlpha: 0, y: -18, duration: 0.12, ease: 'power1.in', immediateRender: false },
        0.86,
      )

      return undefined
    },
    { scope, dependencies: [simpleMode], revertOnUpdate: true },
  )

  // The stage fades in once the intro curtain is out of the way.
  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)
      const stage = [q('.cinematic__copy')[0], q('.cinematic__device')[0]].filter(Boolean)
      if (!stage.length) return undefined
      gsap.set(stage, { autoAlpha: 0 })
      const tl = gsap.timeline({ paused: true })
      tl.to(stage, { autoAlpha: 1, duration: 0.9, ease: 'power2.out', stagger: 0.12 })

      // The brand line arrives just after the headline: the quiet words first,
      // then the lit one lands with a pulse and draws its own rule.
      const words = q('.hero__word')
      const accent = q('.hero__word--accent')[0]
      if (words.length && accent) {
        const quiet = words.filter((word) => word !== accent)
        gsap.set(words, { autoAlpha: 0, y: 14 })
        gsap.set(accent, { '--underline': 0 })
        tl.to(quiet, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.08 }, 0.5)
        const accentAt = 0.5 + quiet.length * 0.08 + 0.08
        tl.to(accent, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, accentAt)
        tl.to(accent, { '--glow-k': 2.6, duration: 0.16, ease: 'power2.out' }, accentAt + 0.4)
        tl.to(accent, { '--glow-k': 1, duration: 0.8, ease: 'power2.inOut' }, accentAt + 0.56)
        tl.to(accent, { '--underline': 1, duration: 0.6, ease: 'power2.inOut' }, accentAt + 0.62)
      }

      const unsubscribe = whenIntroDone(() => tl.play(0))
      return () => unsubscribe()
    },
    { scope, dependencies: [simpleMode], revertOnUpdate: true },
  )

  // The device sits in a pool of light that follows the scroll.
  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)
      const glow = q('.hero__glow')[0]
      if (!glow) return undefined
      gsap.fromTo(
        glow,
        { opacity: 0.18, scale: 0.94 },
        {
          opacity: 0.85,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: scope.current,
            start: 'top top',
            end: '+=100%',
            scrub: 0.9,
          },
        },
      )
      return undefined
    },
    { scope, dependencies: [simpleMode], revertOnUpdate: true },
  )

  return (
    <section id="hero" ref={scope} data-section data-label="Start" className="cinematic">
      <h1 className="sr-only">
        IsItAScam? — know before you install. Check suspicious messages, links and apps before they
        cost you money.
      </h1>

      <div className="wrap cinematic__stage">
        <div className="cinematic__copy">
          <p className="hero__tagline">
            <span className="hero__tagline-mark" aria-hidden="true" />
            <span className="hero__tagline-words">
              <span className="hero__word">Trust</span>{' '}
              <span className="hero__word">nothing.</span>{' '}
              <span className="hero__word hero__word--accent">Verify</span>{' '}
              <span className="hero__word">everything.</span>
            </span>
          </p>
          {BEATS.map((beat) => (
            <div className="beat" key={beat.id} data-beat={beat.id}>
              <p className="beat__eyebrow">{beat.label}</p>
              <h2 className="beat__title">{beat.title}</h2>
              <p className="beat__body">{beat.body}</p>
              {beat.id === 'turn' ? (
                <div className="beat__cta">
                  <Link to="/scam-checker" className="btn btn-primary btn-lg">
                    Open Scam Checker
                    <Icon name="arrowRight" size={17} />
                  </Link>
                  <a
                    href={import.meta.env.VITE_TELEGRAM_BOT_URL || 'https://t.me/Is_it_scam_bot'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-lg"
                  >
                    Use our Telegram bot
                    <Icon name="send" size={17} />
                  </a>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        <div className="cinematic__device">
          <div className="hero__glow" aria-hidden="true" />
          <div className="phone">
            <div className="phone__notch" />
            <div className="phone__screen">
              <div className="scr scr--quiet">
                <p className="scr__label">Payments</p>
                <div className="scr__card">
                  <p className="scr__title">Payment successful</p>
                  <p className="scr__amount">₹1,499.00</p>
                  <div className="scr__row">
                    <span>UPI · 6:42 pm</span>
                    <span className="scr__tag scr__tag--safe">Trusted</span>
                  </div>
                </div>
                <div className="scr__card">
                  <p className="scr__label">Card ···· 4412</p>
                </div>
              </div>

              <div className="scr scr--off">
                <p className="scr__label">Messages · 1 new</p>
                <div className="scr__card">
                  <p className="scr__title">HDFC Bank</p>
                  <p className="scr__line">
                    Your account will be blocked. Update KYC now:{' '}
                    <span className="scr__mono">http://198.51.100.24/hdfc/kyc</span>
                  </p>
                  <div className="scr__row">
                    <span>now</span>
                    <span className="scr__tag scr__tag--warn">Urgent</span>
                  </div>
                </div>
                <div className="scr__card">
                  <p className="scr__line">Complete within 2 hours or the account is closed.</p>
                </div>
              </div>

              <div className="scr scr--breach">
                <p className="scr__label">Connecting</p>
                <div className="scr__card">
                  <p className="scr__title">Sending</p>
                  <p className="scr__mono">4111 1111 1111 1111</p>
                  <p className="scr__mono">12/29 · 041</p>
                  <p className="scr__mono">OTP 419207</p>
                </div>
                <div className="scr__card">
                  <p className="scr__title">Session authorised</p>
                </div>
              </div>

              <div className="scr scr--turn">
                <p className="scr__label">Telegram bot</p>
                <div className="scr__card scr__card--chat">
                  <div className="chat__bubble chat__bubble--user">
                    <p className="chat__text">Your SBI account will be blocked today. Update KYC: sbi-kyc-update.xyz</p>
                  </div>
                  <div className="chat__bubble chat__bubble--bot">
                    <p className="chat__text chat__verdict">Scam, risk 95/100</p>
                    <ul className="chat__reasons">
                      <li>Impersonates bank authority</li>
                      <li>Urgency + suspicious link</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="drain" aria-hidden="true">
                <span className="chip">card number</span>
                <span className="chip">cvv</span>
                <span className="chip chip--hot">otp 419207</span>
                <span className="chip">contacts</span>
                <span className="chip chip--hot">sms inbox</span>
              </div>

              <div className="scanline" aria-hidden="true" />
            </div>
            <div className="veil" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="cinematic__cue" aria-hidden="true">
        <span className="meta">Scroll</span>
        <span className="block h-10 w-px" style={{ background: 'var(--ink-faint)' }} />
      </div>
    </section>
  )
}
