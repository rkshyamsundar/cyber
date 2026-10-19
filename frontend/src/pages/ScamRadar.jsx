import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const CATEGORIES = [
  { id: 'phishing', label: 'Phishing & fake links' },
  { id: 'arrest', label: 'Digital arrest' },
  { id: 'apps', label: 'Rogue apps' },
  { id: 'upi', label: 'UPI & call scams' },
]

const ENTRIES = [
  {
    cat: 'phishing',
    kind: 'guidance',
    title: 'Banks never ask for OTPs or passwords by message',
    text: 'Official guidance: no bank, wallet or RBI communication will ever ask you to share an OTP, PIN or password. Treat any request as hostile.',
  },
  {
    cat: 'phishing',
    kind: 'demo',
    title: '“Your KYC will lapse” SMS with a raw IP link',
    text: 'Demonstration entry — an illustrative pattern seen in many public reports: urgent KYC wording plus a link such as http://192.168.x.x/verify.',
  },
  {
    cat: 'arrest',
    kind: 'guidance',
    title: 'No Indian agency arrests people over video call',
    text: 'Official guidance: police, CBI or customs do not run “digital arrest” proceedings over video calls, and no fee can be paid to close a case.',
  },
  {
    cat: 'arrest',
    kind: 'demo',
    title: 'Caller in uniform demands a “verification deposit”',
    text: 'Demonstration entry — a staged call script where the caller keeps you on video, forbids disconnecting, and demands a refundable deposit.',
  },
  {
    cat: 'apps',
    kind: 'guidance',
    title: 'Accessibility access equals control',
    text: 'Official guidance: an app with accessibility permission can read screen content and overlay taps — utility apps have no reason to need it.',
  },
  {
    cat: 'apps',
    kind: 'demo',
    title: 'Flashlight app requesting SMS permissions',
    text: 'Demonstration entry — a torch app asking for READ_SMS and RECEIVE_SMS, usually to steal one-time codes.',
  },
  {
    cat: 'upi',
    kind: 'guidance',
    title: 'Collect requests are not payments',
    text: 'Official guidance: you receive money through a collect request only if you approve it — and nobody legitimate asks you to approve one to “reverse” a payment.',
  },
  {
    cat: 'upi',
    kind: 'demo',
    title: '“Refund pending” call asking for a UPI PIN',
    text: 'Demonstration entry — a caller reads out a collect request and asks for your UPI PIN to cancel it.',
  },
]

function Skeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl border border-cream/12 p-6">
          <div className="skeleton h-5 w-1/3 rounded" />
          <div className="skeleton mt-3 h-4 w-11/12 rounded" />
          <div className="skeleton mt-2 h-4 w-2/3 rounded" />
        </div>
      ))}
    </div>
  )
}

export default function ScamRadar() {
  const [status, setStatus] = useState('loading')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const t = setTimeout(() => setStatus('ready'), 300)
    return () => clearTimeout(t)
  }, [])

  const shown = filter === 'all' ? ENTRIES : ENTRIES.filter((e) => e.cat === filter)

  return (
    <main className="wrap section !py-14">
      <p className="meta">Module 06 · Scam Radar</p>
      <h1 className="h-section mt-3">Scam Radar</h1>
      <p className="lede mt-4 text-cream/80">
        A small, organized view of scam categories. Entries from official guidance are labelled
        as such; everything else is clearly marked as demonstration material for this build.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
            filter === 'all'
              ? 'border-cream bg-cream text-forest'
              : 'border-cream/35 text-cream/80 hover:border-cream'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setFilter(c.id)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
              filter === c.id
                ? 'border-cream bg-cream text-forest'
                : 'border-cream/35 text-cream/80 hover:border-cream'
            }`}
            aria-pressed={filter === c.id}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-7" aria-live="polite">
        {status === 'loading' ? (
          <Skeleton />
        ) : shown.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-cream/30 p-8 text-center">
            <p className="font-display text-xl font-semibold text-cream">No entries in this category</p>
            <p className="mt-2 text-cream/70">The radar only carries what is labelled above — nothing is inferred.</p>
            <button type="button" onClick={() => setFilter('all')} className="btn btn-outline mt-5">
              Show all entries
            </button>
          </div>
        ) : (
          <ul className="space-y-4">
            {shown.map((e) => (
              <li
                key={e.title}
                className={`rounded-2xl border p-6 ${
                  e.kind === 'guidance'
                    ? 'border-cream/20 bg-cream/5'
                    : 'border-amber/45 bg-amber/8'
                }`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[0.7rem] ${
                      e.kind === 'guidance'
                        ? 'bg-forest text-cream'
                        : 'bg-amber/25 text-amber'
                    }`}
                  >
                    {e.kind === 'guidance' ? 'Official guidance' : 'Demonstration entry · unverified'}
                  </span>
                  <span className="text-sm text-cream/60">
                    {CATEGORIES.find((c) => c.id === e.cat)?.label}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-xl font-semibold text-cream">{e.title}</h2>
                <p className="mt-1.5 text-cream/80">{e.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-8 text-cream/70">
        This build has no live community reporting feed — entries are fixed content, not live
        threat intelligence. To check a specific message,{' '}
        <Link to="/scam-checker" className="font-semibold underline underline-offset-4 hover:text-cream">
          open the Scam Checker
        </Link>
        .
      </p>
    </main>
  )
}
