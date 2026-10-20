import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, PageHeader, StatusPill, EmptyState } from '../components/ui/kit'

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
        <div key={i} className="card p-6">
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
    <main className="wrap section">
      <PageHeader
        eyebrow="Module 06 · Scam Radar"
        title="Scam Radar"
        lede="A small, organized view of scam categories. Entries from official guidance are labelled as such; everything else is clearly marked as demonstration material for this build."
      />

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
          All
        </FilterChip>
        {CATEGORIES.map((c) => (
          <FilterChip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>
            {c.label}
          </FilterChip>
        ))}
      </div>

      <div className="mt-7" aria-live="polite">
        {status === 'loading' ? (
          <Skeleton />
        ) : shown.length === 0 ? (
          <EmptyState icon="radar" title="No entries in this category">
            The radar only carries what is labelled above — nothing is inferred.
            <div className="mt-4">
              <Button variant="outline" onClick={() => setFilter('all')}>
                Show all entries
              </Button>
            </div>
          </EmptyState>
        ) : (
          <ul className="space-y-4">
            {shown.map((e) => (
              <li
                key={e.title}
                className="card p-6"
                style={
                  e.kind === 'guidance'
                    ? undefined
                    : { borderColor: 'color-mix(in srgb, var(--warn) 45%, transparent)' }
                }
              >
                <div className="flex flex-wrap items-center gap-3">
                  <StatusPill tone={e.kind === 'guidance' ? 'ok' : 'warn'}>
                    {e.kind === 'guidance' ? 'Official guidance' : 'Demonstration · unverified'}
                  </StatusPill>
                  <span className="meta">{CATEGORIES.find((c) => c.id === e.cat)?.label}</span>
                </div>
                <h2 className="mt-3 font-display text-xl font-semibold text-ink">{e.title}</h2>
                <p className="mt-1.5 text-ink-soft">{e.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-8 text-ink-soft">
        This build has no live community reporting feed — entries are fixed content, not live
        threat intelligence. To check a specific message,{' '}
        <Link to="/scam-checker" className="tlink font-semibold">
          open the Scam Checker
        </Link>
        .
      </p>
    </main>
  )
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
        active
          ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
          : 'border-line-strong text-ink-soft hover:border-ink hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}
