import { useState } from 'react'
import { Link } from 'react-router-dom'

const SCENARIOS = [
  {
    id: 'video-call',
    title: 'The “digital arrest” video call',
    blurb: 'A caller claiming to be CBI puts you on camera and says a case is registered against you.',
    steps: [
      {
        from: 'Inspector (video call)',
        line: 'This is CBI. A case is registered against you for money laundering. Stay on this call. Do not disconnect.',
        choices: [
          {
            text: 'Stay on the call and keep the camera on',
            correct: false,
            feedback: 'Staying connected keeps you isolated and stops you verifying independently. Real agencies communicate through official channels, not personal video calls.',
          },
          {
            text: 'Hang up and check the claim on the official CBI website',
            correct: true,
            feedback: 'Exactly. Real investigations are not announced over video calls. Verify through official channels first.',
          },
          {
            text: 'Ask which complainant filed the case',
            correct: false,
            feedback: 'Engaging keeps you in the conversation. Questions buy time for them, not for you — they have prepared answers.',
          },
        ],
        redFlag: 'Authority impersonation + forced isolation',
      },
      {
        from: 'Inspector (video call)',
        line: 'Do not disconnect or the warrant will be executed immediately. Keep recording until the verification is complete.',
        choices: [
          {
            text: 'Obey and stay on until they say done',
            correct: false,
            feedback: '“Do not disconnect” is a digital-arrest staple. It prevents you from calling anyone who could tell you it is fake.',
          },
          {
            text: 'Disconnect, then call your local police on their published number',
            correct: true,
            feedback: 'Correct. If a case were real, you can verify it by contacting police through published numbers yourself.',
          },
        ],
        redFlag: 'Manufactured urgency and threats',
      },
      {
        from: 'Officer (voice)',
        line: 'You must transfer ₹50,000 as a verification deposit. The amount will be refunded after the case is closed.',
        choices: [
          {
            text: 'Refuse — no government case requires a deposit over a call',
            correct: true,
            feedback: 'Right. No police or court in India demands money over a call or video chat. That single request exposes the scam.',
          },
          {
            text: 'Transfer a smaller amount to prove cooperation',
            correct: false,
            feedback: 'Any transfer is a win for them — and the “refund” never exists. Partial payments still drain real money.',
          },
        ],
        redFlag: 'Payment demand with a fake refund promise',
      },
      {
        from: 'Officer (voice)',
        line: 'This matter is confidential. Do not tell your family or bank about the call.',
        choices: [
          {
            text: 'Keep it secret as instructed',
            correct: false,
            feedback: 'Secrecy is the tactic. Scammers know that one person outside the call can break the whole script.',
          },
          {
            text: 'Tell a family member and your bank immediately',
            correct: true,
            feedback: 'Exactly — secrecy protects them, not you. Real processes are never confidential from your own family or bank.',
          },
        ],
        redFlag: 'Secrecy — “do not tell anyone”',
      },
      {
        from: 'Officer (voice)',
        line: 'Share the OTP sent to your phone so we can freeze the suspicious transactions in your account.',
        choices: [
          {
            text: 'Read out the OTP',
            correct: false,
            feedback: 'The OTP is the keys to your account. Nobody — bank, police, or court — ever needs it on a call.',
          },
          {
            text: 'Refuse and block the number',
            correct: true,
            feedback: 'Correct. Never share an OTP. Once read aloud, your money moves in seconds.',
          },
        ],
        redFlag: 'Credential request (OTP)',
      },
    ],
    outro: 'The script relied on four tricks: fake authority, urgency, isolation, and a payment or OTP demand.',
  },
  {
    id: 'customs',
    title: 'The “customs package” call',
    blurb: 'A caller says a parcel in your name has been seized and a fine must be paid today.',
    steps: [
      {
        from: 'Customs officer (call)',
        line: 'A parcel containing drugs was found in your name. You are being taken into custody unless you pay the fine now.',
        choices: [
          {
            text: 'Panic and ask how to pay immediately',
            correct: false,
            feedback: 'Fear-first storytelling is the whole design. Pause before any payment demand — seizures are handled with official notices, not phone calls.',
          },
          {
            text: 'End the call and verify through the customs department website',
            correct: true,
            feedback: 'Correct. Official notices arrive in writing through proper channels, not as payment demands on a call.',
          },
        ],
        redFlag: 'Fear + urgency before any paperwork',
      },
      {
        from: 'Customs officer (call)',
        line: 'Pay ₹15,000 in gift cards to clear the case. Cash deposit is not accepted.',
        choices: [
          {
            text: 'Buy gift cards as asked',
            correct: false,
            feedback: 'Gift cards are untraceable and irreversible — a classic scam payment. No government office accepts them.',
          },
          {
            text: 'Refuse — gift cards are never a government payment method',
            correct: true,
            feedback: 'Exactly. Gift cards, crypto, or UPI to a personal handle are red flags for any “official” demand.',
          },
        ],
        redFlag: 'Untraceable payment method',
      },
      {
        from: 'Customs officer (call)',
        line: 'Do not discuss this with anyone until it is resolved. Sign off now and wait for the next call.',
        choices: [
          {
            text: 'Stay silent and wait',
            correct: false,
            feedback: 'Waiting keeps you available for the next call, and silence stops anyone from telling you it is fake.',
          },
          {
            text: 'Tell someone and report the call',
            correct: true,
            feedback: 'Good. Talking to one trusted person or reporting at 1930 breaks their control over the situation.',
          },
        ],
        redFlag: 'Isolation — stay silent',
      },
    ],
    outro: 'Scare first, pay second, tell no one third — the order never changes.',
  },
]

