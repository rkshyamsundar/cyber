import { useRef } from 'react'
import { EXAMPLES } from '../lib/checker'
import useScamCheck from '../hooks/useScamCheck'
import VerdictCard from './VerdictCard'
import LinkFlags from './LinkFlags'
import { Button, LoadingBlock, ErrorNote, EmptyState } from './ui/kit'

export default function ScamCheckerTool({
  compact = false,
  emptyTitle = 'Results appear here',
  emptyBody = 'Check a message or link to see a verdict, the exact phrases that stood out, and what to do next.',
}) {
  const { text, setText, url, setUrl, result, error, loading, run } = useScamCheck()
  const textRef = useRef(null)

  async function runChecked(nextText, nextUrl) {
    const ok = await run(nextText, nextUrl)
    if (!ok && (nextText ?? text)?.trim() === '' && (nextUrl ?? url)?.trim() === '') {
      textRef.current?.focus()
    }
  }

  function runExample(ex) {
    setText(ex.text)
    setUrl(ex.url)
    runChecked(ex.text, ex.url)
  }

  return (
    <div className="panel p-5 sm:p-7">
      <div className={`grid gap-8 ${compact ? '' : 'lg:grid-cols-2'}`}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            runChecked()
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
                className="rounded-full border border-line-strong px-3.5 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-[color-mix(in_srgb,var(--ink)_8%,transparent)] disabled:opacity-60"
              >
                {ex.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="msg" className="label">
              Message text
            </label>
            <textarea
              id="msg"
              ref={textRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={compact ? 4 : 7}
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
            <label htmlFor="link" className="label">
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

          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Checking…' : 'Check now'}
          </Button>
        </form>

        <div aria-live="polite" className="min-h-[280px]">
          {loading ? (
            <LoadingBlock label="Checking your message" />
          ) : error ? (
            <ErrorNote title="Unable to determine">{error}</ErrorNote>
          ) : result ? (
            <div className="space-y-5">
              <VerdictCard result={result} compact={compact} />

              <section aria-labelledby="link-check-title" className="rounded-xl border border-line bg-surface p-5">
                <h3 id="link-check-title" className="h-sub text-ink">
                  Link check (pattern-based)
                </h3>
                <div className="mt-3">
                  <LinkFlags flags={result.link_flags} />
                </div>
              </section>

              <div className="space-y-1.5 border-t border-line pt-4 text-sm text-ink-soft">
                <p>
                  <strong className="text-ink">Note:</strong> This shows risk indicators, not a
                  guarantee. When in doubt, don&rsquo;t pay or click.
                </p>
                <p>Your message is not stored.</p>
              </div>
            </div>
          ) : (
            <EmptyState
              icon="search"
              title={emptyTitle}
              action={
                <Button to="/learn" variant="ghost" size="sm">
                  See how the checker reads messages
                </Button>
              }
            >
              {emptyBody}
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  )
}
