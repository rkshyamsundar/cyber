import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import ErrorBoundary from '../components/ErrorBoundary'
import BankHelplineSearch from '../components/BankHelplineSearch'
import { Button, PageHeader, Notice, ErrorNote } from '../components/ui/kit'

const CHANNELS = ['SMS', 'WhatsApp', 'Fake Call', 'Digital Arrest', 'Email', 'App or website', 'Other']

const EVIDENCE_TYPES = [
  'Screenshots of messages or calls',
  'Call log (numbers, times)',
  'Transaction reference / UPI ID',
  'Suspicious links',
  'Chat history export',
]

const TABS = [
  { id: 'helplines', label: 'Emergency Helplines', panel: 'tab-helplines' },
  { id: 'guide', label: 'Step-by-Step Guide', panel: 'tab-guide' },
  { id: 'file', label: 'File Incident & Download', panel: 'tab-file' },
]

/**
 * Bank helpline + SMS freeze-command reference.
 * PLACEHOLDER DATA: pending verification by the project owner.
 * When the real dataset lands (GET /api/banks/helplines), the dataset's
 * `helpline_247` wins and this map is only a fallback.
 */
const BANK_REFERENCE = {
  'state-bank-of-india': { helpline: '1800-11-2211', freezeSms: 'SMS FREE to 5676766' },
  'hdfc-bank': { helpline: '1800-266-4332', freezeSms: 'SMS HDFCFREE to 5676766' },
  'icici-bank': { helpline: '1800-200-1947', freezeSms: 'SMS ICICI F to 5676766' },
  'axis-bank': { helpline: '1800-419-5959', freezeSms: 'SMS AXIS F to 5676766' },
  'punjab-national-bank': { helpline: '1800-180-2222', freezeSms: 'SMS PNB F to 5676766' },
  'bank-of-baroda': { helpline: '1800-258-8866', freezeSms: 'SMS BoB F to 5676766' },
}

function todayLocal() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function prefillReport(prefill) {
  if (!prefill) return ''
  return [
    'I checked a message with the Scam Checker.',
    prefill.verdict
      ? `Verdict: ${prefill.verdict}${prefill.score != null ? ` (${prefill.score}/100)` : ''}.`
      : null,
    prefill.signals?.length ? `Signals: ${prefill.signals.join('; ')}.` : null,
    prefill.message ? `\nMessage:\n${prefill.message}` : null,
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 4000)
}

