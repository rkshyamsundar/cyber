import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { lookupApp } from '../../api'
import { Button, EmptyState, ErrorNote, LoadingBlock, Notice } from '../ui/kit'

const AppScanResultPanel = lazy(() => import('./AppScanResultPanel'))
const SAMPLE_QUERY = 'Super Flashlight'

export default function LookupPanel({ lang = 'en' }) {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(false)
  const controllerRef = useRef(null)

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
    }
  }, [])

  function updateQuery(value) {
    controllerRef.current?.abort()
    controllerRef.current = null
    setQuery(value)
    setResult(null)
    setError('')
    setNotFound(false)
    setLoading(false)
  }

  async function run(explicitQuery) {
    const value = (explicitQuery ?? query).trim()
    if (!value) {
      setResult(null)
      setError('Enter an app name or package name.')
      return
    }
    if (value.length > 200) {
      setResult(null)
      setError('That name is too long. Use 200 characters or fewer.')
      return
    }

    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setError('')
    setNotFound(false)
    setResult(null)

    try {
      const nextResult = await lookupApp(value, { signal: controller.signal })
      if (controller.signal.aborted) return
      setResult(nextResult)
    } catch (err) {
      if (controller.signal.aborted) return
      if (err?.code === 'not_found' || err?.code === 'APP_NOT_FOUND') {
        setNotFound(true)
        return
      }
      setError(err?.message || 'We could not check that app. Please try again.')
    } finally {
      if (controllerRef.current === controller) setLoading(false)
    }
  }

  function loadSample() {
    setQuery(SAMPLE_QUERY)
    run(SAMPLE_QUERY)
  }

  function startOver() {
    controllerRef.current?.abort()
    controllerRef.current = null
    setQuery('')
    setResult(null)
    setError('')
    setNotFound(false)
    setLoading(false)
  }

  return (
    <div className="mt-8 max-w-3xl space-y-5">
      <Notice
        tone="info"
        title={
          <>
            What this check does{' '}
            <span lang="hi" className="font-normal">
              · यह जाँच क्या करती है
            </span>
          </>
        }
      >
        A name or package lookup checks the official Google Play listing. It cannot inspect the
        copy installed on your phone, so compare the package and signer in system settings
        yourself.
        <span lang="hi" className="mt-1 block">
          नाम या पैकेज से जाँच आधिकारिक Google Play लिस्टिंग देखती है। यह आपके फ़ोन पर इंस्टॉल
          ऐप की जाँच नहीं कर सकती, इसलिए सिस्टम सेटिंग्स में पैकेज और साइनर खुद तुलना करें।
        </span>
      </Notice>

      <form
        className="card p-5 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault()
          run()
        }}
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[16rem] flex-1">
            <label htmlFor="lookup-query" className="label">
              App name or package{' '}
              <span lang="hi" className="font-normal">
                · ऐप का नाम या पैकेज
              </span>
            </label>
            <input
              id="lookup-query"
              type="text"
              value={query}
              maxLength={200}
              aria-describedby="lookup-query-hint"
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="e.g. Super Flashlight or com.example.flashlight"
              className="field mt-1.5"
            />
            <p id="lookup-query-hint" className="meta mt-1.5">
              1–200 characters · package names start with com.
              <span lang="hi" className="mt-0.5 block normal-case tracking-normal">
                1–200 अक्षर · पैकेज नाम com. से शुरू होते हैं
              </span>
            </p>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? 'Checking…' : error && query.trim() ? 'Try again' : 'Check app'}
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Button type="button" variant="secondary" size="sm" onClick={loadSample}>
            Try Super Flashlight
          </Button>
          {query || result || error ? (
            <button type="button" onClick={startOver} className="tlink text-sm">
              Start over
            </button>
          ) : null}
        </div>
      </form>

      {notFound ? (
        <Notice
          tone="warning"
          role="status"
          title={
            <>
              App not found or not installed{' '}
              <span lang="hi" className="font-normal">
                · ऐप नहीं मिला या इंस्टॉल नहीं है
              </span>
            </>
          }
        >
          We could not find this app on Google Play, so we cannot confirm whether it is installed
          or official. Check the spelling, or upload the APK to check a file you already have.
          <span lang="hi" className="mt-1 block">
            यह ऐप Google Play पर नहीं मिला, इसलिए हम पुष्टि नहीं कर सकते कि यह इंस्टॉल या
            आधिकारिक है। वर्तनी जाँचें, या अपनी फ़ाइल जाँचने के लिए APK अपलोड करें।
          </span>
        </Notice>
      ) : error ? (
        <ErrorNote
          title={
            <>
              We could not check that app{' '}
              <span lang="hi" className="font-normal">
                · यह ऐप जाँचा नहीं जा सका
              </span>
            </>
          }
        >
          {error}
          <span lang="hi" className="mt-1 block">
            नाम या पैकेज जाँचें और फिर कोशिश करें।
          </span>
        </ErrorNote>
      ) : null}

      <div aria-busy={loading}>
        {loading ? (
          <div className="space-y-3">
            <p role="status" className="text-sm text-ink-soft">
              Checking Google Play for that name or package…
              <span lang="hi" className="mt-0.5 block">
                उस नाम या पैकेज के लिए Google Play जाँचा जा रहा है…
              </span>
            </p>
            <LoadingBlock label="Checking the app" />
          </div>
        ) : null}

        {!loading && !error && !notFound && !result ? (
          <EmptyState
            icon="search"
            title={
              <>
                No app checked yet{' '}
                <span lang="hi" className="font-normal">
                  · अभी कोई ऐप जाँचा नहीं गया
                </span>
              </>
            }
          >
            Enter an app name or package name, or try the example.
            <span lang="hi" className="mt-1 block">
              ऐप का नाम या पैकेज नाम दर्ज करें, या उदाहरण आज़माएँ।
            </span>
          </EmptyState>
        ) : null}

        {result ? (
          <Suspense fallback={<LoadingBlock label="Loading the result" />}>
            <AppScanResultPanel result={result} lang={lang} />
          </Suspense>
        ) : null}
      </div>
    </div>
  )
}
