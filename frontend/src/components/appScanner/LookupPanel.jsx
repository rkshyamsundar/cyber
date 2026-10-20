import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { lookupApp } from '../../api'
import { Button, EmptyState, ErrorNote, LoadingBlock, Notice } from '../ui/kit'

const AppScanResultPanel = lazy(() => import('./AppScanResultPanel'))
const SAMPLE_QUERY = 'Super Flashlight'

export default function LookupPanel() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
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
    setResult(null)

    try {
      const nextResult = await lookupApp(value, { signal: controller.signal })
      if (controller.signal.aborted) return
      setResult(nextResult)
    } catch (err) {
      if (controller.signal.aborted) return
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
    setLoading(false)
  }

  return (
    <div className="mt-8 max-w-3xl space-y-5">
      <Notice tone="info" title="What this check does">
        A name or package lookup checks a sample catalogue. It cannot inspect the copy installed
        on your phone, so compare the package name and signer in system settings yourself.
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
              App name or package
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
            </p>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? 'Checking…' : error && query.trim() ? 'Try again' : 'Check app'}
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Button type="button" variant="secondary" size="sm" onClick={loadSample}>
            Try the Super Flashlight sample
          </Button>
          {query || result || error ? (
            <button type="button" onClick={startOver} className="tlink text-sm">
              Start over
            </button>
          ) : null}
        </div>
      </form>

      {error ? <ErrorNote title="We could not check that app">{error}</ErrorNote> : null}

      <div aria-busy={loading}>
        {loading ? (
          <div className="space-y-3">
            <p role="status" className="text-sm text-ink-soft">
              Checking the sample catalogue for that name or package…
            </p>
            <LoadingBlock label="Checking the app" />
          </div>
        ) : null}

        {!loading && !error && !result ? (
          <EmptyState icon="search" title="No app checked yet">
            Enter an app name or package name, or load the sample.
          </EmptyState>
        ) : null}

        {result ? (
          <Suspense fallback={<LoadingBlock label="Loading the result" />}>
            <AppScanResultPanel result={result} />
          </Suspense>
        ) : null}
      </div>
    </div>
  )
}
