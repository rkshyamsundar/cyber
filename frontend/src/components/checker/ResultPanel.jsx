import { memo, useMemo, useState } from 'react'
import VerdictCard from '../VerdictCard'
import LinkFlags from '../LinkFlags'
import Icon from '../ui/Icon'
import { Button, Notice } from '../ui/kit'
import {
  actionsFor,
  adviceFor,
  reasonLabel,
  verdictLabel,
} from '../../lib/i18n'
import { findUrlRanges } from '../../lib/urls'

const ACTION_ICONS = ['phone', 'alert', 'lock', 'info', 'users']

function resolveHighlights(text, result) {
  if (!text) return []
  if (Array.isArray(result.highlights) && result.highlights.length > 0) {
    return result.highlights
      .filter((h) => h && h.start >= 0 && h.end > h.start && h.end <= text.length)
      .slice(0, 20)
  }
  const ranges = findUrlRanges(text).map((r) => ({
    start: r.start,
    end: r.end,
    kind: 'link',
    label: 'Link in the message',
  }))
  for (const reason of result.reasons) {
    const evidence = String(reason.evidence || '').trim()
    if (!evidence || evidence.includes(' … ')) continue
    const index = text.toLowerCase().indexOf(evidence.toLowerCase())
    if (index < 0) continue
    const start = index
    const end = index + evidence.length
    if (ranges.some((r) => start < r.end && end > r.start)) continue
    ranges.push({ start, end, kind: 'reason', label: reason.label })
  }
  return ranges.sort((a, b) => a.start - b.start).slice(0, 20)
}

function HighlightedMessage({ text, result }) {
  const ranges = useMemo(() => resolveHighlights(text, result), [text, result])
  if (!text) return null
  if (ranges.length === 0) {
    return <p className="mt-2 whitespace-pre-wrap break-words text-ink-soft">{text}</p>
  }
  const parts = []
  let cursor = 0
  ranges.forEach((range, index) => {
    if (range.start < cursor) return
    if (range.start > cursor) parts.push(text.slice(cursor, range.start))
    const isLink = range.kind === 'link'
    parts.push(
      <mark
        key={`${range.start}-${range.end}-${index}`}
        title={range.label}
        className="rounded px-0.5 text-ink"
        style={{
          background: isLink
            ? 'color-mix(in srgb, var(--danger) 18%, transparent)'
            : 'color-mix(in srgb, var(--warn) 28%, transparent)',
          textDecoration: 'underline',
          textDecorationStyle: isLink ? 'solid' : 'dotted',
          textDecorationColor: isLink ? 'var(--danger)' : 'var(--warn)',
          textUnderlineOffset: '3px',
        }}
      >
        {isLink ? (
          <Icon
            name="external"
            size={12}
            strokeWidth={2}
            className="mr-0.5 inline align-baseline"
          />
        ) : null}
        {text.slice(range.start, range.end)}
      </mark>,
    )
    cursor = range.end
  })
  if (cursor < text.length) parts.push(text.slice(cursor))
  return <p className="mt-2 whitespace-pre-wrap break-words text-ink-soft">{parts}</p>
}

function ageLabel(days) {
  if (days === null || days === undefined) return 'Age unknown'
  if (days < 1) return 'Less than a day'
  if (days < 60) return `${Math.round(days)} day${Math.round(days) === 1 ? '' : 's'}`
  if (days < 730) return `${Math.round(days / 30)} months`
  return `${Math.round(days / 365)} years`
}

