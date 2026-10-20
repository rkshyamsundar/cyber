import { useState } from 'react'
import { useSimpleMode } from '../context/SimpleModeContext'


import { Button, PageHeader, Notice } from '../components/ui/kit'
import portalGuide from '../data/portalGuide'

const STEP_COUNT = 11

function getScamTypeConfig(scamType) {
  const configs = {
    upi_bank_fraud: {
      title: 'UPI / Bank fraud',
      category: portalGuide.scamTypes.upi_bank_fraud.category,
      hints: portalGuide.scamTypes.upi_bank_fraud.hints,
    },
    digital_arrest: {
      title: 'Digital arrest',
      category: portalGuide.scamTypes.digital_arrest.category,
      hints: portalGuide.scamTypes.digital_arrest.hints,
    },
    phishing_fake_link: {
      title: 'Phishing / fake link',
      category: portalGuide.scamTypes.phishing_fake_link.category,
      hints: portalGuide.scamTypes.phishing_fake_link.hints,
    },
    malicious_app: {
      title: 'Malicious app',
      category: portalGuide.scamTypes.malicious_app.category,
      hints: portalGuide.scamTypes.malicious_app.hints,
    },
    investment_job_loan_scam: {
      title: 'Investment / job / loan scam',
      category: portalGuide.scamTypes.investment_job_loan_scam.category,
      hints: portalGuide.scamTypes.investment_job_loan_scam.hints,
    },
    other: {
      title: 'Other',
      category: portalGuide.scamTypes.other.category,
      hints: portalGuide.scamTypes.other.hints,
    },
  }
  return configs[scamType] || configs.other
}

