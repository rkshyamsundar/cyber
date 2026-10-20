import { useState } from 'react'
import Tabs from '../components/checker/Tabs'
import Icon from '../components/ui/Icon'
import { Button, PageHeader, StatusPill, Notice, EmptyState, Spot } from '../components/ui/kit'
import { isMockMode } from '../api'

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

const RISK_TONE = { High: 'danger', Medium: 'warn', Low: 'ok' }

const TABS = [
  { id: 'permissions', label: 'Check permissions' },
  { id: 'upload', label: 'Upload APK' },
  { id: 'lookup', label: 'Check by name/package' },
]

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
  const [tab, setTab] = useState('permissions')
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

  function clearAll() {
    setPicked([])
    setName('')
    setResult(null)
    setError('')
  }

  return (
    <main className="wrap section">
      <PageHeader
        eyebrow="Module 03 · App Safety Scanner"
        title="App Safety Scanner"
        lede="Select the permissions an app requests and see what they actually allow — in plain words, with the combinations that turn a utility app into a risk."
      />

      <div className="mt-6 max-w-3xl">
        <Notice tone="warning" title="Demonstration analysis">
          {isMockMode()
            ? 'This demo uses sample app data for APK uploads and lookups; permission checks are computed in your browser. Results show risk indicators, not proof of safety.'
            : 'Files are used for this check only and are not stored. Results show risk indicators, not proof of safety.'}
        </Notice>
      </div>

      <div className="mt-8">
        <Tabs
          tabs={TABS}
          active={tab}
          onChange={setTab}
          label="App scanner input"
          idPrefix="app-scanner"
        />
      </div>

      <div
        id="app-scanner-panel-permissions"
        role="tabpanel"
        aria-labelledby="app-scanner-tab-permissions"
        hidden={tab !== 'permissions'}
      >
      <div className="mt-8 flex flex-wrap items-end gap-4">
        <div className="min-w-[16rem] flex-1">
          <label htmlFor="appname" className="label">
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
        <Button type="button" variant="outline" onClick={loadSample}>
          Try the Super Flashlight sample
        </Button>
      </div>

      <fieldset className="mt-8">
        <legend className="h-sub text-ink">Permissions requested</legend>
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
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[0.78rem] transition-colors ${
                  on
                    ? p.level === 'high'
                      ? 'border-[var(--danger)] bg-[var(--danger)] text-[var(--danger-ink)]'
                      : 'border-[var(--warn)] bg-[var(--warn)] text-[var(--warn-ink)]'
                    : 'border-line-strong text-ink-soft hover:border-ink hover:text-ink'
                }`}
              >
                {p.id}
                <span className={`text-[0.62rem] uppercase tracking-wider ${on ? 'opacity-85' : 'opacity-70'}`}>
                  {p.level}
                </span>
              </button>
            )
          })}
        </div>
        <p className="meta mt-3">High severity is marked in burgundy · medium in amber · tap to toggle</p>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button type="button" onClick={run}>
          Analyse permissions
        </Button>
        {picked.length > 0 ? (
          <button type="button" onClick={clearAll} className="tlink text-sm">
            Clear all
          </button>
        ) : null}
      </div>

      <div aria-live="polite" className="mt-7">
        {error ? (
          <div
            role="alert"
            className="max-w-xl rounded-xl border p-4 text-ink"
            style={{ borderColor: 'var(--danger)' }}
          >
            {error}
          </div>
        ) : null}

        {!error && !result ? (
          <div className="max-w-2xl">
            <EmptyState icon="phone" title="No analysis yet">
              Toggle the permissions the app asked for — or load the sample — then analyse.
            </EmptyState>
          </div>
        ) : null}

        {result ? (
          <Spot className="card max-w-2xl p-7">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill tone={RISK_TONE[result.risk]}>{result.risk} risk</StatusPill>
              <span className="font-mono text-sm text-ink-soft">Score {result.score}/100</span>
              <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-ink-soft">
                demonstration
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
              {name.trim() ? name.trim() : 'Selected permissions'}
            </h2>

            {result.combo ? (
              <p
                className="mt-3 rounded-xl border-l-4 p-3 text-ink-soft"
                style={{
                  borderColor: 'var(--danger)',
                  background: 'color-mix(in srgb, var(--danger) 8%, transparent)',
                }}
              >
                <strong className="text-ink">Combination rule:</strong> a simple utility asking
                for high-severity access is a classic malicious-app pattern.
              </p>
            ) : null}

            <ul className="mt-4 space-y-3">
              {result.flagged.map((p) => (
                <li key={p.id} className="flex flex-wrap items-baseline gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-mono text-[0.72rem]"
                    style={
                      p.level === 'high'
                        ? { background: 'var(--danger)', color: 'var(--danger-ink)' }
                        : { background: 'var(--warn)', color: 'var(--warn-ink)' }
                    }
                  >
                    <Icon name="alert" size={11} strokeWidth={2.4} />
                    {p.id}
                  </span>
                  <span className="text-ink-soft">{p.note}</span>
                </li>
              ))}
            </ul>

            <p className="mt-5 border-t border-line pt-4 text-ink-soft">
              {result.risk === 'High'
                ? 'Do not install, or remove it now. If you already did, check for unfamiliar accessibility or device-admin settings and change any OTP you may have exposed.'
                : result.risk === 'Medium'
                  ? 'Ask whether each permission is needed for what the app claims to do. If the reason is vague, choose an alternative.'
                  : 'Nothing alarming in the selection — still install only from the official store and read reviews.'}
            </p>
          </Spot>
        ) : null}
      </div>
      </div>

      <div
        id="app-scanner-panel-upload"
        role="tabpanel"
        aria-labelledby="app-scanner-tab-upload"
        hidden={tab !== 'upload'}
        className="mt-8 max-w-2xl"
      >
        <EmptyState icon="file" title="Upload APK">
          The APK upload panel is being built in the next step.
        </EmptyState>
      </div>

      <div
        id="app-scanner-panel-lookup"
        role="tabpanel"
        aria-labelledby="app-scanner-tab-lookup"
        hidden={tab !== 'lookup'}
        className="mt-8 max-w-2xl"
      >
        <EmptyState icon="search" title="Check by name or package">
          The name and package lookup panel is being built in the next step.
        </EmptyState>
      </div>
    </main>
  )
}