export default function ReportScam() {
  const location = useLocation()
  const [what, setWhat] = useState(() => prefillReport(location.state?.prefill))
  const [when, setWhen] = useState(todayLocal())
  const [channel, setChannel] = useState(CHANNELS[0])
  const [amount, setAmount] = useState('')
  const [ncrp, setNcrp] = useState('')
  const [bankOrApp, setBankOrApp] = useState('')
  const [utr, setUtr] = useState('')
  const [station, setStation] = useState('')
  const [evidence, setEvidence] = useState([])
  const [notes, setNotes] = useState('')
  const [entries, setEntries] = useState([])
  const [entryTime, setEntryTime] = useState('')
  const [entryText, setEntryText] = useState('')
  const [error, setError] = useState('')
  const [exported, setExported] = useState('')

  // Arriving from the Scam Checker with a prefill? Open on the tab that shows it.
  const [tab, setTab] = useState(() => (location.state?.prefill ? 'file' : 'helplines'))
  const tabRefs = useRef({})

  const [banks, setBanks] = useState([])
  const [selectedBank, setSelectedBank] = useState(null)

  useEffect(() => {
    import('../api.js').then(({ getBankHelplines }) => {
      getBankHelplines().then((data) => setBanks(Array.isArray(data) ? data : []))
    })
  }, [])

  // The dataset is the source of truth; the local map is a fallback only.
  const bankRecord = banks.find((b) => b.id === selectedBank?.id) || null
  const bankHelpline = bankRecord?.helpline_247 || BANK_REFERENCE[selectedBank?.id]?.helpline || null
  const bankFreezeSms = BANK_REFERENCE[selectedBank?.id]?.freezeSms || null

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

  function onTabKeyDown(e) {
    const idx = TABS.findIndex((t) => t.id === tab)
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      const next = TABS[(idx + 1) % TABS.length]
      setTab(next.id)
      tabRefs.current[next.id]?.focus()
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = TABS[(idx - 1 + TABS.length) % TABS.length]
      setTab(prev.id)
      tabRefs.current[prev.id]?.focus()
    }
    if (e.key === 'Home') {
      e.preventDefault()
      setTab(TABS[0].id)
      tabRefs.current[TABS[0].id]?.focus()
    }
    if (e.key === 'End') {
      e.preventDefault()
      const last = TABS[TABS.length - 1]
      setTab(last.id)
      tabRefs.current[last.id]?.focus()
    }
  }

  function saveText(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setExported(`Downloaded ${filename}`)
  }

  function bankReportText() {
    return [
      'UNAUTHORISED TRANSACTION DISPUTE / CYBER FRAUD INCIDENT NOTICE',
      'Prepared for the bank fraud / nodal officer - review before you use this',
      '',
      `Bank or app involved : ${bankOrApp || 'not stated'}`,
      `Incident date & time  : ${when || 'not stated'}`,
      `Amount lost (INR)     : ${amount || 'not stated'}`,
      `UTR / Transaction ID   : ${utr || 'not stated'}`,
      `NCRP Acknowledgement   : ${ncrp || 'not stated'}`,
      `1930 reference         : ${ncrp ? 'see NCRP number above' : 'not stated'}`,
      '',
      'FACTUAL DESCRIPTION',
      what || 'not stated',
      '',
      'EVIDENCE HELD',
      ...(evidence.length ? evidence.map((e) => `- ${e}`) : ['- none listed']),
      ...(notes ? [`- Notes: ${notes}`] : []),
      ...(entries.length ? ['', 'TIMELINE'] : []),
      ...entries.map((e) => `- ${e.time}: ${e.text}`),
      '',
      'WHAT IS BEING ASKED',
      '1. Register this as an unauthorised transaction / cyber fraud incident.',
      '2. Place a hold on the affected account, cards, net banking and UPI IDs.',
      '3. Attempt a recall of the funds where the payment rails allow it.',
      '4. Provide an incident tracking number and an inward stamp for this notice.',
      '',
      'NOTE',
      'This notice is information prepared by the account holder. It is not legal',
      'advice and no outcome, freeze or refund is promised. Eligibility for any',
      'zero-liability protection is decided by the bank.',
    ].join('\n')
  }

  function policeReportText() {
    return [
      'FORMAL WRITTEN COMPLAINT LETTER',
      'To: The Station House Officer / Cyber Crime Cell',
      `Station / District      : ${station || 'not stated'}`,
      'Subject: Unauthorised transaction and cyber fraud - request for investigation',
      '',
      'COMPLAINANT DETAILS',
      `Name                   : ${''}`,
      `Contact number        : ${''}`,
      `Date of incident      : ${when || 'not stated'}`,
      '',
      'NARRATIVE OF INCIDENTS',
      what || 'not stated',
      '',
      'CHRONOLOGY',
      ...(entries.length ? entries.map((e) => `- ${e.time}: ${e.text}`) : ['- not recorded']),
      '',
      'TECHNICAL PARTICULARS',
      `Scam channel          : ${channel}`,
      `Bank / app involved   : ${bankOrApp || 'not stated'}`,
      `UTR / Transaction ID   : ${utr || 'not stated'}`,
      `Amount lost (INR)     : ${amount || 'not stated'}`,
      `Suspect details       : ${notes || 'not stated'}`,
      '',
      'NCRP ACKNOWLEDGEMENT',
      `Acknowledgement number: ${ncrp || 'not stated'}`,
      'Reference             : 1930 (national cyber crime helpline)',
      '',
      'LIST OF DOCUMENTS ANNEXED',
      ...(evidence.length ? evidence.map((e) => `- ${e}`) : ['- none listed']),
      '- ID proof copy attached (only if you choose to attach it - never share Aadhaar or PAN here)',
      '',
      'REQUEST',
      '1. Register this complaint and provide a stamped complaint receipt.',
      '2. Record the complaint reference number for future correspondence.',
      '3. Where applicable, forward the case to the district Cyber Crime Cell.',
      '',
      'NOTE',
      'This letter is information prepared by the complainant. It is not legal',
      'advice. The receipt naming (CSR or FIR) varies by station and place.',
    ].join('\n')
  }

  // ===================== TAB 1: Emergency Helplines =====================
  const section1 = (
    <div
      id="tab-helplines"
      role="tabpanel"
      aria-labelledby="tab-btn-helplines"
      tabIndex={0}
      className="rounded-2xl border border-[#262626] bg-[#0A0A0A] p-6"
    >
      {/* 1930 banner */}
      <div className="rounded-xl border border-[#06B6D4]/40 bg-[#06B6D4]/10 p-5">
        <p className="font-mono text-xs uppercase tracking-widest text-[#06B6D4]">
          Government of India &middot; National Cyber Crime Helpline
        </p>
        <h3 className="mt-2 font-mono text-4xl font-bold text-[#FFFFFF]">1930</h3>
        <p className="mt-2 max-w-xl text-sm text-[#A1A1AA]">
          Call within the golden hour. This can help trigger a freeze request on a
          compromised account or UPI ID. No freeze or refund is promised.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="tel:1930" className="btn btn-primary font-mono">
            Call 1930 Now
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline font-mono"
          >
            cybercrime.gov.in
          </a>
        </div>
      </div>

      {/* Bank lookup */}
      <div className="mt-6">
        <label htmlFor="bank-lookup" className="block font-mono text-sm text-[#A1A1AA]">
          Your bank&rsquo;s 24/7 fraud helpline
        </label>
        <div className="mt-2">
          <BankHelplineSearch
            banks={banks}
            onSelect={(bank) => {
              setSelectedBank(bank)
              if (bank?.name) setBankOrApp(bank.name)
            }}
            showCallButton={false}
            placeholder="Select or type your bank (SBI, HDFC, ICICI, Axis, PNB, Bank of Baroda)..."
          />
        </div>

        {selectedBank && bankHelpline && (
          <div className="mt-4 rounded-xl border border-[#06B6D4]/40 bg-[#06B6D4]/10 p-4">
            <p className="font-mono text-sm text-[#A1A1AA]">{selectedBank.name}</p>
            <p className="mt-1 font-mono text-2xl text-[#06B6D4]">{bankHelpline}</p>
            {bankFreezeSms ? (
              <p className="mt-3 font-mono text-sm text-[#A1A1AA]">
                SMS freeze: <span className="text-[#FFFFFF]">{bankFreezeSms}</span>
              </p>
            ) : null}
            <p className="mt-3 text-sm text-[#A1A1AA]">
              Call now and ask them to block net banking, UPI and cards, and to recall
              the recent transaction. Quote your NCRP number if you already have one.
            </p>
            <p className="mt-2 font-mono text-xs text-[#A1A1AA]/70">
              Number pending verification - confirm on your bank&rsquo;s official website or
              the back of your card.
            </p>
          </div>
        )}

        {selectedBank && !bankHelpline && (
          <p className="mt-4 rounded-xl border border-[#262626] p-4 text-sm text-[#A1A1AA]">
            The helpline number for this bank will appear here once the data is
            connected. For now, call the number on the back of your debit/credit card
            or on your bank&rsquo;s official website.
          </p>
        )}

        {!selectedBank && (
          <p className="mt-4 text-sm text-[#A1A1AA]">
            Pick your bank to see its 24/7 fraud helpline and SMS freeze command.
          </p>
        )}

        <p className="mt-5 border-t border-[#262626] pt-4 text-sm text-[#A1A1AA]">
          Never call a number from a message or an ad. Use the number on your card or
          this list.
        </p>
      </div>
    </div>
  )

  // ===================== TAB 2: Step-by-Step Guide =====================
  const section2 = (
    <div
      id="tab-guide"
      role="tabpanel"
      aria-labelledby="tab-btn-guide"
      tabIndex={0}
      className="rounded-2xl border border-[#262626] bg-[#0A0A0A] p-6"
    >
      <h3 className="font-mono text-lg text-[#FFFFFF]">The Golden Hour protocol</h3>
      <p className="mt-2 text-sm text-[#A1A1AA]">
        Three moves, in this order. The first hour decides how much of the money comes
        back.
      </p>

      <ol className="mt-6 space-y-4">
        {[
          {
            n: 'Step 1',
            title: 'Call 1930 & freeze accounts',
            body: 'Call 1930 and your bank\'s 24/7 fraud helpline. Ask them to block net banking, UPI and cards, and to recall the recent transaction. Every minute counts for zero-liability protection.',
          },
          {
            n: 'Step 2',
            title: 'File on cybercrime.gov.in and save the NCRP number',
            body: 'Register with your mobile number, then choose "Report Financial Fraud" or the matching category. The portal sends the OTP to YOUR phone only - type it on the official site yourself, and never share it with anyone. After submitting, note the 15-digit NCRP Acknowledgement Number. It is your tracking ID.',
          },
          {
            n: 'Step 3',
            title: 'Submit the bank dispute and approach the police',
            body: 'Use the bank report from the next tab to dispute the transaction and request a freeze or recall. Then take the police complaint to your local cyber cell or police station, with the NCRP number, transaction details and all your evidence attached.',
          },
        ].map((s) => (
          <li key={s.n} className="rounded-xl border border-[#262626] p-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[#06B6D4]">{s.n}</p>
            <h4 className="mt-1.5 text-lg font-semibold text-[#FFFFFF]">{s.title}</h4>
            <p className="mt-2 text-sm text-[#A1A1AA]">{s.body}</p>
          </li>
        ))}
      </ol>

      <p className="mt-6 border-t border-[#262626] pt-4 text-sm text-[#A1A1AA]">
        The portal needs a mobile OTP login first, so we cannot open the form directly
        or file for you. 1930 is the real national cyber-fraud helpline.
      </p>
    </div>
  )

  // ===================== TAB 3: File Incident & Download =====================
  const section3 = (
    <div
      id="tab-file"
      role="tabpanel"
      aria-labelledby="tab-btn-file"
      tabIndex={0}
      className="rounded-2xl border border-[#262626] bg-[#0A0A0A] p-6"
    >
      <h3 className="font-mono text-lg text-[#FFFFFF]">File the incident</h3>
      <p className="mt-2 text-sm text-[#A1A1AA]">
        Everything below stays on this device. It is used only to build the two
        documents at the bottom.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="what" className="block text-sm text-[#A1A1AA]">
            What happened? (incident narrative){' '}
            <span className="text-[#06B6D4]">required</span>
          </label>
          <textarea
            id="what"
            rows={5}
            value={what}
            onChange={(e) => setWhat(e.target.value)}
            maxLength={4000}
            placeholder="Who contacted you, what they claimed, what they asked you to do, and what you did."
            aria-describedby="what-hint"
            className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
          />
          <p id="what-hint" className="mt-1 font-mono text-xs text-[#A1A1AA]">
            {what.length}/4000 characters &middot; kept only in this browser tab
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="channel" className="block text-sm text-[#A1A1AA]">
              Scam channel
            </label>
            <select
              id="channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
            >
              {CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm text-[#A1A1AA]">
              Amount lost (&#8377;)
            </label>
            <input
              id="amount"
              type="number"
              min="0"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="when" className="block text-sm text-[#A1A1AA]">
              When it happened
            </label>
            <input
              id="when"
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bank-app" className="block text-sm text-[#A1A1AA]">
              Bank or app involved
            </label>
            <input
              id="bank-app"
              type="text"
              value={bankOrApp}
              onChange={(e) => setBankOrApp(e.target.value)}
              placeholder={selectedBank?.name || 'e.g. SBI, PhonePe'}
              className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="utr" className="block text-sm text-[#A1A1AA]">
              UTR / Transaction ID
            </label>
            <input
              id="utr"
              type="text"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              placeholder="e.g. 412345678901"
              className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ncrp" className="block text-sm text-[#A1A1AA]">
              NCRP Acknowledgement Number
            </label>
            <input
              id="ncrp"
              type="text"
              inputMode="numeric"
              value={ncrp}
              onChange={(e) => setNcrp(e.target.value.replace(/[^\d]/g, '').slice(0, 15))}
              placeholder="15 digits from cybercrime.gov.in"
              aria-describedby="ncrp-hint"
              className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
            />
            <p id="ncrp-hint" className="mt-1 font-mono text-xs text-[#A1A1AA]">
              {ncrp.length}/15 digits
            </p>
          </div>
        </div>

        {/* Evidence checklist */}
        <fieldset className="rounded-xl border border-[#262626] p-5">
          <legend className="px-1 font-mono text-sm text-[#A1A1AA]">Evidence you have</legend>
          <ul className="mt-2 space-y-1.5">
            {EVIDENCE_TYPES.map((ev) => (
              <li key={ev}>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg px-1 py-1 text-sm text-[#A1A1AA] hover:bg-white/5">
                  <input
                    type="checkbox"
                    checked={evidence.includes(ev)}
                    onChange={() => toggleEvidence(ev)}
                    className="mt-1 h-4 w-4 accent-[#06B6D4]"
                  />
                  <span>{ev}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <label htmlFor="notes" className="block text-sm text-[#A1A1AA]">
              Suspect phone numbers, UPI IDs and links
            </label>
            <textarea
              id="notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={2000}
              placeholder="e.g. +91 98xxxxxxxx, scam@okaxis, https://sbi-kyc.xyz/login"
              className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
            />
          </div>
        </fieldset>

        {/* Timeline */}
        <div className="rounded-xl border border-[#262626] p-5">
          <h4 className="font-mono text-sm text-[#A1A1AA]">Timeline</h4>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="time"
              value={entryTime}
              onChange={(e) => setEntryTime(e.target.value)}
              aria-label="Time of this event"
              className="rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] sm:w-40"
            />
            <input
              type="text"
              value={entryText}
              onChange={(e) => setEntryText(e.target.value)}
              placeholder="e.g. Caller demanded a verification deposit"
              aria-label="Describe this event"
              className="rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF]"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addEntry()
                }
              }}
            />
            <Button type="button" variant="outline" onClick={addEntry} className="shrink-0 font-mono">
              Add
            </Button>
          </div>

          {entries.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-[#262626] p-4 text-sm text-[#A1A1AA]">
              No events yet. Add them in the order they happened &mdash; approximate
              times are fine.
            </p>
          ) : (
            <ol className="mt-4 space-y-2 border-t border-[#262626] pt-4">
              {entries.map((en, i) => (
                <li key={`${en.time}-${i}`} className="flex items-start gap-3">
                  <span className="font-mono text-sm text-[#06B6D4]">{en.time}</span>
                  <span className="flex-1 text-sm text-[#A1A1AA]">{en.text}</span>
                  <button
                    type="button"
                    onClick={() => removeEntry(i)}
                    className="text-sm text-[#A1A1AA] underline underline-offset-4 hover:text-[#FFFFFF]"
                    aria-label={`Remove timeline entry: ${en.text}`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Police station */}
        <div>
          <label htmlFor="station" className="block text-sm text-[#A1A1AA]">
            Police station / district (for the police letter)
          </label>
          <input
            id="station"
            type="text"
            value={station}
            onChange={(e) => setStation(e.target.value)}
            placeholder="e.g. Cyber Crime Cell, district"
            className="mt-2 w-full rounded-md border border-[#262626] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#FFFFFF] focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] focus:outline-none"
          />
        </div>

        {error ? <ErrorNote>{error}</ErrorNote> : null}
      </div>

      {/* Downloads */}
      <div className="mt-8 border-t border-[#262626] pt-6">
        <p className="font-mono text-sm text-[#A1A1AA]">Export</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <Button
            variant="outline"
            type="button"
            onClick={() => saveText('isitascam-bank-report.txt', bankReportText())}
            className="flex-1 justify-center rounded-md border-[#06B6D4] py-3 font-mono text-sm font-medium text-[#06B6D4] hover:bg-[#06B6D4]/10"
          >
            [ Download Report for Bank ]
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => saveText('isitascam-police-report.txt', policeReportText())}
            className="flex-1 justify-center rounded-md border-[#06B6D4] py-3 font-mono text-sm font-medium text-[#06B6D4] hover:bg-[#06B6D4]/10"
          >
            [ Download Report for Police Station ]
          </Button>
        </div>
        <p className="mt-3 text-xs text-[#A1A1AA]">
          Both documents are generated on-device from the fields above. Review before you
          use them. Nothing is sent to a server and nothing is stored.
        </p>
        {exported ? (
          <p role="status" className="mt-2 font-mono text-sm text-[#06B6D4]">
            {exported}
          </p>
        ) : null}
      </div>
    </div>
  )

  return (
    <ErrorBoundary
      fellBack={
        <main className="wrap section">
          <PageHeader
            eyebrow="Module 05 &middot; Report a Scam"
            title="Something went wrong"
            lede="Your other tools still work. Please reload this page."
          />
          <p className="mt-6 text-center text-ink-soft">
            Something went wrong on this page. Your other tools still work.{' '}
            <a href="/" className="tlink">
              Reload
            </a>
          </p>
        </main>
      }
    >
      <main className="wrap section">
        <PageHeader
          eyebrow="Module 05 &middot; Report a Scam"
          title="Build your report"
          lede="Find your bank's official helpline, follow the filing guide, and prepare drafts you can share with your bank and the police."
        />

        <div className="mt-6 max-w-2xl">
          <Notice tone="warning" title="Preparing a report here does not submit it.">
            Nothing is uploaded or filed. Official complaints happen on 1930,
            cybercrime.gov.in, or at your police station &mdash; use this page to be ready
            for them.
          </Notice>
        </div>

        {/* Tab bar */}
        <div
          role="tablist"
          aria-label="Report sections"
          onKeyDown={onTabKeyDown}
          className="mt-8 flex flex-wrap gap-1 border-b border-[#262626]"
        >
          {TABS.map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                id={`tab-btn-${t.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={t.panel}
                tabIndex={active ? 0 : -1}
                ref={(el) => {
                  tabRefs.current[t.id] = el
                }}
                onClick={() => setTab(t.id)}
                className={`-mb-px border-b-2 px-4 py-3 font-mono text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                  active
                    ? 'border-[#06B6D4] text-[#06B6D4]'
                    : 'border-transparent text-[#A1A1AA] hover:text-[#FFFFFF]'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </div>

        <div className="mt-6">
          {/* All panels stay mounted so form state survives tab switches;
              inactive ones are hidden, which also keeps every tab's
              aria-controls pointing at a real element. */}
          <div hidden={tab !== 'helplines'}>{section1}</div>
          <div hidden={tab !== 'guide'}>{section2}</div>
          <div hidden={tab !== 'file'}>{section3}</div>
        </div>
      </main>
    </ErrorBoundary>
  )
}