function LinkBreakdown({ urls }) {
  if (!urls || urls.length === 0) return null
  return (
    <ul className="mt-4 space-y-3">
      {urls.map((link, index) => (
        <li
          key={`${link.url}-${index}`}
          className="rounded-xl border border-line bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="break-all font-mono text-sm font-semibold text-ink">
              {link.domain}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[0.7rem] ${
                link.https ? 'checker-ok-text' : 'checker-danger-text'
              }`}
              style={{ borderColor: link.https ? 'var(--ok)' : 'var(--danger)' }}
            >
              {link.https ? 'HTTPS' : 'No HTTPS'}
            </span>
          </div>
          <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            <div>
              <dt className="meta">What it imitates</dt>
              <dd className="text-ink">{link.imitates || 'No known brand'}</dd>
            </div>
            <div>
              <dt className="meta">Domain age</dt>
              <dd className="text-ink">{ageLabel(link.domain_age_days)}</dd>
            </div>
            <div>
              <dt className="meta">Shortener / redirect</dt>
              <dd className="text-ink">
                {link.shortened
                  ? 'Shortened link'
                  : link.redirects?.length
                    ? link.redirects.join(', ')
                    : 'None seen'}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{link.reason}</p>
        </li>
      ))}
    </ul>
  )
}

function WhatToDo({ result, lang }) {
  const serious = result.verdict === 'suspicious' || result.verdict === 'scam'
  return (
    <section aria-labelledby="what-to-do-title" className="rounded-xl border border-line bg-surface p-5">
      <h3 id="what-to-do-title" className="h-sub text-ink">
        What to do now
      </h3>
      <ul className="mt-3 space-y-2.5">
        {actionsFor(lang).map((text, index) => (
          <li key={text} className="flex items-start gap-2.5 text-ink-soft">
            <span aria-hidden="true" className="mt-1 shrink-0 text-ink">
              <Icon name={ACTION_ICONS[index]} size={16} strokeWidth={2} />
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
      {serious ? (
        <div className="mt-4 flex flex-wrap gap-2.5 border-t border-line pt-4">
          <Button to="/pause-protect" variant="secondary" size="sm">
            Pause &amp; Protect
          </Button>
          <Button
            to="/report-scam"
            variant="danger"
            size="sm"
            state={{
              prefill: {
                verdict: verdictLabel(result.verdict, lang),
                score: result.score,
                signals: result.reasons.map((r) => reasonLabel(r, lang)).slice(0, 6),
              },
            }}
          >
            Report a Scam
          </Button>
        </div>
      ) : null}
    </section>
  )
}

function summaryText(result, lang = 'en') {
  const lines = [
    `IsItAScam? check result: ${verdictLabel(result.verdict, lang)} (${result.score}/100)`,
  ]
  const reasons = result.reasons
    .filter((r) => !result.link_flags.includes(r.code.toLowerCase()))
    .slice(0, 5)
  if (reasons.length > 0) {
    lines.push(lang === 'hi' ? 'कारण:' : 'Reasons:')
    reasons.forEach((r) => lines.push(`- ${reasonLabel(r, lang)}`))
  }
  const advice = adviceFor(result, lang)
  if (advice) lines.push(`${lang === 'hi' ? 'क्या करें' : 'What to do'}: ${advice}`)
  if (result.degraded) {
    lines.push('Note: Some online checks were unavailable, so this result is based on the message itself.')
  }
  return lines.join('\n')
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = value
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand?.('copy')
    document.body.removeChild(area)
    return Boolean(ok)
  }
}

function CopyReport({ result, checkedText, lang }) {
  const [copied, setCopied] = useState('')
  const [includeMessage, setIncludeMessage] = useState(false)

  async function onCopy() {
    const ok = await copyText(summaryText(result, lang))
    setCopied(ok ? 'Summary copied. It does not include your message.' : 'Could not copy. Please select the text manually.')
  }

  const reportPrefill = {
    verdict: verdictLabel(result.verdict, lang),
    score: result.score,
    signals: result.reasons.map((r) => reasonLabel(r, lang)).slice(0, 6),
    message: includeMessage ? checkedText : '',
  }

  return (
    <section aria-labelledby="share-result-title" className="rounded-xl border border-line bg-surface p-5">
      <h3 id="share-result-title" className="h-sub text-ink">
        Keep or share this result
      </h3>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <Button type="button" variant="secondary" size="sm" onClick={onCopy}>
          <Icon name="copy" size={15} strokeWidth={2} />
          Copy summary
        </Button>
        <Button
          to="/report-scam"
          variant="outline"
          size="sm"
          state={{ prefill: reportPrefill }}
        >
          Report this scam
        </Button>
      </div>
      <label className="mt-3 flex items-start gap-2 text-sm text-ink-soft">
        <input
          type="checkbox"
          checked={includeMessage}
          onChange={(e) => setIncludeMessage(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[var(--ink)]"
        />
        Include my message text when opening the report (off by default).
      </label>
      <p role="status" aria-live="polite" className="meta mt-2 min-h-4">
        {copied}
      </p>
    </section>
  )
}

function ResultPanel({ result, checked, compact = false, lang = 'en' }) {
  const checkedText = checked?.text || ''
  const reasons = Array.isArray(result?.reasons) ? result.reasons : []
  const topReason = reasons[0] ? reasonLabel(reasons[0], lang) : ''
  const announcement = `${verdictLabel(result?.verdict ?? 'safe', lang)}. Risk score ${result?.score ?? 0} out of 100. ${topReason}`

  return (
    <div className="space-y-5">
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <div className="flex items-center justify-between">
        <VerdictCard result={result} compact={compact} lang={lang} />
        {result?.aiAssisted && (
          <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-ink-soft">
            AI-assisted
          </span>
        )}
      </div>

      <section aria-labelledby="message-highlight-title" className="rounded-xl border border-line bg-surface p-5">
        <h3 id="message-highlight-title" className="h-sub text-ink">
          What stood out in your message
        </h3>
        <HighlightedMessage text={checkedText} result={result} />
        <p className="meta mt-2">Highlighted words and links are the parts that matched.</p>
      </section>

      <WhatToDo result={result} lang={lang} />

      <section aria-labelledby="link-check-title" className="rounded-xl border border-line bg-surface p-5">
        <h3 id="link-check-title" className="h-sub text-ink">
          Link check (pattern-based)
        </h3>
        <div className="mt-3">
          <LinkFlags flags={result.link_flags} lang={lang} />
        </div>
        <LinkBreakdown urls={result.urls_found} />
        {result.degraded ? (
          <div className="mt-4">
            <Notice tone="warning">
              Some online checks were unavailable, so this result is based on the message itself.
            </Notice>
          </div>
        ) : null}
      </section>

      <CopyReport result={result} checkedText={checkedText} lang={lang} />

      <div className="space-y-1.5 border-t border-line pt-4 text-sm text-ink-soft">
        <p>
          <strong className="text-ink">Note:</strong> This shows risk indicators, not a guarantee.
          When in doubt, don&rsquo;t pay or click.
        </p>
        <p>Your message is sent to our server for the check and is not stored.</p>
      </div>
    </div>
  )
}

export default memo(ResultPanel)
