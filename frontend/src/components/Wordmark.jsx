import { Link } from 'react-router-dom'

export default function Wordmark({ to = '/', className = '' }) {
  return (
    <Link
      to={to}
      aria-label="IsItAScam? home"
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <span
        aria-hidden="true"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-line-strong bg-surface text-ink"
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9.6 9.3c.2-1.3 1.2-2.1 2.5-2.1 1.4 0 2.4.9 2.4 2.2 0 1.8-2.4 1.8-2.4 3.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="12.1" cy="16.7" r="1.05" fill="currentColor" />
        </svg>
      </span>
      <span className="font-display text-[1.32rem] leading-none font-semibold tracking-tight text-ink">
        IsItAScam<span className="text-emphasis">?</span>
      </span>
    </Link>
  )
}
