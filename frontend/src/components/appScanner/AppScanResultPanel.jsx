import permissionsFile from '../../data/permissions.json'
import Icon from '../ui/Icon'
import { Notice, Spot, StatusPill, VerdictStatement } from '../ui/kit'

const PERMISSION_BY_ID = new Map(
  permissionsFile.catalog.map((permission) => [permission.id, permission]),
)

const VERDICT_META = {
  safe: { label: 'Safe', hi: 'सुरक्षित', tone: 'ok' },
  suspicious: { label: 'Suspicious', hi: 'संदिग्ध', tone: 'warn' },
  dangerous: { label: 'Dangerous', hi: 'खतरनाक', tone: 'danger' },
}

const CHECK_META = {
  pass: { label: 'Pass', hi: 'उत्तीर्ण', tone: 'ok' },
  warn: { label: 'Warning', hi: 'चेतावनी', tone: 'warn' },
  fail: { label: 'Fail', hi: 'विफल', tone: 'danger' },
  unknown: { label: 'Unknown', hi: 'अज्ञात', tone: 'neutral' },
}

const SOURCE_LABEL = {
  upload: { en: 'Uploaded APK', hi: 'अपलोड की गई APK' },
  catalog: { en: 'App catalogue', hi: 'ऐप सूची' },
  manual: { en: 'Manual entry', hi: 'मैन्युअल प्रविष्टि' },
}

const SUMMARY_HI = {
  safe: 'इस नमूने में कोई स्पष्ट खतरा नहीं मिला, लेकिन यह सुरक्षा की गारंटी नहीं है।',
  suspicious: 'यह परिणाम सत्यापित नहीं है। इंस्टॉल करने से पहले पैकेज और साइनर जाँचें।',
  dangerous: 'यह फ़ाइल खतरनाक संकेत दिखाती है। इसे इंस्टॉल न करें।',
}

const LEVEL_HI = { high: 'उच्च', medium: 'मध्यम' }

const FAKE_HI = {
  mismatch: 'पैकेज या साइनर आधिकारिक लिस्टिंग से अलग है। नाम और आइकन की नकल करने वाला ऐप अलग कोड चला सकता है।',
  match: 'पैकेज और साइनर इस नमूने से मेल खाते हैं। असली जाँच के लिए लाइव स्टोर लिस्टिंग ज़रूरी है।',
  unverified: 'फ़ोन पर इंस्टॉल ऐप की तुलना नहीं हो सकी। सिस्टम सेटिंग्स में पैकेज और साइनर खुद जाँचें।',
}

function Hi({ children, className = '' }) {
  return (
    <span lang="hi" className={`font-normal ${className}`}>
      {children}
    </span>
  )
}

function SectionTitle({ id, en, hi }) {
  return (
    <h3 id={id} className="h-sub text-ink">
      {en} <Hi className="text-ink-soft">· {hi}</Hi>
    </h3>
  )
}

function localized(value, lang) {
  if (!value) return ''
  return value[lang] || value.en || ''
}

function bilingual(en, hi, lang) {
  return lang === 'hi' ? `${en} / ${hi}` : en
}

function shortenHash(value, lang) {
  if (!value) return bilingual('Unavailable', 'उपलब्ध नहीं', lang)
  if (value.startsWith('demo-')) return `${value} (sample)`
  return value.length > 24 ? `${value.slice(0, 12)}…${value.slice(-8)}` : value
}

function signerText(value, sampleData, lang) {
  if (!value) return bilingual('Not available', 'उपलब्ध नहीं', lang)
  return sampleData && value.startsWith('demo-')
    ? `${value} (sample)`
    : shortenHash(value, lang)
}

const LOOKUP_PRESENCE = {
  mismatch: {
    tone: 'danger',
    en: 'Fake or lookalike app',
    hi: 'नकली या मिलता-जुलता ऐप',
    detailEn: 'This app does not match the official listing. Treat it as a different app.',
    detailHi: 'यह ऐप आधिकारिक लिस्टिंग से मेल नहीं खाता। इसे अलग ऐप मानें।',
  },
  match: {
    tone: 'ok',
    en: 'Official app',
    hi: 'आधिकारिक ऐप',
    detailEn:
      'The package name and signer match the official listing. Install it only from the official store.',
    detailHi:
      'पैकेज नाम और साइनर आधिकारिक लिस्टिंग से मेल खाते हैं। इसे केवल आधिकारिक स्टोर से इंस्टॉल करें।',
  },
  unverified: {
    tone: 'warn',
    en: 'Official listing found',
    hi: 'आधिकारिक लिस्टिंग मिली',
    detailEn:
      'We found the official listing in the app catalogue. Installed copy not verified — compare the package name in Settings yourself.',
    detailHi:
      'हमें ऐप सूची में आधिकारिक लिस्टिंग मिली। इंस्टॉल कॉपी सत्यापित नहीं है — सेटिंग्स में पैकेज नाम खुद तुलना करें।',
  },
}

