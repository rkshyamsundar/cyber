import { useState } from 'react'

const PERMISSIONS = [
  { id: 'READ_SMS', level: 'high', note: 'Can read incoming messages, including one-time codes.' },
  { id: 'RECEIVE_SMS', level: 'high', note: 'Intercepts messages before you see them.' },
  { id: 'BIND_ACCESSIBILITY_SERVICE', level: 'high', note: 'Can read your screen and tap for you.' },
  { id: 'BIND_DEVICE_ADMIN', level: 'high', note: 'Device-owner level control — rarely justified.' },
  { id: 'SYSTEM_ALERT_WINDOW', level: 'high', note: 'Can draw fake login screens over real apps.' },
  { id: 'REQUEST_INSTALL_PACKAGES', level: 'high', note: 'Can install other apps without asking again.' },
  { id: 'READ_CONTACTS', level: 'medium', note: 'Harvests your contact list for later targeting.' },
  { id: 'READ_CALL_LOG', level: 'medium', note: 'Sees who you call and when.' },
  { id: 'RECORD_AUDIO', level: 'medium', note: 'Microphone access with no clear need for a utility app.' },
  { id: 'CAMERA', level: 'medium', note: 'Camera access — check whether the feature needs it.' },
  { id: 'ACCESS_FINE_LOCATION', level: 'medium', note: 'Precise location tracking.' },
]

const UTILITY_WORDS = /flashlight|torch|wallpaper|calculator|ringtone|voice recorder/i

function analyse(name, picked) {
  const flagged = PERMISSIONS.filter((p) => picked.includes(p.id))
  const high = flagged.filter((p) => p.level === 'high').length
  const medium = flagged.length - high
  let score = Math.min(100, high * 25 + medium * 10)
  const combo = high > 0 && UTILITY_WORDS.test(name)
  if (combo) score = Math.min(100, score + 20)
  const risk = score >= 60 ? 'High' : score >= 30 ? 'Medium' : 'Low'
  return { flagged, high, medium, score, risk, combo }
}

export default function AppScanner() {
  const [name, setName] = useState('')
  const [picked, setPicked] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function toggle(id) {
    setPicked((v) => (v.includes(id) ? v.filter((p) => p !== id) : [...v, id]))
    setResult(null)
  }

  function run() {
    if (picked.length === 0) {
      setResult(null)
      setError('Pick at least one permission the app requests, then analyse.')
      return
    }
    setError('')
    setResult(analyse(name, picked))
  }

  function loadSample() {
    setName('Super Flashlight')
    setPicked(['READ_SMS', 'BIND_ACCESSIBILITY_SERVICE'])
    setError('')
    setResult(analyse('Super Flashlight', ['READ_SMS', 'BIND_ACCESSIBILITY_SERVICE']))
  }

  return (
    <main className="wrap section !py-14">
      <p className="meta">Module 03 · App Safety Scanner</p>
      <h1 className="h-section mt-3">App Safety Scanner</h1>
      <p className="lede mt-4 text-cream/80">
        Select the permissions an app requests and see what they actually allow — in plain
        words, with the combinations that turn a utility app into a risk.
      </p>

      <div role="note" className="mt-6 rounded-2xl border-l-[6px] border-l-amber border border-cream/15 bg-cream/6 p-5 text-cream/85">
        <strong className="text-cream">Demonstration analysis.</strong> This build has no APK
        upload or package-lookup backend. The verdict below is computed from the permissions you
        select, using the same risk design as the project — not from a real app listing.
      </div>

      <div className="mt-8 flex flex-wrap items-end gap-4">
        <div className="min-w-[16rem] flex-1">
          <label htmlFor="appname" className="block text-sm font-semibold">
            App name (optional)
          </label>
          <input
            id="appname"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setResult(null)
            }}
            placeholder="e.g. Super Flashlight"
            className="field mt-1.5"
          />
        </div>
        <button type="button" onClick={loadSample} className="btn btn-outline">
          Try the Super Flashlight sample
        </button>
      </div>

      <fieldset className="mt-7">
        <legend className="font-display text-xl font-semibold">Permissions requested</legend>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {PERMISSIONS.map((p) => {
            const on = picked.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                aria-pressed={on}
                title={p.note}
                className={`rounded-full border px-4 py-2 font-mono text-[0.78rem] transition-colors ${
                  on
                    ? p.level === 'high'
                      ? 'border-burgundy bg-burgundy text-cream'
                      : 'border-amber bg-amber text-forest'
                    : 'border-cream/35 text-cream/75 hover:border-cream'
                }`}
              >
                {p.id}
              </button>
            )
          })}
        </div>
        <p className="meta mt-3">Burgundy = high severity · amber = medium · tap to toggle</p>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="button" onClick={run} className="btn btn-solid">
          Analyse permissions
        </button>
        {picked.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setPicked([])
              setName('')
              setResult(null)
              setError('')
            }}
            className="text-sm text-cream/70 underline underline-offset-4 hover:text-cream"
          >
            Clear all
          </button>
        )}
      </div>

      <div aria-live="polite" className="mt-7">
        {error && (
          <p role="alert" className="max-w-xl rounded-xl border border-cream/25 bg-cream/8 p-4 text-cream">
            {error}
          </p>
        )}

        {!error && !result && (
          <div className="max-w-2xl rounded-[20px] border border-dashed border-cream/30 p-6">
            <p className="font-display text-xl font-semibold text-cream">No analysis yet</p>
            <p className="mt-2 text-cream/70">
              Toggle the permissions the app asked for — or load the sample — then analyse.
            </p>
          </div>
        )}

        {result && (
          <article className="card-light max-w-2xl p-7">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-4 py-1 text-sm font-bold uppercase tracking-wide ${
                  result.risk === 'High'
                    ? 'bg-burgundy text-cream'
                    : result.risk === 'Medium'
                      ? 'bg-amber text-forest'
                      : 'bg-forest text-cream'
                }`}
              >
                {result.risk} risk
              </span>
              <span className="font-mono text-sm text-forest/70">Score {result.score}/100</span>
              <span className="rounded-full border border-forest/40 px-3 py-1 font-mono text-[0.7rem] text-forest/70">
                demonstration
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-semibold text-forest">
              {name.trim() ? name.trim() : 'Selected permissions'}
            </h2>

            {result.combo && (
              <p className="mt-3 rounded-xl border-l-4 border-l-burgundy border border-forest/15 bg-cream p-3 text-forest/85">
                <strong>Combination rule:</strong> a simple utility asking for high-severity
                access is a classic malicious-app pattern.
              </p>
            )}

            <ul className="mt-4 space-y-3">
              {result.flagged.map((p) => (
                <li key={p.id} className="flex flex-wrap items-baseline gap-2">
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[0.72rem] ${
                      p.level === 'high' ? 'bg-burgundy text-cream' : 'bg-amber text-forest'
                    }`}
                  >
                    {p.id}
                  </span>
                  <span className="text-forest/80">{p.note}</span>
                </li>
              ))}
            </ul>

            <p className="mt-5 border-t border-forest/15 pt-4 text-forest/75">
              {result.risk === 'High'
                ? 'Do not install, or remove it now. If you already did, check for unfamiliar accessibility or device-admin settings and change any OTP you may have exposed.'
                : result.risk === 'Medium'
                  ? 'Ask whether each permission is needed for what the app claims to do. If the reason is vague, choose an alternative.'
                  : 'Nothing alarming in the selection — still install only from the official store and read reviews.'}
            </p>
          </article>
        )}
      </div>
    </main>
  )
}
