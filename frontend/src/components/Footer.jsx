import { Link } from 'react-router-dom'

const MODULES = [
  { to: '/scam-checker', label: 'Scam Checker' },
  { to: '/digital-arrest-trainer', label: 'Digital Arrest Trainer' },
  { to: '/app-scanner', label: 'App Safety Scanner' },
  { to: '/pause-protect', label: 'Pause & Protect' },
  { to: '/report-scam', label: 'Report a Scam' },
  { to: '/scam-radar', label: 'Scam Radar' },
  { to: '/learn', label: 'Learn & Practice' },
]

export default function Footer() {
  return (
    <footer className="border-t border-cream/12 bg-forest-deep">
      <div className="wrap section !py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-semibold text-cream">Kavach Scam Shield</p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-cream/70">
              A demo platform for spotting phishing, digital-arrest scripts and rogue apps —
              built for awareness, not as an official reporting channel.
            </p>
            <p className="mt-4 font-display text-lg italic text-cream/85">
              Trust Nothing. Verify Everything.
            </p>
          </div>

          <nav aria-label="Modules">
            <p className="meta">Modules</p>
            <ul className="mt-3 space-y-2">
              {MODULES.map((m) => (
                <li key={m.to}>
                  <Link to={m.to} className="text-[0.95rem] text-cream/75 underline-offset-4 hover:text-cream hover:underline">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="meta">Privacy &amp; limits</p>
            <ul className="mt-3 space-y-2 text-[0.95rem] text-cream/75">
              <li>
                Nothing you check is stored. Messages are scored in memory on this demo server
                and never saved.
              </li>
              <li>
                Results are rule-based risk indicators, not guarantees. When in doubt, don&rsquo;t
                pay or click.
              </li>
              <li>
                <Link to="/about" className="underline underline-offset-4 hover:text-cream">About this project</Link>
                {' · '}
                <Link to="/about#feedback" className="underline underline-offset-4 hover:text-cream">Contact &amp; feedback</Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="meta">Official reporting</p>
            <ul className="mt-3 space-y-2 text-[0.95rem] text-cream/75">
              <li>
                <a href="tel:1930" className="font-semibold text-cream underline underline-offset-4">
                  Call 1930
                </a>{' '}
                — national cyber-fraud helpline
              </li>
              <li>
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4 hover:text-cream"
                >
                  cybercrime.gov.in
                </a>{' '}
                — official reporting portal (opens in a new tab)
              </li>
              <li className="text-cream/60">
                Kavach does not submit complaints on your behalf.
              </li>
            </ul>
          </div>
        </div>

        <hr className="rule mt-12" />
        <div className="mt-6 flex flex-col gap-2 text-[0.85rem] text-cream/55 sm:flex-row sm:items-center sm:justify-between">
          <span>Kavach Scam Shield — hackathon demonstration build.</span>
          <span className="font-mono">Trust Nothing. Verify Everything.</span>
        </div>
      </div>
    </footer>
  )
}
