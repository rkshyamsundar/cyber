import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import { getStats } from '../api'
import HomeScene from '../scene/HomeScene'
import { POSE_KF, pose } from '../scene/sculptureState'
import ScamCheckerTool from '../components/ScamCheckerTool'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const POSE_STOPS = [
  { sel: '[data-pose="checker"]', from: POSE_KF.hero, to: POSE_KF.checker },
  { sel: '[data-pose="modules"]', from: POSE_KF.checker, to: POSE_KF.modules },
  { sel: '[data-pose="how"]', from: POSE_KF.modules, to: POSE_KF.how },
  { sel: '[data-pose="awareness"]', from: POSE_KF.how, to: POSE_KF.awareness },
  { sel: '[data-pose="emergency"]', from: POSE_KF.awareness, to: POSE_KF.emergency },
]

const STAT_LABELS = ['Messages checked', 'Apps scanned', 'Reports submitted']

const MODULES = [
  {
    to: '/scam-checker',
    title: 'Scam Checker',
    desc: 'Paste a suspicious SMS, chat or link and get a plain-language verdict, the matching phrases, and concrete next steps.',
    icon: 'search',
    wrap: 'lg:col-span-2',
    look: 'dark',
  },
  {
    to: '/digital-arrest-trainer',
    title: 'Digital Arrest Trainer',
    desc: 'Walk through a fake police or CBI video call, make the choices, and see where the script tries to trap you.',
    icon: 'chat',
    wrap: '',
    look: 'tint',
  },
  {
    to: '/app-scanner',
    title: 'App Safety Scanner',
    desc: 'See which phone permissions turn a harmless-looking app into an OTP-reading risk.',
    icon: 'phone',
    wrap: '',
    look: 'tint',
  },
  {
    to: '/pause-protect',
    title: 'Pause & Protect',
    desc: 'A calm pause timer and a short checklist for the minutes when the pressure is highest.',
    icon: 'pause',
    wrap: '',
    look: 'tint',
  },
  {
    to: '/report-scam',
    title: 'Report a Scam',
    desc: 'Collect evidence, build a timeline and export a ready-to-share report — plus the official channels.',
    icon: 'doc',
    wrap: '',
    look: 'accent',
  },
  {
    to: '/scam-radar',
    title: 'Scam Radar',
    desc: 'Browse scam categories and pattern notes gathered for this demo — with clear labels for what is illustrative and what is official guidance.',
    icon: 'radar',
    wrap: 'lg:col-span-2',
    look: 'tint',
  },
  {
    to: '/learn',
    title: 'Learn & Practice',
    desc: 'Short guides on phishing, digital arrest and rogue apps, with quick quizzes to check what stuck.',
    icon: 'book',
    wrap: '',
    look: 'tint',
  },
]

const GUIDES = [
  { to: '/learn', cat: 'Phishing', title: 'Why urgency is the first tell' },
  { to: '/learn', cat: 'Digital arrest', title: 'What a real agency will never ask' },
  { to: '/learn', cat: 'Apps', title: 'Permission red flags in plain words' },
]

const PATTERNS = [
  'Fake arrest video calls demanding "verification deposits"',
  'Bank KYC SMS carrying raw IP-address links',
  'Flashlight and wallpaper apps requesting SMS access',
]

