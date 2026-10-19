import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const DURATION = 60

const CALM_STEPS = [
  {
    title: 'Name what is happening',
    body: 'Pressure, fear and a countdown are the tools. Feeling them does not make them true.',
  },
  {
    title: 'Stop the conversation',
    body: 'End the call or chat. You do not owe anyone an explanation while they are lying to you.',
  },
  {
    title: 'Verify on your own terms',
    body: 'Call your bank from the number on your card, or reach 1930 — never a number they gave you.',
  },
  {
    title: 'Tell one person you trust',
    body: 'Say it out loud to family or a friend. Scams lose their power the moment someone else hears them.',
  },
]

export default function PauseProtect() {
  const [left, setLeft] = useState(DURATION)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!running) return undefined
    timerRef.current = setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          clearInterval(timerRef.current)
          setRunning(false)
          setFinished(true)
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [running])

  function start() {
    setLeft(DURATION)
    setFinished(false)
    setRunning(true)
  }

  function reset() {
    clearInterval(timerRef.current)
    setRunning(false)
    setFinished(false)
    setLeft(DURATION)
  }

  const pct = ((DURATION - left) / DURATION) * 100

  return (
    <main className="wrap section !py-14">
      <p className="meta">Module 04 · Pause &amp; Protect</p>
      <h1 className="h-section mt-3">Pause before the payment</h1>
      <p className="lede mt-4 text-cream/80">
        Scams are built to stop you from pausing. Take sixty calm seconds here, then walk
        through four steps before any money moves.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section aria-label="Pause timer" className="lg:col-span-5">
          <div className="panel-dark p-8 text-center">
            <p className="meta">{finished ? 'Pause complete' : running ? 'Pausing…' : 'One minute, no input needed'}</p>
            <p
              className="mt-3 font-mono text-[4.5rem] leading-none font-medium text-cream tabular-nums"
              role="timer"
              aria-live="off"
            >
              0:{String(left).padStart(2, '0')}
            </p>
            <div className="mx-auto mt-5 h-2 w-full max-w-xs overflow-hidden rounded-full bg-cream/15">
              <div
                className="h-full rounded-full bg-amber transition-[width] duration-1000 ease-linear"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="mt-6 flex justify-center gap-3">
              {!running && !finished && (
                <button type="button" onClick={start} className="btn btn-solid">
                  Start the 60-second pause
                </button>
              )}
              {running && (
                <button type="button" onClick={reset} className="btn btn-outline">
                  Stop timer
                </button>
              )}
              {finished && (
                <button type="button" onClick={start} className="btn btn-solid">
                  Pause again
                </button>
              )}
            </div>

            <p className="mt-5 min-h-[3rem] text-cream/75">
              {finished
                ? 'You paused. Now use the four steps — nobody is waiting on the other end of a real investigation.'
                : running
                  ? 'Breathe. Nothing needs a decision this second.'
                  : 'Start when you are ready — no sound, no notifications.'}
            </p>
          </div>
        </section>

        <section aria-labelledby="calm-title" className="lg:col-span-6 lg:col-start-7">
          <h2 id="calm-title" className="font-display text-2xl font-semibold">
            Four steps while you pause
          </h2>
          <ol className="mt-5 space-y-5">
            {CALM_STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 border-l-2 border-cream/25 pl-4">
                <span className="font-display text-2xl font-semibold text-amber" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-cream">{s.title}</h3>
                  <p className="mt-1 text-cream/75">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-7 text-cream/75">
            Money already gone?{' '}
            <Link to="/report-scam" className="font-semibold underline underline-offset-4 hover:text-cream">
              Open the first-minutes checklist
            </Link>
            , or{' '}
            <Link to="/#emergency" className="font-semibold underline underline-offset-4 hover:text-cream">
              go to emergency help
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  )
}
