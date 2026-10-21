import { useState } from 'react'
import Tabs from '../components/checker/Tabs'
import LookupPanel from '../components/appScanner/LookupPanel'
import UploadPanel from '../components/appScanner/UploadPanel'
import Icon from '../components/ui/Icon'
import { Button, PageHeader, StatusPill, Notice, EmptyState, Spot, VerdictStatement } from '../components/ui/kit'
import { isMockMode } from '../api'
import { scorePermissions } from '../lib/appRisk'
import permissionsFile from '../data/permissions.json'

const PERMISSION_HI = new Map(
  permissionsFile.catalog.map((permission) => [
    permission.id,
    permission.what?.hi || '',
  ]),
)

const PERMISSIONS = permissionsFile.catalog.map((permission) => ({
  id: permission.id,
  level: permission.level,
  note: permission.what?.en || '',
}))

const RISK_TONE = { High: 'danger', Medium: 'warn', Low: 'ok' }
const RISK_HI = { High: 'उच्च', Medium: 'मध्यम', Low: 'कम' }

const TABS = [
  { id: 'permissions', label: 'Check permissions', labelHi: 'अनुमतियाँ जाँचें' },
  { id: 'upload', label: 'Upload APK', labelHi: 'APK अपलोड करें' },
  { id: 'lookup', label: 'Check by name/package', labelHi: 'नाम/पैकेज से जाँचें' },
]

function analyse(name, picked) {
  return scorePermissions(name, picked, PERMISSIONS)
}

export default function AppScanner() {
  const [tab, setTab] = useState('permissions')
  const [lang, setLang] = useState('en')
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
      setError(
        lang === 'hi'
          ? 'Pick at least one permission the app requests, then analyse. / कम से कम एक अनुमति चुनें, फिर विश्लेषण करें।'
          : 'Pick at least one permission the app requests, then analyse.',
      )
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
    <main className="wrap section" data-lang={lang}>
      <PageHeader
        eyebrow="Module 03 · App Safety Scanner"
        title="App Safety Scanner"
        lede={
          <>
            Select the permissions an app requests and see what they actually allow — in plain
            words, with the combinations that turn a utility app into a risk.
            <span lang="hi" className="mt-2 block">
              ऐप जिन अनुमतियों की माँग करता है उन्हें चुनें और देखें कि वे असल में क्या करने देती
              हैं — आसान भाषा में, और वे संयोजन जो साधारण ऐप को खतरे में बदल देते हैं।
            </span>
          </>
        }
      />

      <div className="mt-6 max-w-3xl">
        <Notice
          tone="info"
          title={
            <>
              How this works{' '}
              <span lang="hi" className="font-normal">
                · यह कैसे काम करता है
              </span>
            </>
          }
        >
          Permission analysis is calculated in your browser from the permissions you choose.{' '}
          {isMockMode()
            ? 'APK uploads return labelled sample data in this demo. '
            : 'Uploaded files are used for this check only and are not stored. '}
          Results show risk indicators, not proof of safety.
          <span lang="hi" className="mt-1 block">
            अनुमति का विश्लेषण आपके ब्राउज़र में आपकी चुनी अनुमतियों से होता है। नतीजे जोखिम के
            संकेत हैं, सुरक्षा का सबूत नहीं।
          </span>
        </Notice>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          tabs={TABS}
          active={tab}
          onChange={setTab}
          label="App scanner input"
          idPrefix="app-scanner"
        />
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <span className="meta">Language</span>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="min-h-11 rounded-lg border border-line-strong bg-[var(--bg-deep)] px-2.5 text-sm text-ink"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
          </select>
        </label>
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
            App name (optional) <span lang="hi" className="font-normal">· ऐप का नाम (वैकल्पिक)</span>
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
        <p className="meta mt-3">
          High severity is marked in burgundy · medium in amber · tap to toggle
          <span lang="hi" className="mt-1 block normal-case tracking-normal">
            उच्च गंभीरता गहरे लाल रंग में · मध्यम अंबर रंग में · बदलने के लिए टैप करें
          </span>
        </p>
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
            <EmptyState
              icon="phone"
              title={
                <>
                  No analysis yet{' '}
                  <span lang="hi" className="font-normal">
                    · अभी कोई विश्लेषण नहीं
                  </span>
                </>
              }
            >
              Toggle the permissions the app asked for — or load the sample — then analyse.
              <span lang="hi" className="mt-1 block">
                ऐप ने जिन अनुमतियों की माँग की है उन्हें चुनें, या नमूना लोड करें, फिर विश्लेषण
                करें।
              </span>
            </EmptyState>
          </div>
        ) : null}

        {result ? (
          <Spot className="card max-w-2xl p-7">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill tone={RISK_TONE[result.risk]}>
                {result.risk} risk{' '}
                <span lang="hi" className="font-normal normal-case tracking-normal">
                  · {RISK_HI[result.risk]} जोखिम
                </span>
              </StatusPill>
              <span className="font-mono text-sm text-ink-soft">
                Score / <span lang="hi">स्कोर</span> {result.score}/100
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
              {name.trim() ? name.trim() : 'Selected permissions'}
            </h2>

            <VerdictStatement
              verdict={result.risk}
              score={result.score}
              className="mt-6"
            />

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
                <span lang="hi" className="mt-1 block">
                  साधारण उपयोगी ऐप का उच्च-गंभीरता वाली अनुमतियाँ माँगना खतरनाक ऐप का आम पैटर्न
                  है।
                </span>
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
                  <span className="min-w-0">
                    <span className="text-ink-soft">{p.note}</span>
                    {PERMISSION_HI.get(p.id) ? (
                      <span lang="hi" className="mt-0.5 block text-sm text-ink-soft">
                        {PERMISSION_HI.get(p.id)}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-5 border-t border-line pt-4 text-ink-soft">
              {result.risk === 'High'
                ? 'Do not install, or remove it now. If you already did, check for unfamiliar accessibility or device-admin settings and change any OTP you may have exposed.'
                : result.risk === 'Medium'
                  ? 'Ask whether each permission is needed for what the app claims to do. If the reason is vague, choose an alternative.'
                  : 'Nothing alarming in the selection — still install only from the official store and read reviews.'}
              <span lang="hi" className="mt-2 block">
                {result.risk === 'High'
                  ? 'इंस्टॉल न करें, या अभी हटा दें। अगर पहले ही इंस्टॉल कर लिया है, तो अनजानी एक्सेसिबिलिटी या डिवाइस-एडमिन सेटिंग्स जाँचें और जो भी ओटीपी खुल गया हो उसे बदलें।'
                  : result.risk === 'Medium'
                    ? 'सोचें कि ऐप जो काम बताता है उसके लिए हर अनुमति ज़रूरी है या नहीं। कारण साफ़ न हो तो कोई दूसरा ऐप चुनें।'
                    : 'चुनी गई अनुमतियों में कोई बड़ी चेतावनी नहीं है — फिर भी केवल आधिकारिक स्टोर से इंस्टॉल करें और समीक्षाएँ पढ़ें।'}
              </span>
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
      >
        <UploadPanel lang={lang} />
      </div>

      <div
        id="app-scanner-panel-lookup"
        role="tabpanel"
        aria-labelledby="app-scanner-tab-lookup"
        hidden={tab !== 'lookup'}
      >
        <LookupPanel lang={lang} />
      </div>
    </main>
  )
}
