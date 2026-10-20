import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, PageHeader, Notice, Spot } from '../components/ui/kit'
import Icon from '../components/ui/Icon'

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
      'IsItAScam? — feedback',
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
    <main className="wrap section">
      <PageHeader
        eyebrow="About"
        title="IsItAScam?"
        lede="Trust Nothing. Verify Everything. An awareness platform for the three scams hitting citizens hardest right now — phishing messages, digital-arrest calls, and rogue apps."
      />

      <div className="mt-9 grid gap-6 lg:grid-cols-2">
        <section className="panel p-7" aria-labelledby="real-title">
          <h2 id="real-title" className="h-sub flex items-center gap-2 text-ink">
            <span style={{ color: 'var(--ok)' }} aria-hidden="true">
              <Icon name="check" size={19} strokeWidth={2.4} />
            </span>
            What is real in this build
          </h2>
          <ul className="mt-4 space-y-2.5 text-ink-soft">
            <li className="flex gap-3">
              <span className="text-emphasis">·</span>The Scam Checker scores real text and links on
              your machine’s backend — rule-based, offline-capable, with passing tests.
            </li>
            <li className="flex gap-3">
              <span className="text-emphasis">·</span>Counters reflect actual requests handled by
              this running server.
            </li>
            <li className="flex gap-3">
              <span className="text-emphasis">·</span>Trainer, quiz, scanner analysis and radar
              content are static, labelled educational material.
            </li>
          </ul>
        </section>

        <section className="panel p-7" aria-labelledby="limits-title">
          <h2 id="limits-title" className="h-sub flex items-center gap-2 text-ink">
            <span style={{ color: 'var(--danger)' }} aria-hidden="true">
              <Icon name="alert" size={19} strokeWidth={2.2} />
            </span>
            Honest limitations
          </h2>
          <ul className="mt-4 space-y-2.5 text-ink-soft">
            <li className="flex gap-3">
              <span className="text-emphasis">·</span>Risk indicators, not guarantees — no system
              catches every scam.
            </li>
            <li className="flex gap-3">
              <span className="text-emphasis">·</span>No APK upload, no live threat feed, no
              accounts or storage.
            </li>
            <li className="flex gap-3">
              <span className="text-emphasis">·</span>IsItAScam? never files official complaints —
              1930 and cybercrime.gov.in do that.
            </li>
          </ul>
        </section>
      </div>

      <h2 className="h-section mt-12 text-ink">Why it exists</h2>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {MAPPINGS.map((m) => (
          <Spot key={m.po} className="card p-6">
            <p className="font-mono text-sm text-ink-soft">{m.po}</p>
            <h3 className="mt-1 font-display text-xl font-semibold text-ink">{m.title}</h3>
            <p className="mt-2 text-ink-soft">{m.text}</p>
          </Spot>
        ))}
      </div>

      <div className="mt-10 max-w-3xl">
        <Notice tone="info" title="A demonstration build">
          This project exists to make scam patterns legible and to route people to the real
          authorities. It is not a replacement for legal advice, a bank, or an official complaint
          channel.
        </Notice>
      </div>

      <section id="feedback" className="mt-14 scroll-mt-24" aria-labelledby="feedback-title">
        <h2 id="feedback-title" className="h-section text-ink">
          Contact &amp; feedback
        </h2>
        <p className="lede mt-3">
          This is a hackathon demonstration build with no feedback backend. Write your note here,
          copy it, and paste it into your team’s channel — or read it out in the demo.
        </p>
        <div className="mt-5 grid max-w-3xl gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fb-good" className="label">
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
            <label htmlFor="fb-better" className="label">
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
          <Button type="button" onClick={copyFeedback}>
            <Icon name="copy" size={16} />
            Copy feedback
          </Button>
          <Link to="/scam-checker" className="tlink text-sm">
            Back to the Scam Checker
          </Link>
        </div>
        {copied ? (
          <p role="status" className="mt-3 text-ink">
            {copied}
          </p>
        ) : null}
      </section>
    </main>
  )
}
