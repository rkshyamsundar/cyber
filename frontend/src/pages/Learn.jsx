import { useState } from 'react'

const ARTICLES = [
  {
    id: 'urgency',
    cat: 'Phishing',
    title: 'Why urgency is the first tell',
    body: [
      'Every scam you will meet is on a clock: an account closes in one hour, a warrant is ready now, a refund expires today. Real institutions work in business days and written notices, not in shouted deadlines.',
      'The practical test: stop and name the deadline out loud. If the only reason to act fast is someone else’s timer, that is the tell. Genuine banks and agencies give you time to verify through a number you already trust.',
      'Pair the pause with an independent check — call the official number from your card or the agency website, never the number in the message.',
    ],
  },
  {
    id: 'arrest',
    cat: 'Digital arrest',
    title: 'What a real agency will never ask',
    body: [
      'A “digital arrest” script puts you on camera, tells you a case is registered against you, forbids you from disconnecting, and then asks for money or an OTP. Each of those four beats is already the crime in progress.',
      'No police, CBI or customs process in India runs on a personal video call, and no case is closed by transferring a “verification deposit”. Arrests happen with warrants and local officers, not with a Zoom link.',
      'If you are ever on such a call: disconnect, then call your local police on a published number or 1930. The call ending costs you nothing — staying on costs people their savings.',
    ],
  },
  {
    id: 'apps',
    cat: 'Apps',
    title: 'Permission red flags in plain words',
    body: [
      'Permissions are capabilities: READ_SMS can see one-time codes, accessibility access can read your screen and tap for you, screen-overlay can hide a fake login over a real one.',
      'A utility app — torch, wallpaper, calculator — with any of those permissions has no honest use for them. The combination is the red flag, not any single permission alone.',
      'Install from the official store, read the permission list before first launch, and if a flashlight asks for your messages, uninstall rather than investigate.',
    ],
  },
]

const QUIZ = [
  {
    q: '“Your account will be blocked in 1 hour. Share your OTP now.” What is the right move?',
    options: [
      'Share the OTP quickly to keep the account open',
      'Ignore the message and call your bank from the number on your card',
      'Reply and ask them to prove identity first',
    ],
    answer: 1,
    why: 'No bank blocks an account for ignoring a message, and no bank ever needs your OTP. Verify on a number you already trust.',
  },
  {
    q: 'A caller says you are under “digital arrest” on video. Is this real?',
    options: [
      'Yes, if they can show an ID on camera',
      'Yes, if they mention a case number',
      'Never — no Indian agency conducts arrests over video calls',
    ],
    answer: 2,
    why: 'Digital arrest is a fabricated process. Real legal action uses warrants and in-person officers.',
  },
  {
    q: 'Which combination is a hard red flag for a flashlight app?',
    options: [
      'READ_SMS + BIND_ACCESSIBILITY_SERVICE',
      'VIBRATE + POST_NOTIFICATIONS',
      'INTERNET + BATTERY_STATS',
    ],
    answer: 0,
    why: 'Reading SMS plus accessibility access lets an app capture codes and operate your screen — a torch needs neither.',
  },
  {
    q: 'A link reads http://192.168.0.10/verify. What does that tell you?',
    options: [
      'It is a local network address being used as a website — suspicious',
      'It is faster than a normal link',
      'It proves the site is secure',
    ],
    answer: 0,
    why: 'Real sites use names and https. Raw IP addresses in links are a classic phishing marker.',
  },
  {
    q: 'Money has already gone via UPI. What is the first call?',
    options: [
      'The police station nearest to you',
      'Your bank’s fraud helpline (then 1930)',
      'The number that called you',
    ],
    answer: 1,
    why: 'The first minutes belong to the bank — they can freeze or recall. Then report on 1930 or cybercrime.gov.in.',
  },
]

function badgeFor(score, total) {
  const pct = score / total
  if (pct === 1) return { title: 'Pattern spotter', note: 'Full marks — you read scripts like a manual.' }
  if (pct >= 0.8) return { title: 'Sharp eyes', note: 'One slip from a clean run. Skim the guides again.' }
  if (pct >= 0.6) return { title: 'Getting there', note: 'The core tells are landing. Repeat the quiz after the guides.' }
  return { title: 'Start with the guides', note: 'Read the three articles above, then come back — the quiz follows them closely.' }
}