function ModuleIcon({ name }) {
  const common = {
    width: 28,
    height: 28,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (name) {
    case 'search':
      return (
        <svg {...common}>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5L21 21" />
          <path d="M8 10.5l2 2 4-4.5" />
        </svg>
      )
    case 'chat':
      return (
        <svg {...common}>
          <path d="M4 5h16v11H9l-5 4V5z" />
          <path d="M12 8v3.5" />
          <path d="M12 13.6v.1" />
        </svg>
      )
    case 'phone':
      return (
        <svg {...common}>
          <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
          <path d="M10 6.5h4" />
          <path d="M9.5 13.5l1.8 1.8 3.4-3.6" />
        </svg>
      )
    case 'pause':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M10 9v6M14 9v6" />
        </svg>
      )
    case 'doc':
      return (
        <svg {...common}>
          <path d="M6 2.5h8.5L19 7v14.5H6V2.5z" />
          <path d="M14 2.5V7h5" />
          <path d="M9 12h6M9 15.5h4" />
        </svg>
      )
    case 'radar':
      return (
        <svg {...common}>
          <path d="M12 12l6.4-3.7" />
          <path d="M5.6 15.7A7.5 7.5 0 0112 4.5" />
          <path d="M3.5 18A10 10 0 0112 2" />
          <circle cx="12" cy="12" r="1.4" />
        </svg>
      )
    case 'book':
      return (
        <svg {...common}>
          <path d="M12 6.5C10.5 5 8.5 4.3 4 4.5v14c4.5-.2 6.5.5 8 2 1.5-1.5 3.5-2.2 8-2v-14c-4.5-.2-6.5.5-8 2z" />
          <path d="M12 6.5v14" />
        </svg>
      )
    default:
      return null
  }
}

const STEPS = [
  {
    title: 'Submit suspicious content',
    body: 'Paste a message, SMS or link into the Scam Checker. Nothing is saved.',
  },
  {
    title: 'Review the risk indicators',
    body: 'Get a verdict, the exact phrases that matched, and a plain-language explanation.',
  },
  {
    title: 'Follow the recommended safety steps',
    body: 'Clear actions: don’t pay, don’t click, preserve evidence, report through official channels.',
  },
]

const EMERGENCY_STEPS = [
  {
    title: 'Stop communicating',
    body: 'Block the number or account. Do not argue, explain, or confirm anything — including that you received their message.',
  },
  {
    title: 'Do not transfer money',
    body: 'No real police, bank or court demands payment over a call or video chat. Hang up before you move any money.',
  },
  {
    title: 'Preserve the evidence',
    body: 'Keep screenshots, call logs, chat history, URLs and transaction IDs. Do not delete anything yet.',
  },
  {
    title: 'Contact official channels',
    body: 'Call your bank’s fraud helpline first to freeze transactions, then use 1930 or cybercrime.gov.in.',
  },
]

