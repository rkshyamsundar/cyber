import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { isMockMode, scanApk } from '../../api'
import { formatFileSize, validateApkFile } from '../../lib/apkFile'
import Icon from '../ui/Icon'
import { Button, EmptyState, ErrorNote, LoadingBlock, Notice } from '../ui/kit'

const AppScanResultPanel = lazy(() => import('./AppScanResultPanel'))

export default function UploadPanel() {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)
  const controllerRef = useRef(null)

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
    }
  }, [])

  function choose(nextFile) {
    controllerRef.current?.abort()
    controllerRef.current = null
    setLoading(false)
    setResult(null)

    if (!nextFile) return
    const problem = validateApkFile(nextFile)
    if (problem) {
      setFile(null)
      setError(problem)
      return
    }

    setFile(nextFile)
    setError('')
  }

  function onDrop(event) {
    event.preventDefault()
    setDragging(false)
    const files = event.dataTransfer?.files
    if (files?.length > 1) {
      setFile(null)
      setResult(null)
      setError('Choose one APK at a time.')
      return
    }
    choose(files?.[0])
  }

  async function analyse() {
    if (!file || loading) return

    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const nextResult = await scanApk(file, { signal: controller.signal })
      if (controller.signal.aborted) return
      setResult(nextResult)
    } catch (err) {
      if (controller.signal.aborted) return
      setError(err?.message || 'We could not check that APK. Please try again.')
    } finally {
      if (controllerRef.current === controller) setLoading(false)
    }
  }

  function startOver() {
    controllerRef.current?.abort()
    controllerRef.current = null
    setFile(null)
    setResult(null)
    setError('')
    setLoading(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="mt-8 max-w-3xl space-y-5">
      <Notice tone="info" title="What this check does">
        {isMockMode()
          ? 'Demo mode returns labelled sample data and does not upload your file.'
          : 'The file is sent only for this check and is not stored.'}{' '}
        It reads package, signer, permissions and a hash when available. It is not a full virus
        scan.
      </Notice>

      <div
        role="group"
        aria-label="APK upload"
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className="rounded-xl border border-dashed p-5 text-center transition-colors"
        style={{
          borderColor: dragging ? 'var(--ink)' : 'var(--line-strong)',
          background: dragging
            ? 'color-mix(in srgb, var(--ink) 6%, transparent)'
            : 'transparent',
        }}
      >
        <input
          ref={inputRef}
          id="apk-file"
          type="file"
          accept=".apk,application/vnd.android.package-archive,application/octet-stream"
          aria-label="Upload an APK"
          aria-describedby="apk-file-hint"
          className="sr-only"
          onChange={(event) => {
            choose(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <span aria-hidden="true" className="mx-auto block w-fit text-ink-soft">
          <Icon name="file" size={26} />
        </span>
        <p className="mt-1.5 text-sm text-ink-soft">
          Drag a single APK here, or choose a file up to 50 MB.
        </p>
        <p id="apk-file-hint" className="meta mt-1">
          .apk only · XAPK and split APKs are not supported
        </p>
        <div className="mt-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            {file ? 'Choose another APK' : 'Choose APK'}
          </Button>
        </div>
      </div>

      {file ? (
        <div className="rounded-xl border border-line bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] p-4">
          <p className="break-all font-mono text-sm font-semibold text-ink">{file.name}</p>
          <p className="meta mt-1">
            {formatFileSize(file.size)} · ready to check
          </p>
        </div>
      ) : null}

      {error ? <ErrorNote title="We could not check that APK">{error}</ErrorNote> : null}

      <div className="flex flex-wrap items-center gap-4">
        <Button type="button" onClick={analyse} disabled={!file || loading}>
          {loading ? 'Checking…' : error && file ? 'Try again' : 'Analyse APK'}
        </Button>
        {file || result || error ? (
          <button type="button" onClick={startOver} className="tlink text-sm">
            Start over
          </button>
        ) : null}
      </div>

      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div className="space-y-3">
            <p role="status" className="text-sm text-ink-soft">
              Checking the package, signer, permissions and hash…
            </p>
            <LoadingBlock label="Checking the APK" />
          </div>
        ) : null}

        {!loading && !error && !result ? (
          <EmptyState icon="file" title="No APK checked yet">
            Choose one .apk file up to 50 MB, then analyse it.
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