export default function Learn() {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const step = QUIZ[idx]
  const badge = badgeFor(score, QUIZ.length)

  function choose(i) {
    if (picked !== null) return
    setPicked(i)
    if (i === step.answer) setScore((v) => v + 1)
  }

  function next() {
    if (idx + 1 >= QUIZ.length) {
      setDone(true)
    } else {
      setIdx(idx + 1)
      setPicked(null)
    }
  }

  function restart() {
    setIdx(0)
    setPicked(null)
    setScore(0)
    setDone(false)
  }

  return (
    <main className="wrap section !py-14">
      <p className="meta">Module 07 · Learn &amp; Practice</p>
      <h1 className="h-section mt-3">Learn the script, then beat it</h1>
      <p className="lede mt-4 text-cream/80">
        Three short reads and one quiz. The questions come straight from the patterns the
        Scam Checker looks for — so the lesson and the tool agree.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <nav aria-label="Articles" className="lg:col-span-3">
          <ul className="space-y-2 border-l border-cream/20 pl-4 lg:sticky lg:top-24">
            {ARTICLES.map((a) => (
              <li key={a.id}>
                <a
                  href={`#${a.id}`}
                  className="block py-1 text-cream/70 transition-colors hover:text-cream"
                >
                  <span className="meta block">{a.cat}</span>
                  <span className="text-sm font-semibold">{a.title}</span>
                </a>
              </li>
            ))}
            <li>
              <a href="#quiz" className="block py-1 text-amber transition-colors hover:text-cream">
                <span className="meta block">Practice</span>
                <span className="text-sm font-semibold">The 5-question quiz</span>
              </a>
            </li>
          </ul>
        </nav>

        <div className="lg:col-span-8 lg:col-start-5">
          {ARTICLES.map((a) => (
            <article key={a.id} id={a.id} className="border-t border-cream/20 py-9 first:border-t-0 first:pt-0">
              <p className="meta">{a.cat}</p>
              <h2 className="mt-2 font-display text-3xl font-medium">{a.title}</h2>
              <div className="mt-4 space-y-4 text-cream/80" style={{ maxWidth: '62ch' }}>
                {a.body.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
            </article>
          ))}

          <section id="quiz" className="mt-6 scroll-mt-24 border-t border-cream/20 pt-9">
            <p className="meta">Practice</p>
            <h2 className="mt-2 font-display text-3xl font-medium">Quiz</h2>

            {!done ? (
              <div className="panel-dark mt-5 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <p className="meta">
                    Question {idx + 1} of {QUIZ.length}
                  </p>
                  <p className="font-mono text-sm text-cream/70">Score {score}</p>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream/15">
                  <div
                    className="h-full rounded-full bg-amber transition-[width] duration-500"
                    style={{ width: `${((idx + (picked !== null ? 1 : 0)) / QUIZ.length) * 100}%` }}
                  />
                </div>

                <h3 className="mt-5 text-xl font-semibold text-cream">{step.q}</h3>
                <ul className="mt-4 space-y-3">
                  {step.options.map((o, i) => {
                    const state =
                      picked === null
                        ? ''
                        : i === picked
                          ? i === step.answer
                            ? 'border-forest bg-forest/30'
                            : 'border-burgundy bg-burgundy/25'
                          : i === step.answer
                            ? 'border-forest/70'
                            : 'opacity-55'
                    return (
                      <li key={o}>
                        <button
                          type="button"
                          disabled={picked !== null}
                          onClick={() => choose(i)}
                          className={`w-full rounded-xl border-2 border-cream/25 bg-cream/5 p-3.5 text-left text-cream transition-colors hover:border-cream/60 disabled:hover:border-cream/25 ${state}`}
                        >
                          {o}
                        </button>
                      </li>
                    )
                  })}
                </ul>

                {picked !== null && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <p className="max-w-xl text-cream/80">
                      <strong className={picked === step.answer ? 'text-amber' : 'text-burgundy'}>
                        {picked === step.answer ? 'Correct. ' : 'Not quite. '}
                      </strong>
                      {step.why}
                    </p>
                    <button type="button" onClick={next} className="btn btn-solid">
                      {idx + 1 >= QUIZ.length ? 'See result' : 'Next question'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="panel-dark mt-5 p-8 text-center">
                <p className="font-display text-6xl font-semibold text-cream">
                  {score}
                  <span className="text-cream/50">/{QUIZ.length}</span>
                </p>
                <p className="mt-3 font-display text-2xl font-medium text-amber">{badge.title}</p>
                <p className="mx-auto mt-2 max-w-md text-cream/75">{badge.note}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={restart} className="btn btn-solid">
                    Retake the quiz
                  </button>
                  <a href="#urgency" className="btn btn-outline">
                    Back to the guides
                  </a>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
