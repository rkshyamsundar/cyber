import permissionsFile from '../../data/permissions.json'
import Icon from '../ui/Icon'
import { Notice, Spot, StatusPill } from '../ui/kit'

const PERMISSION_BY_ID = new Map(
  permissionsFile.catalog.map((permission) => [permission.id, permission]),
)

const VERDICT_META = {
  safe: { label: 'Safe', tone: 'ok' },
  suspicious: { label: 'Suspicious', tone: 'warn' },
  dangerous: { label: 'Dangerous', tone: 'danger' },
}

const CHECK_META = {
  pass: { label: 'Pass', tone: 'ok' },
  warn: { label: 'Warning', tone: 'warn' },
  fail: { label: 'Fail', tone: 'danger' },
  unknown: { label: 'Unknown', tone: 'neutral' },
}

const SOURCE_LABEL = {
  upload: 'Uploaded APK',
  catalog: 'Sample catalogue',
  manual: 'Manual entry',
}

function localized(value, lang) {
  if (!value) return ''
  return value[lang] || value.en || ''
}

function shortenHash(value) {
  if (!value) return 'Unavailable'
  if (value.startsWith('demo-')) return `${value} (sample)`
  return value.length > 24 ? `${value.slice(0, 12)}…${value.slice(-8)}` : value
}

function signerText(value, sampleData) {
  if (!value) return 'Not available'
  return sampleData && value.startsWith('demo-') ? `${value} (sample)` : shortenHash(value)
}

