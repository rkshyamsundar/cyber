import { useState } from 'react'
import { Link } from 'react-router-dom'

const MAPPINGS = [
  {
    po: 'PO5',
    title: 'Modern Tool Usage',
    text: 'A working web tool that turns scam patterns into a check anyone can run in seconds.',
  },
  {
    po: 'PO6',
    title: 'The Engineer and Society',
    text: 'Awareness-first design: honest limitations, no data collection, and reporting left to official channels.',
  },
  {
    po: 'SDG 16',
    title: 'Peace, Justice and Strong Institutions',
    text: 'Combating fraud and building informed citizens — with 1930 and cybercrime.gov.in kept one tap away.',
  },
]

export default function About() {
  const [what, setWhat] = useState('')
  const [improve, setImprove] = useState('')
  const [copied, setCopied] = useState('')

  async function copyFeedback() {
    if (!what.trim() && !improve.trim()) {
      setCopied('Write something first — one line is enough.')
      return
    }
    const text = [
      'Kavach Scam Shield — feedback',
      `Worked well: ${what.trim() || '(not given)'}`,
      `Could be better: ${improve.trim() || '(not given)'}`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied('Copied to clipboard — paste it into your team’s channel.')
    } catch {
      setCopied('Could not access the clipboard. Select and copy the fields manually.')
    }
  }

  return (
    <main className="wrap section !py-14">
      <p className="meta">About</p>
      <h1 className="h-section mt-3">Kavach Scam Shield</h1>
      <p className="lede mt-4 text-cream/80">
        Trust Nothing. Verify Everything. An awareness platform for the three scams hitting
        citizens hardest right now — phishing messages, digital-arrest calls, and rogue apps.
      </p>

      <div className="mt-9 grid gap-6 lg:grid-cols-2">
        <section className="panel-dark p-7" aria-labelledby="real-title">
          <h2 id="real-title" className="font-display text-2xl font-semibold">What is real in this build</h2>
          <ul className="mt-4 space-y-2.5 text-cream/80">
            <li className="flex gap-3"><span className="text-amber">·</span>The Scam Checker scores real text and links on your machine’s backend — rule-based, offline-capable, with passing tests.</li>
            <li className="flex gap-3"><span className="text-amber">·</span>Counters reflect actual requests handled by this running server.</li>
            <li className="flex gap-3"><span className="text-amber">·</span>Trainer, quiz, scanner analysis and radar content are static, labelled educational material.</li>
          </ul>
        </section>

        <section className="panel-dark p-7" aria-labelledby="limits-title">
          <h2 id="limits-title" className="font-display text-2xl font-semibold">Honest limitations</h2>
          <ul className="mt-4 space-y-2.5 text-cream/80">
            <li className="flex gap-3"><span className="text-burgundy-lift">·</span>Risk indicators, not guarantees — no system catches every scam.</li>
            <li className="flex gap-3"><span className="text-burgundy-lift">·</span>No APK upload, no live threat feed, no accounts or storage.</li>
            <li className="flex gap-3"><span className="text-burgundy-lift">·</span>Kavach never files official complaints — 1930 and cybercrime.gov.in do that.</li>
          </ul>
        </section>
      </div>

      <h2 className="h-section mt-12">Why it exists</h2>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {MAPPINGS.map((m) => (
          <div key={m.po} className="card-tint p-6">
            <p className="font-mono text-sm text-forest/60">{m.po}</p>
            <h3 className="mt-1 font-display text-xl font-semibold">{m.title}</h3>
            <p className="mt-2 text-forest/75">{m.text}</p>
          </div>
        ))}
      </div>

      <section id="feedback" className="mt-14 scroll-mt-24" aria-labelledby="feedback-title">
        <h2 id="feedback-title" className="h-section">Contact &amp; feedback</h2>
        <p className="lede mt-3 text-cream/75">
          This is a hackathon demonstration build with no feedback backend. Write your note here,
          copy it, and paste it into your team’s channel — or read it out in the demo.
        </p>
        <div className="mt-5 grid max-w-3xl gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fb-good" className="block text-sm font-semibold">
              What worked
            </label>
            <textarea
              id="fb-good"
              rows={3}
              value={what}
              onChange={(e) => setWhat(e.target.value)}
              placeholder="The checker caught the digital arrest sample…"
              className="field mt-1.5"
            />
          </div>
          <div>
            <label htmlFor="fb-better" className="block text-sm font-semibold">
              What could be better
            </label>
            <textarea
              id="fb-better"
              rows={3}
              value={improve}
              onChange={(e) => setImprove(e.target.value)}
              placeholder="The mobile menu closes too fast…"
              className="field mt-1.5"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button type="button" onClick={copyFeedback} className="btn btn-solid">
            Copy feedback
          </button>
          <Link to="/scam-checker" className="text-cream/75 underline underline-offset-4 hover:text-cream">
            Back to the Scam Checker
          </Link>
        </div>
        {copied && (
          <p role="status" className="mt-3 text-amber">
            {copied}
          </p>
        )}
      </section>
    </main>
  )
}