export default function Step3Guide() {
  const [scamType, setScamType] = useState('upi_bank_fraud')
  const [step, setStep] = useState(1)
  const [showPortal, setShowPortal] = useState(false)
  const [acknowledgement, setAcknowledgement] = useState('')
  const { simpleMode } = useSimpleMode()

  const scamConfig = getScamTypeConfig(scamType)

  const steps = [
    {
      number: 1,
      title: 'Get ready',
      body: 'Have ready the mobile number that receives OTPs, an email address if you have one (the portal asks for a login ID, preferably an email), the transaction details (date, time, amount, UTR/transaction ID, bank/app), the scammer\'s details (phone numbers, links, UPI IDs, handles), and your evidence files (screenshots, chat exports, PDF bank statements) with a note about the portal\'s per-file size limit.',
      why: 'Having everything prepared before you start prevents delays and ensures you don\'t miss critical information halfway through.',
    },
    {
      number: 2,
      title: 'Open the official site',
      body: 'Open cybercrime.gov.in in your browser. Always verify the URL — scammers use lookalike domains.',
      why: 'The official government portal is the only trusted place to file a cybercrime complaint.',
    },
    {
      number: 3,
      title: 'Click File a Complaint',
      body: 'On the portal homepage, click “File a Complaint” and accept the terms and conditions.',
      why: 'This opens the complaint filing interface; skipping this step means the form is not accessible.',
    },
    {
      number: 4,
      title: 'Choose the report option',
      body: 'Select the financial/other cybercrime option — not the women/child option, unless it applies.',
      why: 'The wrong category delays your report and may route it to the wrong authority.',
    },
    {
      number: 5,
      title: 'Register or log in with your mobile number',
      body: 'The portal sends an OTP to YOUR phone. Type it only on the official site yourself. Nobody helping you should ever ask for it.',
      why: 'The OTP is proof you are the account holder; never share it with anyone, even if they claim to be from the bank or police.',
    },
    {
      number: 6,
      title: 'Choose the matching category and subcategory',
      body: 'Use the scam-type picker guidance above. Select the category and subcategory that best match your situation.',
      why: 'Tailored hints appear here based on your scam type, helping you fill the form correctly.',
    },
    {
      number: 7,
      title: 'Fill incident, suspect and complainant details',
      body: 'Use the “copy-ready answers” panel below to copy each value. Double-check every field before moving on.',
      why: 'Accurate details ensure your report is complete and can be acted on by the authorities.',
    },
    {
      number: 8,
      title: 'Attach your evidence',
      body: 'Attach your evidence; check file sizes against the portal\'s per-file limit. Supported types include screenshots, chat exports, and PDF bank statements.',
      why: 'Evidence supports your report and helps the investigation; too-large files will be rejected.',
    },
    {
      number: 9,
      title: 'Preview and submit',
      body: 'Review the entire form. When ready, click “Submit”. The portal will give you an acknowledgement number.',
      why: 'Submitting finalises your report; the acknowledgement number is your tracking ID.',
    },
    {
      number: 10,
      title: 'Write down the acknowledgement number',
      body: 'The portal gives you an acknowledgement number. Write it down and save it here. It is your tracking ID and goes on the bank and police forms.',
      why: 'You will need this number for follow-up with your bank, the police, or the income-tax department.',
    },
    {
      number: 11,
      title: 'Come back to Step 4 for your bank and police documents',
      body: 'After filing, return to Kavach Step 4 to upload your bank and police documents, and complete the full recovery flow.',
      why: 'Having all documents in one place makes police follow-up and bank claims smoother.',
    },
  ]

  const copyReadyAnswers = {
    incidentDate: '',
    incidentTime: '',
    amount: '',
    bankApp: '',
    scammerIdentifiers: '',
    description: '',
  }

  function handleStepClick(direction) {
    const newStep = Math.max(1, Math.min(STEP_COUNT, step + direction))
    setStep(newStep)
  }

  function handleSkipGuide() {
    setShowPortal(true)
  }


  function handleAcknowledge() {
    // Mark step as done - just update state or could persist
    setAcknowledgement((ack) => {
      const separator = ack ? '\n' : ''
      return ack + separator + 'Acknowledgement noted'
    })
  }

  const isLastStep = step === STEP_COUNT
  const isFirstStep = step === 1
  const progress = ((step - 1) / (STEP_COUNT - 1)) * 100

  return (
    <main className="wrap section">
      <PageHeader
        eyebrow="Step 3 · File on the government portal"
        title="File a cybercrime complaint"
        lede="Follow the step-by-step guide below. The “Open portal” button appears after the guide so you know exactly what to do."
      />

      <div className="mt-6">
        {/* Scam-type picker */}
        <div className="mb-6 rounded-2xl border border-line bg-surface p-4">
          <p className="meta text-sm text-ink-soft">3.1 What kind of scam is it?</p>
          <h3 className="text-xl font-semibold text-ink mb-3">{scamConfig.title}</h3>
          <p className="text-ink-soft mb-4">
            This choice tailors the guide hints and category/subcategory options below.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {['upi_bank_fraud', 'digital_arrest', 'phishing_fake_link', 'malicious_app', 'investment_job_loan_scam', 'other'].map((type) => {
              const isActive = scamType === type
              const config = getScamTypeConfig(type)
              return (
                <Button
                  key={type}
                  variant={isActive ? 'solid' : 'outline'}
                  type="button"
                  onClick={() => setScamType(type)}
                  className="w-full py-2.5 text-sm"
                >
                  {config.title}
                </Button>
              )
            })}
          </div>

          {scamConfig.hints?.length > 0 && (
            <div className="mt-4 p-3 rounded border border-line-strong bg-[color-mix(in_srgb,var(--emphasis)_3%,transparent)] text-sm text-ink-soft">
              <strong>Guidance for this type:</strong>
              <ul className="mt-1 space-y-1">
                {scamConfig.hints.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Step-by-step guide */}
        <div className="mt-8 space-y-4">
          {steps.map((s) => (
            <div
              key={s.number}
              role="region"
              aria-labelledby={`step-${s.number}-title`}
              className={`border rounded-2xl border-line bg-surface p-5 ${
                step >= s.number ? '' : 'opacity-50'
              }`}
            >
              <h3 id={`step-${s.number}-title`} className="font-display text-lg font-medium text-ink mb-3">
                Step {s.number} of {STEP_COUNT}: {s.title}
              </h3>
              <p className="text-ink-soft">{s.body}</p>
              <p className="text-[var(--emphasis)] text-xs mt-2">{s.why}</p>
            </div>
          ))}

          {/* Progress indicator */}
          <div className="mt-6">
            <div className="w-full bg-[color-mix(in_srgb,var(--ink)_12%,transparent)] rounded-full h-2">
              <div
                className={`h-full rounded-full bg-[var(--emphasis)] transition-width duration-300 ease-out ${
                  step >= STEP_COUNT ? 'width:100%' : `width: ${progress}%`
                }`}
                aria-valuemin="0"
                aria-valuemax={STEP_COUNT - 1}
                aria-valuenow={step - 1}
                aria-label={`Step ${step} of ${STEP_COUNT}`}
              />
            </div>
            <p className="mt-2 text-xs text-ink-soft flex justify-between">
              <span>{step} of {STEP_COUNT}</span>
              <span>{isLastStep ? 'Ready for portal' : 'Step ' + step}</span>
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            type="button"
            onClick={() => handleStepClick(-1)}
            disabled={isFirstStep}
          >
            Got it / Previous
          </Button>
          {isLastStep ? (
            <Button
              variant="solid"
              type="button"
              onClick={() => handleSkipGuide()}
            >
              I know how, skip to the portal
            </Button>
          ) : (
            <Button variant="solid" type="button" onClick={() => handleStepClick(1)}>
              Got it / Next
            </Button>
          )}
        </div>

        {/* "Why can't Kavach open the form directly?" expandable */}
        <details className="mt-8 rounded-2xl border border-line bg-surface p-6" disabled={simpleMode}>
          <summary className="cursor-pointer text-lg font-semibold text-ink">
            Why can't Kavach open the form directly?
          </summary>
          <p className="mt-3 text-ink-soft">
            The government site needs a mobile OTP login before the form opens, so we cannot
            jump straight in, and Kavach cannot file for you. You must complete the OTP
            verification on the official portal yourself.
          </p>
        </details>

        {/* Portal button - shown after guide or via skip */}
        {showPortal || step === STEP_COUNT ? (
          <div className="mt-8">
            <Notice
              tone="info"
              title={portalGuide.button.openPortalNeedsVerification}
            >
              {portalGuide.button.openPortal}
            </Notice>
            <a
              href={portalGuide.baseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 block w-full rounded-2xl border border-emphasis bg-emphasis px-5 py-3 text-center text-sm font-semibold text-bg animate-pulse"
            >
              Open cybercrime.gov.in
            </a>
          </div>
        ) : null}

        {/* Copy-ready answers panel (visible after step 7 or always) */}
        <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
          <p className="meta text-sm text-ink-soft">Copy-ready answers</p>
          <h3 className="text-xl font-semibold text-ink mb-4">Incident details</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="incident-date" className="block text-sm text-ink-soft mb-1">
                Incident date
              </label>
              <input
                id="incident-date"
                type="date"
                className="w-full rounded-md border border-line-strong px-3 py-2 focus:ring-2 focus:ring-emphasis focus-outline-none"
                value={copyReadyAnswers.incidentDate}
                onChange={(e) => {
                  setCopyReadyAnswers((c) => ({ ...c, incidentDate: e.target.value }))
                }}
              />
            </div>
            <div>
              <label htmlFor="incident-time" className="block text-sm text-ink-soft mb-1">
                Incident time
              </label>
              <input
                id="incident-time"
                type="time"
                className="w-full rounded-md border border-line-strong px-3 py-2 focus:ring-2 focus:ring-emphasis focus-outline-none"
                value={copyReadyAnswers.incidentTime}
                onChange={(e) => {
                  setCopyReadyAnswers((c) => ({ ...c, incidentTime: e.target.value }))
                }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="amount" className="block text-sm text-ink-soft mb-1">
                Amount lost (₹, optional)
              </label>
              <input
                id="amount"
                type="number"
                min="0"
                className="w-full rounded-md border border-line-strong px-3 py-2 focus:ring-2 focus:ring-emphasis focus-outline-none"
                value={copyReadyAnswers.amount}
                onChange={(e) => {
                  setCopyReadyAnswers((c) => ({ ...c, amount: e.target.value }))
                }}
              />
            </div>
            <div>
              <label htmlFor="bank-app" className="block text-sm text-ink-soft mb-1">
                Bank or app involved
              </label>
              <input
                id="bank-app"
                type="text"
                className="w-full rounded-md border border-line-strong px-3 py-2 focus:ring-2 focus:ring-emphasis focus-outline-none"
                value={copyReadyAnswers.bankApp}
                onChange={(e) => {
                  setCopyReadyAnswers((c) => ({ ...c, bankApp: e.target.value }))
                }}
              />
            </div>
          </div>
          <div>
            <label htmlFor="scammer-identifiers" className="block text-sm text-ink-soft mb-1">
              Scammer identifiers (phone numbers, UPI IDs, handles)
            </label>
            <textarea
              id="scammer-identifiers"
              rows={3}
              className="w-full rounded-md border border-line-strong px-3 py-2 focus:ring-2 focus:ring-emphasis focus-outline-none resize-none"
              value={copyReadyAnswers.scammerIdentifiers}
              onChange={(e) => {
                setCopyReadyAnswers((c) => ({ ...c, scammerIdentifiers: e.target.value }))
              }}
              placeholder="e.g. +91 98xxxxxxxx, scam@okaxis, https://sbi-kyc.xyz/login"
              aria-label="Scammer identifiers"
            ></textarea>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm text-ink-soft mb-1">
              Description of what happened
            </label>
            <textarea
              id="description"
              rows={4}
              className="w-full rounded-md border border-line-strong px-3 py-2 focus:ring-2 focus:ring-emphasis focus-outline-none resize-none"
              value={copyReadyAnswers.description}
              onChange={(e) => {
                setCopyReadyAnswers((c) => ({ ...c, description: e.target.value }))
              }}
              aria-label="Description of incident"
            ></textarea>
          </div>
        </div>

        {/* Evidence checklist */}
        <div className="mt-8 grid grid-cols-2 gap-4 text-sm text-ink-soft">
          <strong>Evidence checklist</strong>
          <ul className="mt-2 space-y-1">
            <li className="flex items-start gap-2">
              <svg
                className="mt-1 shrink-0 text-ink-soft"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="3" y1="9" x2="21" y2="12" />
                <line x1="9" y1="12" x2="15" y2="12" />
              </svg>
              <span>Screenshots of messages or calls</span>
            </li>
            <li className="flex items-start gap-2">
              <svg
                className="mt-1 shrink-0 text-ink-soft"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y12="6" x2="12" y2="12" />
                <line x1="9" y12="6" x2="3" y18="6" />
                <line x1="21" y12="6" x2="15" y18="6" />
                <line x1="9" y18="6" x2="3" y24="6" />
                <line x1="21" y18="6" x2="15" y24="6" />
              </svg>
              <span>Call log (numbers, times)</span>
            </li>
            <li className="flex items-start gap-2">
              <svg
                className="mt-1 shrink-0 text-ink-soft"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y12="6" x2="12" y2="12" />
                <line x1="9" y12="6" x2="3" y18="6" />
                <line x1="21" y12="6" x2="15" y18="6" />
              </svg>
              <span>Transaction reference / UPI ID</span>
            </li>
            <li className="flex items-start gap-2">
              <svg
                className="mt-1 shrink-0 text-ink-soft"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="16 8 12 12 8 8" />
              </svg>
              <span>Suspicious links</span>
            </li>
            <li className="flex items-start gap-2">
              <svg
                className="mt-1 shrink-0 text-ink-soft"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="3" y1="9" x2="21" y2="12" />
                <line x1="9" y2="20" x2="15" y="20" />
                <line x1="15" y1="20" x2="21" y2="20" />
              </svg>
              <span>Chat history export</span>
            </li>
          </ul>
        </div>

        {/* Acknowledgement number field */}
        <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
          <p className="meta text-sm text-ink-soft">Acknowledgement number</p>
          <h3 className="text-font-display text-lg font-medium text-ink mb-3">
            Acknowledgement number from portal
          </h3>
          <input
            type="text"
            value={acknowledgement}
            onChange={(e) => setAcknowledgement(e.target.value)}
            className="w-full rounded-md border border-line-strong px-3 py-2 focus:ring-2 focus:ring-emphasis focus-outline-none"
            aria-label="Acknowledgement number from cybercrime.gov.in"
            placeholder="e.g. C1234567890123"
          />
          <Button
            variant="outline"
            type="button"
            onClick={handleAcknowledge}
            className="mt-3 w-full"
          >
            Mark this step done
          </Button>
          <p className="mt-3 text-xs text-ink-soft">
            This tracks your place in the flow. You can come back to Step 4 anytime.
          </p>
        </div>
      </div>
    </main>
  )
}