export default function Home() {
  const { simpleMode } = useSimpleMode()
  const rootRef = useRef(null)
  const countersRef = useRef(null)
  const [stats, setStats] = useState(null)
  const [display, setDisplay] = useState(['-', '-', '-'])

  useEffect(() => {
    let alive = true
    getStats().then((s) => {
      if (alive) setStats(s)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!stats) {
      setDisplay(['-', '-', '-'])
      return
    }
    const final = [stats.messages_checked, stats.apps_scanned, stats.reports_submitted]
    const el = countersRef.current
    if (simpleMode || !el) {
      setDisplay(final.map(String))
      return
    }
    let raf = 0
    let cancelled = false
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const tick = (now) => {
          if (cancelled) return
          const t = Math.min(1, (now - start) / 1100)
          const eased = 1 - Math.pow(1 - t, 3)
          setDisplay(final.map((v) => String(Math.round(v * eased))))
          if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [stats, simpleMode])

  useGSAP(
    () => {
      if (simpleMode) return

      gsap.set(pose, POSE_KF.hero)

      POSE_STOPS.forEach((stop) => {
        gsap.fromTo(
          pose,
          { ...stop.from },
          {
            ...stop.to,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: stop.sel,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
            },
          },
        )
      })

      gsap.from('.hero-in', {
        opacity: 0,
        y: 26,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power2.out',
        delay: 0.1,
      })

      gsap.set('.reveal', { opacity: 0, y: 20 })
      ScrollTrigger.batch('.reveal', {
        start: 'top 88%',
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            stagger: 0.1,
            duration: 0.65,
            ease: 'power2.out',
            overwrite: true,
          }),
        onLeaveBack: (batch) => gsap.set(batch, { opacity: 0, y: 20 }),
      })
    },
    { scope: rootRef, dependencies: [simpleMode] },
  )

  return (
    <main ref={rootRef}>
      {!simpleMode && (
        <div className="pointer-events-none fixed inset-0 z-0">
          <HomeScene />
        </div>
      )}

      <div className="relative z-10">
        {/* A. HERO */}
        <section data-pose="hero" className="flex min-h-[86vh] items-center">
          <div className="wrap grid w-full gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="h-display hero-in">Trust Nothing. Verify Everything.</h1>
              <p className="lede mt-6 text-cream/80 hero-in">
                Detect suspicious messages, identify scam patterns, and learn how to protect
                yourself and your family from digital fraud.
              </p>
              <div className="mt-9 flex flex-wrap gap-4 hero-in">
                <Link to="/scam-checker" className="btn btn-solid">
                  Check a Scam
                </Link>
                <a href="#modules" className="btn btn-outline">
                  Explore Safety Tools
                </a>
              </div>
              <p className="meta mt-8 hero-in">Nothing you check is stored.</p>
            </div>
            <div className="hidden lg:col-span-5 lg:block" aria-hidden="true" />
          </div>
        </section>

        {/* B + C. CREAM BLOCK: checker intro + seven modules */}
        <div className="bg-cream text-forest">
          <section
            id="checker"
            data-pose="checker"
            className="section border-t border-forest/10"
            aria-labelledby="checker-title"
          >
            <div className="wrap">
              <div className="max-w-2xl">
                <p className="meta text-forest/55">The primary tool</p>
                <h2 id="checker-title" className="h-section mt-3">
                  Check a message before you trust it
                </h2>
                <p className="lede mt-4 text-forest/75">
                  Paste suspicious text, a message or a link below. This is the same Scam
                  Checker that lives on its own page — examples are clearly marked as samples.
                </p>
              </div>
              <div className="mt-8">
                <ScamCheckerTool />
              </div>
              <p className="mt-5 text-forest/75">
                <Link
                  to="/scam-checker"
                  className="font-semibold underline underline-offset-4 hover:text-forest"
                >
                  Open the full Scam Checker page
                </Link>
              </p>
            </div>
          </section>

          <section
            id="modules"
            data-pose="modules"
            className="section border-t border-forest/12"
            aria-labelledby="modules-title"
          >
            <div className="wrap">
              <div className="max-w-2xl">
                <p className="meta text-forest/55">Seven safety modules</p>
                <h2 id="modules-title" className="h-section mt-3">
                  Everything you need to verify
                </h2>
              </div>

              <div className="mt-10 grid gap-5 lg:grid-cols-3">
                {MODULES.map((m) => (
                  <Link
                    key={m.to}
                    to={m.to}
                    className={`reveal group block p-7 ${m.wrap} ${
                      m.look === 'dark'
                        ? 'rounded-[24px] border border-cream/15 bg-forest-deep p-8 text-cream transition-[transform,border-color] duration-500 hover:-translate-y-1 hover:border-cream/45'
                        : m.look === 'accent'
                          ? 'card-tint border-l-[6px] border-l-burgundy'
                          : 'card-tint'
                    }`}
                  >
                    <span
                      className={
                        m.look === 'dark' ? 'text-cream/85' : m.look === 'accent' ? 'text-burgundy' : 'text-forest/70'
                      }
                    >
                      <ModuleIcon name={m.icon} />
                    </span>
                    <h3
                      className={`mt-4 font-display text-2xl font-semibold ${
                        m.look === 'dark' ? 'text-cream' : 'text-forest'
                      }`}
                    >
                      {m.title}
                    </h3>
                    <p
                      className={`mt-2 leading-relaxed ${
                        m.look === 'dark' ? 'text-cream/75' : 'text-forest/75'
                      }`}
                    >
                      {m.desc}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* D. HOW KAVACH WORKS (dark, sculpture backdrop) */}
        <section
          id="how"
          data-pose="how"
          className="section"
          aria-labelledby="how-title"
        >
          <div className="wrap grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4 lg:col-start-1" aria-hidden="true" />
            <div className="lg:col-span-7 lg:col-start-6">
              <p className="meta">How Kavach works</p>
              <h2 id="how-title" className="h-section mt-3">
                Three steps, no guesswork
              </h2>
              <ol className="mt-8 space-y-7">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="reveal flex gap-5 border-l-2 border-cream/25 pl-5">
                    <span className="font-display text-3xl font-semibold text-amber" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold text-cream">{s.title}</h3>
                      <p className="mt-1 text-cream/75">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="lede mt-8 text-cream/65">
                No system catches every scam. Kavach shows risk indicators — when something
                feels wrong, verify through official channels.
              </p>
            </div>
          </div>
        </section>

        {/* E. AWARENESS & SCAM INTELLIGENCE (cream) */}
        <section
          id="awareness"
          data-pose="awareness"
          className="section bg-cream text-forest"
          aria-labelledby="awareness-title"
        >
          <div className="wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="meta text-forest/55">Awareness</p>
              <h2 id="awareness-title" className="h-section mt-3">
                Spot the pattern before it works
              </h2>
              <blockquote className="mt-8">
                <p className="font-display text-[1.7rem] leading-snug font-medium italic text-burgundy">
                  “All three use the same tricks: urgency, fake authority, and isolation.”
                </p>
              </blockquote>

              <div ref={countersRef} className="mt-10">
                <p className="meta text-forest/55">From this demo server</p>
                <dl className="mt-3 grid grid-cols-3 gap-4">
                  {STAT_LABELS.map((label, i) => (
                    <div key={label}>
                      <dd className="font-display text-4xl font-semibold text-forest">
                        {display[i]}
                      </dd>
                      <dt className="mt-1 text-sm text-forest/70">{label}</dt>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-sm text-forest/60">
                  Counts from this running demo server since it started — not population
                  statistics.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <p className="meta text-forest/55">Guides</p>
              <ul className="mt-3 border-t border-forest/15">
                {GUIDES.map((g) => (
                  <li key={g.title} className="reveal border-b border-forest/15">
                    <Link
                      to={g.to}
                      className="flex items-baseline justify-between gap-4 py-4 transition-colors hover:text-burgundy"
                    >
                      <span className="text-lg font-semibold">{g.title}</span>
                      <span className="font-mono text-[0.72rem] text-forest/55">{g.cat}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              <p className="meta mt-9 text-forest/55">Current scam patterns · demo data</p>
              <ul className="mt-3 space-y-3">
                {PATTERNS.map((p) => (
                  <li key={p} className="reveal flex gap-3 text-forest/80">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-forest/60">
                Illustrative examples for demonstration — not a live threat feed.
              </p>

              <p className="mt-8 text-forest/75">
                <Link to="/learn" className="font-semibold underline underline-offset-4 hover:text-burgundy">
                  Read the guides in Learn &amp; Practice
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* F. EMERGENCY SAFETY */}
        <section
          id="emergency"
          data-pose="emergency"
          className="section bg-burgundy text-cream"
          aria-labelledby="emergency-title"
        >
          <div className="wrap">
            <div className="max-w-2xl">
              <p className="meta !text-cream/70">Emergency help</p>
              <h2 id="emergency-title" className="h-section mt-3">
                If a scam is happening right now
              </h2>
              <p className="lede mt-4 text-cream/85">
                You are not in trouble. Do these four things, in this order.
              </p>
            </div>

            <ol className="mt-10 grid gap-5 sm:grid-cols-2">
              {EMERGENCY_STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className="reveal rounded-2xl border border-cream/25 bg-cream/8 p-6"
                >
                  <span className="font-mono text-sm text-cream/70">Step {i + 1}</span>
                  <h3 className="mt-1.5 font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-cream/85">{s.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="tel:1930" className="btn btn-solid !px-7 !py-4 !text-lg">
                Call 1930
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline !px-7 !py-4 !text-lg"
              >
                cybercrime.gov.in
              </a>
            </div>
            <p className="mt-6 max-w-xl text-cream/75">
              Kavach prepares you to act — it does not submit official complaints. Reporting
              happens through 1930, the cybercrime portal, and your bank.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
