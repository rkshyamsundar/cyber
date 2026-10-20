import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, PageHeader } from '../components/ui/kit'
import Icon from '../components/ui/Icon'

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
  const state = finished ? 'Pause complete' : running ? 'Pausing…' : 'One minute, no input needed'

  return (
    <main className="wrap section">
      <PageHeader
        eyebrow="Module 04 · Pause & Protect"
        title="Pause before the payment"
        lede="Scams are built to stop you from pausing. Take sixty calm seconds here, then walk through four steps before any money moves."
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <section aria-label="Pause timer" className="lg:col-span-5">
          <div className="card p-8 text-center">
            <p className="meta">{state}</p>
            <p
              className="mt-3 font-mono text-[4.5rem] leading-none font-medium text-ink tabular-nums"
              role="timer"
              aria-live="off"
            >
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
            </p>
            <div className="mx-auto mt-5 h-2 w-full max-w-xs overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--ink)_14%,transparent)]">
              <div
                className="h-full rounded-full bg-[var(--emphasis)] transition-[width] duration-1000 ease-linear"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="mt-6 flex justify-center gap-3">
              {!running && !finished ? <Button onClick={start}>Start the 60-second pause</Button> : null}
              {running ? (
                <Button variant="outline" onClick={reset}>
                  Stop timer
                </Button>
              ) : null}
              {finished ? <Button onClick={start}>Pause again</Button> : null}
            </div>

            <p className="mt-5 min-h-[3rem] text-ink-soft">
              {finished
                ? 'You paused. Now use the four steps — nobody is waiting on the other end of a real investigation.'
                : running
                  ? 'Breathe. Nothing needs a decision this second.'
                  : 'Start when you are ready — no sound, no notifications.'}
            </p>
          </div>
        </section>

        <section aria-labelledby="calm-title" className="lg:col-span-6 lg:col-start-7">
          <h2 id="calm-title" className="h-sub text-ink">
            Four steps while you pause
          </h2>
          <ol className="mt-5 space-y-5">
            {CALM_STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 border-l-2 border-line-strong pl-4">
                <span className="font-display text-2xl font-semibold text-emphasis" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-ink">{s.title}</h3>
                  <p className="mt-1 text-ink-soft">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-7 flex items-center gap-2 text-ink-soft">
            <Icon name="info" size={17} />
            <span>
              Money already gone?{' '}
              <Link to="/report-scam" className="tlink font-semibold">
                Open the first-minutes checklist
              </Link>
              , or{' '}
              <Link to="/#emergency" className="tlink font-semibold">
                go to emergency help
              </Link>
              .
            </span>
          </p>
        </section>
      </div>
    </main>
  )
}