function Advice({ result }) {
  const steps =
    result.verdict === 'dangerous'
      ? [
          'Do not install this file. Delete it.',
          'If you already installed it, uninstall it and check Accessibility and Device admin settings.',
          'If you entered codes or passwords, change them and contact your bank.',
        ]
      : result.verdict === 'suspicious'
        ? [
            'Do not install it until you can verify the package name and signer.',
            'Open the official app store listing yourself and compare the developer and package.',
            'If you already installed it, review its permissions and remove it if anything looks wrong.',
          ]
        : [
            'Install only from the official app store, even if this result looks clean.',
            'Review the permissions yourself before installing.',
            'Keep Play Protect or your phone security scan switched on.',
          ]

  return (
    <section aria-labelledby="app-next-title" className="card p-6">
      <h3 id="app-next-title" className="h-sub text-ink">
        What to do now
      </h3>
      <ul className="mt-3 space-y-2.5">
        {steps.map((step) => (
          <li key={step} className="flex items-start gap-2.5 text-ink-soft">
            <span aria-hidden="true" className="mt-1 shrink-0 text-ink">
              <Icon name="check" size={16} strokeWidth={2} />
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-line pt-4 text-sm text-ink-soft">
        <strong className="text-ink">Note:</strong> This is a risk indicator, not a
        guarantee. No check can prove an app is safe.
      </p>
    </section>
  )
}

export default function AppScanResultPanel({ result, lang = 'en' }) {
  const verdict = VERDICT_META[result.verdict] || VERDICT_META.suspicious
  const fake = result.fake_app
  const appName = result.app.name || 'Unknown app'

  return (
    <div className="space-y-5">
      <p role="status" aria-live="polite" className="sr-only">
        {verdict.label}. Risk score {result.score} out of 100. {result.summary}
      </p>

      {result.sample_data ? (
        <Notice tone="warning" title="Sample data">
          This is a demonstration result, not a real app or file. Do not use it to judge a real
          installation.
        </Notice>
      ) : null}

      <Spot className="card max-w-2xl p-7">
        <div className="flex flex-wrap items-center gap-3">
          <StatusPill tone={verdict.tone}>{verdict.label}</StatusPill>
          <span className="font-mono text-sm text-ink-soft">Score {result.score}/100</span>
          {result.needs_verification ? (
            <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-ink-soft">
              needs verification
            </span>
          ) : null}
        </div>

        <h2 className="mt-4 font-display text-2xl font-semibold text-ink">{appName}</h2>
        <p className="mt-1 font-mono text-xs text-ink-soft">
          {result.app.package_name || 'Package name not available'}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          {result.app.developer || 'Developer not available'} ·{' '}
          {SOURCE_LABEL[result.app.source] || 'Unknown source'}
        </p>
        <p className="mt-4 leading-relaxed text-ink-soft">{result.summary}</p>
      </Spot>

      {result.degraded ? (
        <Notice tone="warning">
          Some checks were unavailable. Treat this result as incomplete.
        </Notice>
      ) : null}

      {fake ? (
        <section aria-labelledby="app-fake-title" className="card p-6">
          <h3 id="app-fake-title" className="h-sub text-ink">
            Fake-app check
          </h3>
          <div className="mt-3">
            {fake.status === 'mismatch' ? (
              <Notice tone="danger" title="This app does not match the official listing">
                The package or signer is different. A lookalike app can copy the name and icon
                while running different code.
              </Notice>
            ) : fake.status === 'match' ? (
              <Notice tone="success" title="Matches the sample official listing">
                The package name and signer match this sample. A real check still needs a live
                store listing.
              </Notice>
            ) : (
              <Notice tone="warning" title="Installed copy not verified">
                We could not compare the app installed on your phone. Check the package name and
                signer in system settings yourself.
              </Notice>
            )}
          </div>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="meta">Expected package</dt>
              <dd className="break-all font-mono text-ink">
                {fake.expected_package || 'Not available'}
              </dd>
            </div>
            <div>
              <dt className="meta">Detected package</dt>
              <dd className="break-all font-mono text-ink">
                {fake.detected_package || 'Not available'}
              </dd>
            </div>
            <div>
              <dt className="meta">Expected signer</dt>
              <dd className="break-all font-mono text-ink">
                {signerText(fake.expected_signer_sha256, result.sample_data)}
              </dd>
            </div>
            <div>
              <dt className="meta">Detected signer</dt>
              <dd className="break-all font-mono text-ink">
                {signerText(fake.detected_signer_sha256, result.sample_data)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{fake.reason}</p>
        </section>
      ) : null}

      {result.checks.length > 0 ? (
        <section aria-labelledby="app-checks-title" className="card p-6">
          <h3 id="app-checks-title" className="h-sub text-ink">
            Checks
          </h3>
          <ul className="mt-3 space-y-3">
            {result.checks.map((check) => {
              const meta = CHECK_META[check.status] || CHECK_META.unknown
              return (
                <li key={check.id} className="border-t border-line pt-3 first:border-0 first:pt-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                    <span className="font-semibold text-ink">{check.label}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">{check.detail}</p>
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}

      {result.reasons.length > 0 ? (
        <section aria-labelledby="app-reasons-title" className="card p-6">
          <h3 id="app-reasons-title" className="h-sub text-ink">
            Why this verdict
          </h3>
          <ul className="mt-3 space-y-3">
            {result.reasons.map((reason) => (
              <li key={reason.code || reason.label}>
                <p className="font-semibold text-ink">{reason.label}</p>
                {reason.detail ? (
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{reason.detail}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="app-permissions-title" className="card p-6">
        <h3 id="app-permissions-title" className="h-sub text-ink">
          Permissions found
        </h3>
        {result.permissions.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            No high or medium permissions were reported in this result.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {result.permissions.map((permission) => {
              const known = PERMISSION_BY_ID.get(permission.id)
              const levelTone = permission.level === 'high' ? 'danger' : 'warn'
              return (
                <li key={permission.id} className="rounded-xl border border-line p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {known ? localized(known.label, lang) : permission.id}
                    </span>
                    <StatusPill tone={levelTone}>{permission.level}</StatusPill>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {known
                      ? localized(known.what, lang)
                      : 'No plain-language explanation is available for this permission yet.'}
                  </p>
                  {known ? (
                    <>
                      <p className="meta mt-3">Why scammers want it</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                        {localized(known.why_scammers_want_it, lang)}
                      </p>
                    </>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="app-hash-title" className="card p-6">
        <h3 id="app-hash-title" className="h-sub text-ink">
          Hash check
        </h3>
        {result.hashes ? (
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="meta">SHA-256</dt>
              <dd className="break-all font-mono text-ink">
                {shortenHash(result.hashes.sha256)}
              </dd>
            </div>
            <div>
              <dt className="meta">Result</dt>
              <dd className="text-ink">
                {result.hashes.status === 'known_malware'
                  ? 'Known malware'
                  : result.hashes.status === 'known_clean'
                    ? 'Not in the checked malware list'
                    : 'Not found or unavailable'}
              </dd>
            </div>
            <div>
              <dt className="meta">Source</dt>
              <dd className="text-ink">{result.hashes.source || 'Unknown'}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            A name or package lookup does not hash a file. Upload the APK to check a file you
            already have.
          </p>
        )}
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          A hash match is not a full virus scan. Unknown hashes are not proof of safety.
        </p>
      </section>

      <Advice result={result} />
    </div>
  )
}
