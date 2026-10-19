import { useRef, useState } from 'react'
import { checkMessage } from '../api'
import VerdictCard from './VerdictCard'

const EXAMPLES = [
  {
    label: 'Digital arrest message',
    text: 'This is CBI. A case is registered against you. Stay on the video call and transfer Rs 50,000 for verification. Do not tell anyone.',
    url: '',
  },
  {
    label: 'Fake bank SMS',
    text: 'HDFC Bank: Your account will be blocked. Share your OTP immediately. http://192.168.0.10/verify',
    url: '',
  },
  {
    label: 'Safe message',
    text: 'Your order has shipped and will arrive Thursday.',
    url: '',
  },
]

const FLAG_LABELS = {
  shortened_url: 'Uses a link shortener that hides the real destination',
  ip_host: 'The link points at a raw number address, not a real website name',
  no_https: 'The link is not secure (no https)',
  lookalike_domain: 'The website name imitates a well-known brand',
  suspicious_tld: 'The website ends in a domain often used for spam',
  punycode: 'The link contains hidden characters that disguise its name',
  excessive_subdomains: 'The link has an unusual number of sub-parts',
  at_symbol_in_url: 'The link uses @ in a way that can hide the real address',
}

function Skeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      <div className="skeleton h-8 w-2/5 rounded-lg" />
      <div className="skeleton h-4 w-full rounded" />
      <div className="skeleton h-4 w-5/6 rounded" />
      <div className="skeleton h-4 w-3/5 rounded" />
      <div className="skeleton mt-6 h-24 w-full rounded-xl" />
    </div>
  )
}

export default function ScamCheckerTool() {
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const textRef = useRef(null)

  async function run(nextText, nextUrl) {
    const t = nextText ?? text
    const u = nextUrl ?? url
    if (!t.trim() && !u.trim()) {
      setResult(null)
      setError('Paste a message or a link first, or pick an example below.')
      textRef.current?.focus()
      return
    }
    setError('')
    setLoading(true)
    try {
      const body = await checkMessage({ text: t, url: u })
      setResult(body)
    } catch (err) {
      setResult(null)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function runExample(ex) {
    setText(ex.text)
    setUrl(ex.url)
    run(ex.text, ex.url)
  }

  return (
    <div className="rounded-[24px] border border-cream/12 bg-forest-deep p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            run()
          }}
        >
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Try an example">
            <span className="meta">Try an example:</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => runExample(ex)}
                disabled={loading}
                className="rounded-full border border-cream/40 px-3.5 py-1.5 text-sm font-semibold text-cream transition-colors hover:border-cream hover:bg-cream/10 disabled:opacity-60"
              >
                {ex.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="msg" className="block text-sm font-semibold text-cream">
              Message text
            </label>
            <textarea
              id="msg"
              ref={textRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              maxLength={5000}
              placeholder="Paste the SMS, WhatsApp message or email here…"
              aria-describedby="msg-hint"
              className="field mt-1.5"
            />
            <p id="msg-hint" className="meta mt-1.5">
              {text.length}/5000 characters. Your message is not stored.
            </p>
          </div>

          <div>
            <label htmlFor="link" className="block text-sm font-semibold text-cream">
              Link (optional)
            </label>
            <input
              id="link"
              type="text"
              inputMode="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="field mt-1.5"
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-solid w-full sm:w-auto">
            {loading ? 'Checking…' : 'Check now'}
          </button>
        </form>

        <div aria-live="polite" className="min-h-[280px]">
          {loading ? (
            <Skeleton />
          ) : error ? (
            <div role="alert" className="rounded-xl border border-cream/25 bg-cream/8 p-5">
              <p className="font-display text-xl font-semibold text-cream">Unable to determine</p>
              <p className="mt-2 text-cream/85">{error}</p>
            </div>
          ) : result ? (
            <div className="space-y-5">
              <VerdictCard result={result} />

              <section aria-labelledby="link-check-title" className="rounded-xl border border-cream/20 bg-cream/6 p-5">
                <h2 id="link-check-title" className="font-display text-xl font-semibold text-cream">
                  Link check (pattern-based)
                </h2>
                {result.link_flags.length === 0 ? (
                  <p className="mt-2 text-cream/85">
                    No suspicious link patterns found in what you pasted.
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {result.link_flags.map((flag) => (
                      <li
                        key={flag}
                        className="rounded-full border border-amber bg-amber/15 px-3 py-1 text-sm font-semibold text-cream"
                        title={FLAG_LABELS[flag]}
                      >
                        {flag.replaceAll('_', ' ')}
                        <span className="block text-xs font-normal text-cream/85">
                          {FLAG_LABELS[flag]}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <div className="space-y-1.5 border-t border-cream/15 pt-4 text-sm text-cream/75">
                <p>
                  <strong className="text-cream">Note:</strong> This shows risk indicators, not a
                  guarantee. When in doubt, don&rsquo;t pay or click.
                </p>
                <p>Your message is not stored.</p>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-cream/30 bg-cream/5 p-6 text-center">
              <p className="font-display text-xl font-semibold text-cream">Results appear here</p>
              <p className="mt-2 max-w-xs text-cream/75">
                Check a message or link to see a verdict, the exact phrases that stood out, and
                what to do next.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