const LOOKUP_ACTION = {
  safe: {
    tone: 'ok',
    en: 'Safe to install from the official store',
    hi: 'आधिकारिक स्टोर से इंस्टॉल करना सुरक्षित लगता है',
    detailEn: 'No obvious problems were found. No check can guarantee that an app is safe.',
    detailHi: 'कोई स्पष्ट समस्या नहीं मिली। कोई भी जाँच पूरी सुरक्षा की गारंटी नहीं देती।',
  },
  suspicious: {
    tone: 'warn',
    en: 'Suspicious — do not install until verified',
    hi: 'संदिग्ध — सत्यापित होने तक इंस्टॉल न करें',
    detailEn: 'We could not confirm that this app is official. Check the official store listing first.',
    detailHi: 'हम पुष्टि नहीं कर सके कि यह ऐप आधिकारिक है। पहले आधिकारिक स्टोर लिस्टिंग जाँचें।',
  },
  dangerous: {
    tone: 'danger',
    en: 'Dangerous — do not install',
    hi: 'खतरनाक — इंस्टॉल न करें',
    detailEn: 'Remove it if it is already installed.',
    detailHi: 'अगर यह पहले से इंस्टॉल है तो इसे हटा दें।',
  },
}

function VerdictStep({ id, titleEn, titleHi, children }) {
  return (
    <section aria-labelledby={id} className="rounded-xl border border-line p-4">
      <h3 id={id} className="h-sub text-ink">
        {titleEn} <Hi>· {titleHi}</Hi>
      </h3>
      <div className="mt-2">{children}</div>
    </section>
  )
}

