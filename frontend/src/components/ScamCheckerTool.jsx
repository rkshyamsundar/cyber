import { useRef, useState } from 'react'
import { EXAMPLES } from '../lib/checker'
import { getFlags } from '../lib/flags'
import { limitText, normalizePastedText } from '../lib/urls'
import useScamCheck from '../hooks/useScamCheck'
import { isMockMode } from '../api'
import Tabs from './checker/Tabs'
import ScreenshotUpload from './checker/ScreenshotUpload'
import QrTab from './checker/QrTab'
import HistoryStrip from './checker/HistoryStrip'
import ResultPanel from './checker/ResultPanel'
import { Button, LoadingBlock, ErrorNote, EmptyState, Badge } from './ui/kit'

const timestamp = () => Date.now()

const TABS = [
  { id: 'paste', label: 'Paste Message' },
  { id: 'link', label: 'Check Link' },
  { id: 'upload', label: 'Upload Screenshot' },
]

export default function ScamCheckerTool({
  compact = false,
  emptyTitle = 'Results appear here',
  emptyBody = 'Check a message or link to see a verdict, the exact phrases that stood out, and what to do next.',
}) {
  const {
    text,
    setText,
    url,
    setUrl,
    result,
    checked,
    error,
    loading,
    run,
    retry,
    clear,
  } = useScamCheck()
  const flags = getFlags()
  const tabs = flags.qr ? [...TABS, { id: 'qr', label: 'Scan QR' }] : TABS
  const [tab, setTab] = useState('paste')
  const [lang, setLang] = useState('en')
  const [limitHit, setLimitHit] = useState(false)
  const [uploadKey, setUploadKey] = useState(0)
  const [history, setHistory] = useState([])
  const historyId = useRef(0)
  const textRef = useRef(null)

  const mockMode = isMockMode()

  function handleRecordResult(body) {
    if (!body || !flags.history) return
    historyId.current += 1
    const entry = {
      id: historyId.current,
      verdict: body.verdict,
      score: body.score,
      at: timestamp(),
    }
    setHistory((previous) => [entry, ...previous].slice(0, 5))
  }

  async function runChecked(nextText, nextUrl) {
    const body = await run(nextText, nextUrl)
    handleRecordResult(body)
    if (!body && (nextText ?? text)?.trim() === '' && (nextUrl ?? url)?.trim() === '') {
      textRef.current?.focus()
    }
  }

  async function handleRetry() {
    const body = await retry()
    handleRecordResult(body)
  }

  function runExample(ex) {
    setTab('paste')
    setText(ex.text)
    setUrl(ex.url)
    runChecked(ex.text, ex.url)
  }

  function handleClear() {
    clear()
    setLimitHit(false)
    setUploadKey((value) => value + 1)
  }

  function handlePaste(event) {
    const raw = event.clipboardData?.getData('text')
    if (raw == null) return
    event.preventDefault()
    const normalized = normalizePastedText(raw)
    const el = event.currentTarget
    const start = el.selectionStart ?? text.length
    const end = el.selectionEnd ?? start
    const next = limitText(`${text.slice(0, start)}${normalized}${text.slice(end)}`)
    setText(next.text)
    setLimitHit(next.truncated)
    requestAnimationFrame(() => {
      const position = Math.min(start + normalized.length, next.text.length)
      el.setSelectionRange?.(position, position)
    })
  }

  function onSubmit(event) {
    event.preventDefault()
    if (tab === 'link') runChecked('', url)
    else if (tab === 'paste') runChecked()
  }

  function onQrCheck(value) {
    runChecked(value, /^upi:\/\//i.test(value) ? '' : value)
  }

  const canClear = Boolean(text || url || result || error)

  return (
    <div className="panel checker-tool p-5 sm:p-7">
      <div className={`grid gap-8 ${compact ? '' : 'lg:grid-cols-2'}`}>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs tabs={tabs} active={tab} onChange={setTab} />
            {flags.hindi ? (
              <label className="flex items-center gap-2 text-sm text-ink-soft">
                <span className="meta">Result language</span>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="min-h-11 rounded-lg border border-line-strong bg-[var(--bg-deep)] px-2.5 text-sm text-ink"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी</option>
                </select>
              </label>
            ) : null}
            {mockMode && (
              <Badge tone="warning" className="font-mono text-[0.65rem]">
                Demo mode: results are sample data
              </Badge>
            )}
          </div>

          <div
            id={`checker-panel-${tab}`}
            role="tabpanel"
            aria-labelledby={`checker-tab-${tab}`}
            className="mt-4"
          >
            <form className="space-y-4" onSubmit={onSubmit}>
              {tab === 'paste' ? (
                <>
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
                      onChange={(e) => {
                        setText(e.target.value)
                        if (limitHit) setLimitHit(false)
                      }}
                      onPaste={handlePaste}
                      rows={compact ? 4 : 7}
                      maxLength={5000}
                      placeholder="Paste the SMS, WhatsApp message or email here…"
                      aria-describedby={limitHit ? 'msg-hint msg-limit' : 'msg-hint'}
                      className="field mt-1.5"
                    />
                    <p id="msg-hint" className="meta mt-1.5">
                      {text.length}/5000 characters. Your message is sent to our server for the check and is not stored.
                    </p>
                    {limitHit ? (
                      <p
                        id="msg-limit"
                        role="status"
                        className="checker-danger-text meta mt-1.5"
                      >
                        Message shortened to 5000 characters.
                      </p>
                    ) : null}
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
                </>
              ) : tab === 'link' ? (
                <div>
                  <label htmlFor="link" className="label">
                    Link to check
                  </label>
                  <input
                    id="link"
                    type="text"
                    inputMode="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="sbi-kyc.xyz/login or https://example.com"
                    className="field mt-1.5"
                  />
                  <p className="meta mt-1.5">
                    We also find links inside pasted messages automatically.
                  </p>
                </div>
              ) : tab === 'upload' ? (
                <ScreenshotUpload
                  key={uploadKey}
                  text={text}
                  setText={setText}
                  onCheck={() => runChecked()}
                  loading={loading}
                />
              ) : (
                <QrTab onCheck={onQrCheck} />
              )}

              {tab === 'paste' || tab === 'link' ? (
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Checking…' : 'Check now'}
                </Button>
              ) : null}
            </form>

            <div className="mt-3 flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                disabled={!canClear}
              >
                Clear
              </Button>
            </div>

            {flags.history ? <HistoryStrip entries={history} lang={lang} /> : null}
          </div>
        </div>

        <div className="min-h-[280px]">
          {loading ? (
            <LoadingBlock label="Checking your message" />
          ) : error ? (
            <ErrorNote title="Unable to determine">
              {error}
              <div className="mt-3">
                <Button type="button" variant="secondary" size="sm" onClick={handleRetry}>
                  Retry
                </Button>
              </div>
            </ErrorNote>
          ) : result ? (
            <ResultPanel result={result} checked={checked} compact={compact} lang={lang} />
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
