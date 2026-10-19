import { useState } from 'react'

const CHANNELS = ['SMS', 'WhatsApp', 'Phone call', 'Email', 'Social media', 'App or website', 'Other']

const EVIDENCE_TYPES = [
  'Screenshots of messages or calls',
  'Call log (numbers, times)',
  'Transaction reference / UPI ID',
  'Suspicious links',
  'Chat history export',
]

const PAID_CHECKLIST = [
  'Call your bank’s fraud helpline and ask them to freeze or recall the transaction — this first call matters most.',
  'Report on the national cyber-fraud helpline 1930 or at cybercrime.gov.in.',
  'Keep transaction IDs, screenshots and call logs — do not delete anything.',
  'If you shared an OTP or passwords, change them immediately from another device.',
  'Tell a family member or flatmate — scams rely on you staying quiet.',
]

function todayLocal() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function ReportScam() {
  const [what, setWhat] = useState('')
  const [when, setWhen] = useState(todayLocal())
  const [channel, setChannel] = useState(CHANNELS[0])
  const [amount, setAmount] = useState('')
  const [evidence, setEvidence] = useState([])
  const [notes, setNotes] = useState('')
  const [entries, setEntries] = useState([])
  const [entryTime, setEntryTime] = useState('')
  const [entryText, setEntryText] = useState('')
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState('')
  const [exported, setExported] = useState('')

  function toggleEvidence(item) {
    setEvidence((v) => (v.includes(item) ? v.filter((e) => e !== item) : [...v, item]))
  }

  function addEntry() {
    if (!entryText.trim()) {
      setError('Describe the event before adding it to the timeline.')
      return
    }
    setError('')
    setEntries((v) => [...v, { time: entryTime || 'time not noted', text: entryText.trim() }])
    setEntryTime('')
    setEntryText('')
  }

  function removeEntry(i) {
    setEntries((v) => v.filter((_, idx) => idx !== i))
  }

  function showPreview() {
    if (!what.trim()) {
      setError('Describe what happened first — that is the core of the report.')
      return
    }
    setError('')
    setPreview(true)
  }

  function reportText() {
    const lines = [
      'Kavach Scam Shield — incident report (prepared by the victim, NOT officially filed)',
      `When: ${when || 'not noted'}`,
      `Channel: ${channel}`,
      amount ? `Amount lost: Rs ${amount}` : null,
      '',
      'What happened:',
      what,
      '',
      'Evidence collected:',
      ...(evidence.length ? evidence.map((e) => `- ${e}`) : ['- none listed']),
      notes ? `\nNotes:\n${notes}` : null,
      '',
      'Timeline:',
      ...(entries.length ? entries.map((e) => `- ${e.time}: ${e.text}`) : ['- not recorded']),
      '',
      'Next official steps: call 1930 / report at cybercrime.gov.in / contact the bank fraud helpline.',
    ]
    return lines.filter((l) => l !== null).join('\n')
  }

  function download() {
    const blob = new Blob([reportText()], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'kavach-incident-report.txt'
    a.click()
    URL.revokeObjectURL(url)
    setExported('Downloaded as kavach-incident-report.txt')
  }

  return (
    <main className="wrap section !py-14">
      <p className="meta">Module 05 · Report a Scam</p>
      <h1 className="h-section mt-3">Build your report</h1>
      <p className="lede mt-4 text-cream/80">
        Collect what happened, in order, and export a clean summary you can share with your
        bank, the police, or the cybercrime portal.
      </p>

      <div
        role="note"
        className="mt-6 rounded-2xl border-l-[6px] border-l-amber border border-cream/15 bg-cream/6 p-5 text-cream/85"
      >
        <strong className="text-cream">Preparing a report here does not submit it.</strong>{' '}
        Nothing is uploaded or filed. Official complaints happen on 1930, cybercrime.gov.in,
        or at your police station — use this page to be ready for them.
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <form
          className="space-y-5 lg:col-span-7"
          onSubmit={(e) => {
            e.preventDefault()
            showPreview()
          }}
        >
          <div className="panel-dark space-y-5 p-6">
            <h2 className="font-display text-xl font-semibold">Incident basics</h2>

            <div>
              <label htmlFor="what" className="block text-sm font-semibold">
                What happened? <span className="text-amber">required</span>
              </label>
              <textarea
                id="what"
                rows={5}
                value={what}
                onChange={(e) => setWhat(e.target.value)}
                maxLength={4000}
                placeholder="Who contacted you, what they claimed, what they asked you to do…"
                aria-describedby="what-hint"
                className="field mt-1.5"
              />
              <p id="what-hint" className="meta mt-1">
                {what.length}/4000 characters · kept only in this browser tab
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="when" className="block text-sm font-semibold">
                  When it happened
                </label>
                <input
                  id="when"
                  type="datetime-local"
                  value={when}
                  onChange={(e) => setWhen(e.target.value)}
                  className="field mt-1.5"
                />
              </div>
              <div>
                <label htmlFor="channel" className="block text-sm font-semibold">
                  How they reached you
                </label>
                <select
                  id="channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="field mt-1.5"
                >
                  {CHANNELS.map((c) => (
                    <option key={c} value={c} className="bg-forest-deep">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="amount" className="block text-sm font-semibold">
                Amount lost (₹, optional)
              </label>
              <input
                id="amount"
                type="number"
                min="0"
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="field mt-1.5 sm:max-w-[12rem]"
              />
            </div>
          </div>

          <fieldset className="panel-dark p-6">
            <legend className="px-1 font-display text-xl font-semibold">Evidence you have</legend>
            <ul className="mt-3 space-y-2">
              {EVIDENCE_TYPES.map((ev) => (
                <li key={ev}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1.5 hover:bg-cream/6">
                    <input
                      type="checkbox"
                      checked={evidence.includes(ev)}
                      onChange={() => toggleEvidence(ev)}
                      className="mt-1 h-4 w-4 accent-[var(--color-amber)]"
                    />
                    <span className="text-cream/85">{ev}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <label htmlFor="notes" className="block text-sm font-semibold">
                Evidence notes (numbers, handles, links)
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={2000}
                placeholder="e.g. +91 98xxxxxxxx called at 14:05, UPI id scam@okaxis…"
                className="field mt-1.5"
              />
            </div>
          </fieldset>

          <div className="panel-dark p-6">
            <h2 className="font-display text-xl font-semibold">Timeline</h2>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                type="time"
                value={entryTime}
                onChange={(e) => setEntryTime(e.target.value)}
                aria-label="Time of this event"
                className="field sm:w-40"
              />
              <input
                type="text"
                value={entryText}
                onChange={(e) => setEntryText(e.target.value)}
                placeholder="e.g. Caller demanded a verification deposit"
                aria-label="Describe this event"
                className="field"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addEntry()
                  }
                }}
              />
              <button type="button" onClick={addEntry} className="btn btn-outline shrink-0">
                Add
              </button>
            </div>

            {entries.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-cream/25 p-4 text-sm text-cream/65">
                No events yet. Add them in the order they happened — approximate times are fine.
              </p>
            ) : (
              <ol className="mt-4 space-y-2 border-t border-cream/15 pt-4">
                {entries.map((en, i) => (
                  <li key={`${en.time}-${i}`} className="flex items-start gap-3">
                    <span className="font-mono text-sm text-amber">{en.time}</span>
                    <span className="flex-1 text-cream/85">{en.text}</span>
                    <button
                      type="button"
                      onClick={() => removeEntry(i)}
                      className="text-sm text-cream/55 hover:text-cream"
                      aria-label={`Remove timeline entry: ${en.text}`}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-burgundy bg-burgundy/20 p-4 text-cream">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-4">
            <button type="submit" className="btn btn-solid">
              Preview report
            </button>
          </div>
        </form>

        <aside className="space-y-6 lg:col-span-5">
          {preview ? (
            <section aria-label="Report preview" className="card-light p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-forest">Preview</h2>
                <button
                  type="button"
                  onClick={() => setPreview(false)}
                  className="text-sm text-forest/70 underline underline-offset-4"
                >
                  Edit
                </button>
              </div>
              <pre className="mt-4 max-h-[26rem] overflow-auto rounded-xl bg-forest/95 p-4 font-mono text-[0.78rem] leading-relaxed whitespace-pre-wrap text-cream">
                {reportText()}
              </pre>
              <button type="button" onClick={download} className="btn btn-dark mt-4 w-full justify-center">
                Download report (.txt)
              </button>
              {exported && (
                <p role="status" className="mt-2 text-center text-sm text-forest/70">
                  {exported}
                </p>
              )}
            </section>
          ) : (
            <section aria-label="Report preview placeholder" className="rounded-[20px] border border-dashed border-cream/30 p-6">
              <h2 className="font-display text-xl font-semibold text-cream">Preview</h2>
              <p className="mt-2 text-cream/70">
                Fill in what happened, then use <strong className="text-cream">Preview report</strong> to
                review the full summary and download it.
              </p>
            </section>
          )}

          <section aria-labelledby="paid-title" className="rounded-[20px] border-l-[6px] border-l-burgundy border border-cream/15 bg-cream/6 p-6">
            <p className="meta">First minutes</p>
            <h2 id="paid-title" className="mt-1 font-display text-xl font-semibold text-cream">
              In the first minutes after paying
            </h2>
            <ul className="mt-3 space-y-2.5 text-cream/85">
              {PAID_CHECKLIST.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-cream/65">
              Preparing this checklist does not file anything — call the channels yourself.
            </p>
          </section>
        </aside>
      </div>
    </main>
  )
}