function LookupVerdict({ result }) {
  const presence = LOOKUP_PRESENCE[result.fake_app?.status] || LOOKUP_PRESENCE.unverified
  const action = LOOKUP_ACTION[result.verdict] || LOOKUP_ACTION.suspicious

  return (
    <div className="mt-5 space-y-3">
      <VerdictStep
        id="lookup-official-title"
        titleEn="1 · Is this the official app?"
        titleHi="क्या यह आधिकारिक ऐप है?"
      >
        <StatusPill tone={presence.tone}>
          {presence.en} <Hi className="normal-case tracking-normal">· {presence.hi}</Hi>
        </StatusPill>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {presence.detailEn}
          <Hi className="mt-1 block">{presence.detailHi}</Hi>
        </p>
      </VerdictStep>

      <VerdictStep
        id="lookup-install-title"
        titleEn="2 · Can you install it?"
        titleHi="क्या इसे इंस्टॉल कर सकते हैं?"
      >
        <StatusPill tone={action.tone}>
          {action.en} <Hi className="normal-case tracking-normal">· {action.hi}</Hi>
        </StatusPill>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {action.detailEn}
          <Hi className="mt-1 block">{action.detailHi}</Hi>
        </p>
      </VerdictStep>

      {result.reasons.length > 0 ? (
        <section
          aria-labelledby="lookup-why-title"
          className="rounded-xl border border-line p-4"
        >
          <h3 id="lookup-why-title" className="h-sub text-ink">
            3 · Why this verdict <Hi>· यह नतीजा क्यों</Hi>
          </h3>
          <ul className="mt-2 space-y-2">
            {result.reasons.map((reason) => (
              <li key={reason.code || reason.label}>
                <p className="font-semibold text-ink">{reason.label}</p>
                {reason.detail ? (
                  <p className="text-sm leading-relaxed text-ink-soft">{reason.detail}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

function Advice({ result, lang }) {
  const steps =
    result.verdict === 'dangerous'
      ? [
          {
            en: 'Do not install this file. Delete it.',
            hi: 'इस फ़ाइल को इंस्टॉल न करें। इसे हटा दें।',
          },
          {
            en: 'If you already installed it, uninstall it and check Accessibility and Device admin settings.',
            hi: 'अगर आपने इसे पहले ही इंस्टॉल कर लिया है, तो इसे अनइंस्टॉल करें और एक्सेसिबिलिटी व डिवाइस एडमिन सेटिंग्स जाँचें।',
          },
          {
            en: 'If you entered codes or passwords, change them and contact your bank.',
            hi: 'अगर आपने कोड या पासवर्ड दर्ज किए हैं, तो उन्हें बदलें और अपने बैंक से संपर्क करें।',
          },
        ]
      : result.verdict === 'suspicious'
        ? [
            {
              en: 'Do not install it until you can verify the package name and signer.',
              hi: 'जब तक पैकेज का नाम और साइनर सत्यापित न हो, इसे इंस्टॉल न करें।',
            },
            {
              en: 'Open the official app store listing yourself and compare the developer and package.',
              hi: 'आधिकारिक ऐप स्टोर लिस्टिंग खुद खोलें और डेवलपर व पैकेज की तुलना करें।',
            },
            {
              en: 'If you already installed it, review its permissions and remove it if anything looks wrong.',
              hi: 'अगर पहले ही इंस्टॉल कर लिया है, तो इसकी अनुमतियाँ जाँचें और कुछ गलत लगे तो हटा दें।',
            },
          ]
        : [
            {
              en: 'Install only from the official app store, even if this result looks clean.',
              hi: 'नतीजा साफ़ दिखे तब भी केवल आधिकारिक ऐप स्टोर से इंस्टॉल करें।',
            },
            {
              en: 'Review the permissions yourself before installing.',
              hi: 'इंस्टॉल करने से पहले अनुमतियाँ खुद जाँचें।',
            },
            {
              en: 'Keep Play Protect or your phone security scan switched on.',
              hi: 'Play Protect या फ़ोन का सुरक्षा स्कैन चालू रखें।',
            },
          ]

  return (
    <section aria-labelledby="app-next-title" className="card p-6">
      <SectionTitle id="app-next-title" en="What to do now" hi="अब क्या करें" />
      <ul className="mt-3 space-y-2.5">
        {steps.map((step) => (
          <li key={step.en} className="flex items-start gap-2.5 text-ink-soft">
            <span aria-hidden="true" className="mt-1 shrink-0 text-ink">
              <Icon name="check" size={16} strokeWidth={2} />
            </span>
            <span className="min-w-0">
              <span className="block">{step.en}</span>
              <Hi className="mt-0.5 block text-sm text-ink-soft">{step.hi}</Hi>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-line pt-4 text-sm text-ink-soft">
        <strong className="text-ink">
          {lang === 'hi' ? 'Note / ध्यान दें:' : 'Note:'}
        </strong>{' '}
        This is a risk indicator, not a
        guarantee. No check can prove an app is safe.
        <Hi className="mt-1 block">
          यह जोखिम का संकेत है, गारंटी नहीं। कोई भी जाँच किसी ऐप को पूरी तरह सुरक्षित साबित नहीं
          कर सकती।
        </Hi>
      </p>
    </section>
  )
}

export default function AppScanResultPanel({ result, lang = 'en' }) {
  const verdict = VERDICT_META[result.verdict] || VERDICT_META.suspicious
  const fake = result.fake_app
  const isLookup = result.mode === 'lookup'
  const appName = result.app.name || bilingual('Unknown app', 'अज्ञात ऐप', lang)
  const source = SOURCE_LABEL[result.app.source] || {
    en: 'Unknown source',
    hi: 'अज्ञात स्रोत',
  }

  return (
    <div className="space-y-5">
      <p role="status" aria-live="polite" className="sr-only">
        Result: {verdict.label}, {verdict.hi}. Risk score {result.score} out of 100.{' '}
        {result.summary}
      </p>

      {result.sample_data ? (
        <Notice
          tone="warning"
          title={
            <>
              Sample data <Hi>· नमूना डेटा</Hi>
            </>
          }
        >
          This is a demonstration result, not a real app or file. Do not use it to judge a real
          installation.
          <Hi className="mt-1 block">
            यह केवल प्रदर्शन के लिए है, किसी असली ऐप या फ़ाइल के बारे में नहीं। इससे किसी असली
            इंस्टॉलेशन को न आँकें।
          </Hi>
        </Notice>
      ) : null}

      <Spot className="card max-w-2xl p-7">
        <div className="flex flex-wrap items-center gap-3">
          {isLookup ? null : (
            <StatusPill tone={verdict.tone}>
              {verdict.label} <Hi className="normal-case tracking-normal">· {verdict.hi}</Hi>
            </StatusPill>
          )}
          <span className="font-mono text-sm text-ink-soft">
            Score / <Hi>स्कोर</Hi> {result.score}/100
          </span>
          {!isLookup && result.needs_verification ? (
            <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-ink-soft">
              needs verification <Hi className="normal-case tracking-normal">· सत्यापन बाकी</Hi>
            </span>
          ) : null}
        </div>

        <h2 className="mt-4 font-display text-2xl font-semibold text-ink">{appName}</h2>
        <p className="mt-1 font-mono text-xs text-ink-soft">
          {result.app.package_name ||
            bilingual('Package name not available', 'पैकेज नाम उपलब्ध नहीं', lang)}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          {result.app.developer ||
            bilingual('Developer not available', 'डेवलपर उपलब्ध नहीं', lang)}{' '}
          · {source.en} <Hi>· {source.hi}</Hi>
        </p>
        {isLookup ? (
          <LookupVerdict result={result} />
        ) : (
          <>
            <VerdictStatement verdict={result.verdict} score={result.score} className="mt-6" />
            <p className="mt-4 leading-relaxed text-ink-soft">{result.summary}</p>
            <Hi className="mt-2 block leading-relaxed text-ink-soft">
              {SUMMARY_HI[result.verdict] || SUMMARY_HI.suspicious}
            </Hi>
          </>
        )}
      </Spot>

      {result.degraded ? (
        <Notice tone="warning" title="Some checks were unavailable">
          Treat this result as incomplete.
          <Hi className="mt-1 block">
            कुछ जाँचें उपलब्ध नहीं थीं। इस परिणाम को अधूरा मानें।
          </Hi>
        </Notice>
      ) : null}

      {!isLookup && fake ? (
        <section aria-labelledby="app-fake-title" className="card p-6">
          <SectionTitle id="app-fake-title" en="Fake-app check" hi="नकली ऐप जाँच" />
          <div className="mt-3">
            {fake.status === 'mismatch' ? (
              <Notice
                tone="danger"
                title={
                  <>
                    This app does not match the official listing{' '}
                    <Hi>· यह ऐप आधिकारिक लिस्टिंग से मेल नहीं खाता</Hi>
                  </>
                }
              >
                The package or signer is different. A lookalike app can copy the name and icon
                while running different code.
              </Notice>
            ) : fake.status === 'match' ? (
              <Notice
                tone="success"
                title={
                  <>
                    Matches the sample official listing{' '}
                    <Hi>· नमूना आधिकारिक लिस्टिंग से मेल खाता है</Hi>
                  </>
                }
              >
                The package name and signer match this sample. A real check still needs a live
                store listing.
              </Notice>
            ) : (
              <Notice
                tone="warning"
                title={
                  <>
                    Installed copy not verified <Hi>· इंस्टॉल किया गया ऐप सत्यापित नहीं है</Hi>
                  </>
                }
              >
                We could not compare the app installed on your phone. Check the package name and
                signer in system settings yourself.
              </Notice>
            )}
          </div>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="meta">
                Expected package <Hi>· अपेक्षित पैकेज</Hi>
              </dt>
              <dd className="break-all font-mono text-ink">
                {fake.expected_package || bilingual('Not available', 'उपलब्ध नहीं', lang)}
              </dd>
            </div>
            <div>
              <dt className="meta">
                Detected package <Hi>· पाया गया पैकेज</Hi>
              </dt>
              <dd className="break-all font-mono text-ink">
                {fake.detected_package || bilingual('Not available', 'उपलब्ध नहीं', lang)}
              </dd>
            </div>
            <div>
              <dt className="meta">
                Expected signer <Hi>· अपेक्षित साइनर</Hi>
              </dt>
              <dd className="break-all font-mono text-ink">
                {signerText(fake.expected_signer_sha256, result.sample_data, lang)}
              </dd>
            </div>
            <div>
              <dt className="meta">
                Detected signer <Hi>· पाया गया साइनर</Hi>
              </dt>
              <dd className="break-all font-mono text-ink">
                {signerText(fake.detected_signer_sha256, result.sample_data, lang)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{fake.reason}</p>
          <Hi className="mt-1 block text-sm leading-relaxed text-ink-soft">
            {FAKE_HI[fake.status] || FAKE_HI.unverified}
          </Hi>
        </section>
      ) : null}

      {result.checks.length > 0 ? (
        <section aria-labelledby="app-checks-title" className="card p-6">
          <SectionTitle id="app-checks-title" en="Checks" hi="जाँचें" />
          <ul className="mt-3 space-y-3">
            {result.checks.map((check) => {
              const meta = CHECK_META[check.status] || CHECK_META.unknown
              return (
                <li key={check.id} className="border-t border-line pt-3 first:border-0 first:pt-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusPill tone={meta.tone}>
                      {meta.label}{' '}
                      <Hi className="normal-case tracking-normal">· {meta.hi}</Hi>
                    </StatusPill>
                    <span className="font-semibold text-ink">{check.label}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">{check.detail}</p>
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}

      {!isLookup && result.reasons.length > 0 ? (
        <section aria-labelledby="app-reasons-title" className="card p-6">
          <SectionTitle id="app-reasons-title" en="Why this verdict" hi="यह नतीजा क्यों" />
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
        <SectionTitle
          id="app-permissions-title"
          en="Permissions found"
          hi="मिली अनुमतियाँ"
        />
        {result.permissions.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            No high or medium permissions were reported in this result.
            <Hi className="mt-1 block">
              इस परिणाम में कोई उच्च या मध्यम अनुमति नहीं मिली।
            </Hi>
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
                      {known ? localized(known.label, 'en') : permission.id}
                      {known ? (
                        <Hi className="ml-1 text-ink-soft">
                          · {localized(known.label, 'hi')}
                        </Hi>
                      ) : null}
                    </span>
                    <StatusPill tone={levelTone}>
                      {permission.level}{' '}
                      <Hi className="normal-case tracking-normal">
                        · {LEVEL_HI[permission.level]}
                      </Hi>
                    </StatusPill>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {known
                      ? localized(known.what, 'en')
                      : 'No plain-language explanation is available for this permission yet.'}
                  </p>
                  <Hi className="mt-1 block text-sm leading-relaxed text-ink-soft">
                    {known
                      ? localized(known.what, 'hi')
                      : 'इस अनुमति के लिए अभी सरल हिंदी जानकारी उपलब्ध नहीं है।'}
                  </Hi>
                  {known ? (
                    <>
                      <p className="meta mt-3">
                        Why scammers want it <Hi>· घोटालेबाज़ क्यों चाहते हैं</Hi>
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                        {localized(known.why_scammers_want_it, 'en')}
                      </p>
                      <Hi className="mt-1 block text-sm leading-relaxed text-ink-soft">
                        {localized(known.why_scammers_want_it, 'hi')}
                      </Hi>
                    </>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="app-hash-title" className="card p-6">
        <SectionTitle id="app-hash-title" en="Hash check" hi="हैश जाँच" />
        {result.hashes ? (
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="meta">SHA-256</dt>
              <dd className="break-all font-mono text-ink">
                {shortenHash(result.hashes.sha256, lang)}
              </dd>
            </div>
            <div>
              <dt className="meta">
                Result <Hi>· नतीजा</Hi>
              </dt>
              <dd className="text-ink">
                {result.hashes.status === 'known_malware'
                  ? bilingual('Known malware', 'ज्ञात मैलवेयर', lang)
                  : result.hashes.status === 'known_clean'
                    ? bilingual(
                        'Not in the checked malware list',
                        'जाँची गई मैलवेयर सूची में नहीं',
                        lang,
                      )
                    : bilingual('Not found or unavailable', 'नहीं मिला या उपलब्ध नहीं', lang)}
              </dd>
            </div>
            <div>
              <dt className="meta">
                Source <Hi>· स्रोत</Hi>
              </dt>
              <dd className="text-ink">{result.hashes.source || bilingual('Unknown', 'अज्ञात', lang)}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            A name or package lookup does not hash a file. Upload the APK to check a file you
            already have.
            <Hi className="mt-1 block">
              नाम या पैकेज से जाँच करने पर फ़ाइल का हैश नहीं बनता। अपनी फ़ाइल जाँचने के लिए APK
              अपलोड करें।
            </Hi>
          </p>
        )}
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          A hash match is not a full virus scan. Unknown hashes are not proof of safety.
          <Hi className="mt-1 block">
            हैश का मिलना पूरा वायरस स्कैन नहीं है। अनजाना हैश सुरक्षा का सबूत नहीं है।
          </Hi>
        </p>
      </section>

      {isLookup ? null : <Advice result={result} lang={lang} />}
    </div>
  )
}