function ScoreBadge({ score, total }) {
  const pct = score / total
  const label = pct === 1 ? 'Clean run' : pct >= 0.6 ? 'Solid spotting' : 'Worth another pass'
  return (
    <div className="rounded-2xl border border-cream/20 bg-cream/6 p-6 text-center">
      <p className="font-mono text-sm text-cream/70">Your score</p>
      <p className="font-display text-5xl font-semibold text-cream">
        {score}/{total}
      </p>
      <p className="mt-1 font-semibold text-amber">{label}</p>
    </div>
  )
}

export default function Trainer() {
  const [scenario, setScenario] = useState(null)
  const [stepIdx, setStepIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)

  function start(s) {
    setScenario(s)
    setStepIdx(0)
    setPicked(null)
    setScore(0)
  }

  function choose(choice, i) {
    if (picked !== null) return
    setPicked(i)
    if (choice.correct) setScore((v) => v + 1)
  }

  function next() {
    if (stepIdx + 1 >= scenario.steps.length) {
      setStepIdx(-1) // done
    } else {
      setStepIdx(stepIdx + 1)
      setPicked(null)
    }
  }

  const done = scenario && stepIdx === -1
  const step = scenario && !done ? scenario.steps[stepIdx] : null

  return (
    <main className="wrap section !py-14">
      <p className="meta">Module 02 · Digital Arrest Trainer</p>
      <h1 className="h-section mt-3">Digital Arrest Trainer</h1>
      <p className="lede mt-4 text-cream/80">
        Practise the conversation in a safe sandbox. Pick the response a scammer least wants,
        and see why each line is a red flag. Nothing here connects to a real operator.
      </p>

      {!scenario && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => start(s)}
              className="panel-dark p-7 text-left transition-[transform,border-color] duration-500 hover:-translate-y-1 hover:border-cream/40"
            >
              <span className="meta">Scenario</span>
              <h2 className="mt-2 font-display text-2xl font-semibold text-cream">{s.title}</h2>
              <p className="mt-2 text-cream/75">{s.blurb}</p>
              <span className="mt-4 inline-block font-semibold text-amber">
                {s.steps.length} steps · {s.title.includes('video') ? 'video-call script' : 'voice-call script'}
              </span>
            </button>
          ))}
        </div>
      )}

      {scenario && !done && step && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <p className="meta">
                {scenario.title} · step {stepIdx + 1} of {scenario.steps.length}
              </p>
              <button
                type="button"
                onClick={() => setScenario(null)}
                className="text-sm text-cream/70 underline underline-offset-4 hover:text-cream"
              >
                Back to scenarios
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-burgundy/70 bg-burgundy/15 p-6">
              <p className="font-mono text-sm text-cream/75">{step.from}</p>
              <p className="mt-2 font-display text-xl leading-snug text-cream italic">“{step.line}”</p>
            </div>

            <ul className="mt-5 space-y-3">
              {step.choices.map((c, i) => {
                const state =
                  picked === null
                    ? ''
                    : i === picked
                      ? c.correct
                        ? 'border-forest bg-forest/25'
                        : 'border-burgundy bg-burgundy/25'
                      : 'opacity-55'
                return (
                  <li key={c.text}>
                    <button
                      type="button"
                      disabled={picked !== null}
                      onClick={() => choose(c, i)}
                      className={`w-full rounded-xl border-2 border-cream/25 bg-cream/5 p-4 text-left font-medium text-cream transition-colors hover:border-cream/60 disabled:hover:border-cream/25 ${state}`}
                    >
                      {c.text}
                      {picked === i && (
                        <span className="mt-1 block text-sm font-normal text-cream/85">
                          {c.correct ? '✓ Correct — ' : '✗ Not quite — '}
                          {c.feedback}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>

            {picked !== null && (
              <div className="mt-5 flex items-center justify-between gap-4">
                <p className="rounded-full border border-amber/70 bg-amber/15 px-4 py-1.5 text-sm font-semibold text-amber">
                  Red flag: {step.redFlag}
                </p>
                <button type="button" onClick={next} className="btn btn-solid">
                  {stepIdx + 1 >= scenario.steps.length ? 'Finish' : 'Next step'}
                </button>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="panel-dark sticky top-24 p-6">
              <p className="meta">Score</p>
              <p className="font-display text-4xl font-semibold text-cream">
                {score}
                <span className="text-cream/50"> / {scenario.steps.length}</span>
              </p>
              <p className="mt-3 text-sm text-cream/70">
                Each step you survive is a script they use on real victims. Keep going.
              </p>
            </div>
          </aside>
        </div>
      )}

      {scenario && done && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="h-section">Scenario complete</h2>
            <p className="lede mt-4 text-cream/80">{scenario.outro}</p>
            <ul className="mt-6 space-y-2 text-cream/85">
              {scenario.steps.map((s) => (
                <li key={s.redFlag} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" aria-hidden="true" />
                  {s.redFlag}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              <button type="button" onClick={() => start(scenario)} className="btn btn-solid">
                Try again
              </button>
              <button type="button" onClick={() => setScenario(null)} className="btn btn-outline">
                Other scenarios
              </button>
              <Link to="/scam-checker" className="btn btn-outline">
                Check a real message
              </Link>
            </div>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <ScoreBadge score={score} total={scenario.steps.length} />
          </div>
        </div>
      )}
    </main>
  )
}
