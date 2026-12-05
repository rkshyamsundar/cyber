import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'

const VARIANTS = {
  primary: 'btn-primary',
  secondary: 'btn-outline',
  solid: 'btn-solid',
  danger: 'btn-danger',
  ghost: 'btn-ghost',
}

const SIZES = { sm: 'btn-sm', lg: 'btn-lg' }

export function Button({
  variant = 'primary',
  size,
  to,
  href,
  className = '',
  children,
  ...rest
}) {
  const cls = ['btn', VARIANTS[variant] || VARIANTS.primary, SIZES[size] || '', className]
    .filter(Boolean)
    .join(' ')
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  )
}

export function Eyebrow({ children, className = '' }) {
  return <p className={`meta ${className}`}>{children}</p>
}

export function PageHeader({ eyebrow, title, lede, actions, children }) {
  return (
    <header className="max-w-3xl">
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h1 className="h-section mt-3">{title}</h1>
      {lede ? <p className="lede mt-4">{lede}</p> : null}
      {actions ? <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div> : null}
      {children}
    </header>
  )
}

const STATUS_ICON = {
  ok: 'check',
  warn: 'alert',
  danger: 'alert',
  neutral: 'info',
}

export function StatusPill({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`status status-${tone} ${className}`}>
      <Icon name={STATUS_ICON[tone] || STATUS_ICON.neutral} size={14} strokeWidth={2} />
      {children}
    </span>
  )
}

const VERDICT_STATEMENT = {
  dangerous: { text: 'Do not install this.', hi: 'इसे इंस्टॉल न करें।', tone: 'danger' },
  High: { text: 'Do not install this.', hi: 'इसे इंस्टॉल न करें।', tone: 'danger' },
  suspicious: { text: 'Do not install this yet.', hi: 'अभी इंस्टॉल न करें।', tone: 'warn' },
  Medium: { text: 'Do not install this yet.', hi: 'अभी इंस्टॉल न करें।', tone: 'warn' },
  safe: { text: 'Nothing obvious found.', hi: 'कोई स्पष्ट खतरा नहीं मिला।', tone: 'ok' },
  Low: { text: 'Nothing obvious found.', hi: 'कोई स्पष्ट खतरा नहीं मिला।', tone: 'ok' },
}

const TONE_COLOR = { danger: 'var(--danger)', warn: 'var(--warn)', ok: 'var(--ok)' }

/**
 * The verdict as a sentence, not a badge: what the reader should do next,
 * in the same voice as the rest of the site.
 */
export function VerdictStatement({ verdict, score, className = '' }) {
  const v = VERDICT_STATEMENT[verdict] || VERDICT_STATEMENT.suspicious
  const accent = TONE_COLOR[v.tone]
  return (
    <div className={className}>
      <p className="h-section" style={{ color: accent }}>
        {v.text}
      </p>
      <p className="mt-2 text-sm text-ink-soft">
        <span lang="hi">{v.hi}</span>
      </p>
      <p className="mt-4 flex items-baseline gap-2 border-t border-line pt-3 font-mono text-3xl" style={{ color: accent }}>
        {score}
        <span className="text-base text-ink-faint">/100</span>
        <span className="meta ml-1">risk score</span>
      </p>
    </div>
  )
}

const NOTICE_TONE = {
  info: { border: 'var(--line-strong)', accent: 'var(--ink)', icon: 'info' },
  warning: { border: 'var(--warn)', accent: 'var(--warn)', icon: 'alert' },
  danger: { border: 'var(--danger)', accent: 'var(--danger)', icon: 'alert' },
  success: { border: 'var(--ok)', accent: 'var(--ok)', icon: 'check' },
}

export function Notice({ tone = 'info', title, children, role, className = '' }) {
  const t = NOTICE_TONE[tone] || NOTICE_TONE.info
  return (
    <div
      role={role}
      className={`rounded-xl border bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] p-4 sm:p-5 ${className}`}
      style={{ borderColor: 'var(--line-strong)', borderLeft: `4px solid ${t.border}` }}
    >
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: t.accent }}>
          <Icon name={t.icon} size={18} strokeWidth={2} />
        </span>
        <div className="min-w-0">
          {title ? <p className="font-bold text-ink">{title}</p> : null}
          <div className="text-sm leading-relaxed text-ink-soft">{children}</div>
        </div>
      </div>
    </div>
  )
}

export function EmptyState({ icon = 'search', title, children, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line-strong px-6 py-10 text-center">
      <span aria-hidden="true" className="text-ink-soft">
        <Icon name={icon} size={28} />
      </span>
      <p className="mt-3 h-sub text-ink">{title}</p>
      {children ? <p className="mt-2 max-w-sm text-sm text-ink-soft">{children}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function LoadingBlock({ label = 'Loading' }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{label}</span>
      <div className="skeleton h-7 w-2/5 rounded-md" aria-hidden="true" />
      <div className="skeleton h-4 w-full rounded" aria-hidden="true" />
      <div className="skeleton h-4 w-5/6 rounded" aria-hidden="true" />
      <div className="skeleton h-4 w-3/5 rounded" aria-hidden="true" />
      <div className="skeleton mt-5 h-24 w-full rounded-lg" aria-hidden="true" />
    </div>
  )
}

export function ErrorNote({ title = 'Something went wrong', children, className = '' }) {
  return (
    <div role="alert" className={`rounded-xl border p-5 ${className}`} style={{ borderColor: 'var(--danger)' }}>
      <p className="flex items-center gap-2 font-bold text-ink">
        <span style={{ color: 'var(--danger)' }} aria-hidden="true">
          <Icon name="alert" size={18} strokeWidth={2} />
        </span>
        {title}
      </p>
      <p className="mt-2 text-sm text-ink-soft">{children}</p>
    </div>
  )
}

const BADGE_TONE = {
  warning: 'bg-[color-mix(in_srgb,var(--warn)_18%,transparent)] text-[var(--warn)] border-[var(--warn)]',
  danger: 'bg-[color-mix(in_srgb,var(--danger)_18%,transparent)] text-[var(--danger)] border-[var(--danger)]',
  info: 'bg-[color-mix(in_srgb,var(--ink)_12%,transparent)] text-ink border-line-strong',
  ok: 'bg-[color-mix(in_srgb,var(--ok)_18%,transparent)] text-[var(--ok)] border-[var(--ok)]',
}

export function Badge({ tone = 'info', children, className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-xs ${BADGE_TONE[tone]} ${className}`}>
      {children}
    </span>
  )
}

export function Spot({ className = '', children, ...rest }) {
  const ref = useRef(null)

  function onPointerMove(e) {
    const el = ref.current
    if (!el || !window.matchMedia('(pointer: fine)').matches) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <div ref={ref} onPointerMove={onPointerMove} className={`spot ${className}`} {...rest}>
      {children}
    </div>
  )
}
