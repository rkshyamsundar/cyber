import { Link } from 'react-router-dom'
import Wordmark from './Wordmark'
import Icon from './ui/Icon'
import { Button } from './ui/kit'

const MODULES = [
  { to: '/scam-checker', label: 'Scam Checker' },
  { to: '/digital-arrest-trainer', label: 'Digital Arrest Trainer' },
  { to: '/app-scanner', label: 'App Safety Scanner' },
  { to: '/pause-protect', label: 'Pause & Protect' },
  { to: '/report-scam', label: 'Report a Scam' },
  { to: '/scam-radar', label: 'Scam Radar' },
  { to: '/learn', label: 'Awareness Hub' },
]

export default function Footer() {
  return (
    <footer className="border-t border-line bg-[var(--bg-deep)]">
      <div className="band-inverse border-b border-line">
        <div className="wrap flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="meta">If money has already moved</p>
            <p className="mt-1 font-display text-xl font-semibold text-ink">
              Call your bank first, then report on 1930.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="tel:1930" variant="solid" size="sm">
              Call 1930
            </Button>
            <Button
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              variant="secondary"
              size="sm"
            >
              cybercrime.gov.in
              <Icon name="external" size={15} />
            </Button>
          </div>
        </div>
      </div>

      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-12">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-ink-soft">
            Check suspicious messages, links and digital interactions before they cost you money.
            Rule-based risk indicators, plain-language next steps, nothing stored.
          </p>
          <p className="mt-4 font-display text-lg italic text-ink">
            Trust Nothing. Verify Everything.
          </p>
        </div>

        <nav aria-label="Modules">
          <p className="meta">Modules</p>
          <ul className="mt-3 space-y-2">
            {MODULES.map((m) => (
              <li key={m.to}>
                <Link to={m.to} className="text-[0.94rem] text-ink-soft transition-colors hover:text-ink">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="meta">Reporting &amp; limits</p>
          <ul className="mt-3 space-y-3 text-[0.9rem] leading-relaxed text-ink-soft">
            <li>
              <a href="tel:1930" className="font-bold text-ink underline underline-offset-4">
                Call 1930
              </a>{' '}
              — national cyber-fraud helpline.
            </li>
            <li>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-ink underline underline-offset-4"
              >
                cybercrime.gov.in
              </a>{' '}
              — official reporting portal (opens in a new tab).
            </li>
            <li>
              IsItAScam? prepares you to act. It does not submit complaints or contact authorities
              on your behalf.
            </li>
            <li>
              Results are risk indicators, not guarantees. When in doubt, don&rsquo;t pay or click.
            </li>
            <li>
              <Link to="/about" className="text-ink underline underline-offset-4">
                About this project
              </Link>
              {' · '}
              <Link to="/about#feedback" className="text-ink underline underline-offset-4">
                Feedback
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="wrap flex flex-col gap-2 border-t border-line py-5 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <span>IsItAScam? — demonstration build, not an official reporting channel.</span>
        <span className="font-mono tracking-wide">Trust Nothing. Verify Everything.</span>
      </div>
    </footer>
  )
}
