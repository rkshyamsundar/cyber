import { useCallback, useEffect, useRef, useState } from 'react'
import { extractScreenshot, isMockMode } from '../../api'
import Icon from '../ui/Icon'
import { Button } from '../ui/kit'

const MAX_BYTES = 5 * 1024 * 1024
const TYPES = ['image/png', 'image/jpeg']

function validate(file) {
  const typeOk = TYPES.includes(file.type) || /\.(png|jpe?g)$/i.test(file.name)
  if (!typeOk) return 'Please use a PNG or JPG image.'
  if (file.size > MAX_BYTES) return 'That image is over 5 MB. Please use a smaller file.'
  return ''
}

export default function ScreenshotUpload({ text, setText, onCheck, loading }) {
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)
  const previewRef = useRef('')
  const controllerRef = useRef(null)

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    }
  }, [])

  const extract = useCallback(
    async (nextFile) => {
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller
      setExtracting(true)
      setError('')
      setStatus(isMockMode() ? 'Reading the image on this device…' : 'Reading the image…')
      try {
        const data = await extractScreenshot(nextFile, { signal: controller.signal })
        if (controller.signal.aborted) return
        setText(String(data.text || '').slice(0, 5000))
        setStatus('Text found. Edit it if needed, then check again.')
      } catch (err) {
        if (controller.signal.aborted) return
        setText('')
        setStatus('')
        setError(err?.message || 'We could not read that image. Please paste the text instead.')
      } finally {
        if (controllerRef.current === controller) setExtracting(false)
      }
    },
    [setText],
  )

  function accept(nextFile) {
    if (!nextFile) return
    const problem = validate(nextFile)
    if (problem) {
      setError(problem)
      setStatus('')
      return
    }
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    const nextPreview = URL.createObjectURL(nextFile)
    previewRef.current = nextPreview
    setPreview(nextPreview)
    extract(nextFile)
  }

  function onDrop(event) {
    event.preventDefault()
    setDragging(false)
    const dropped = event.dataTransfer?.files?.[0]
    if (dropped) accept(dropped)
  }

  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Screenshot upload"
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className="rounded-xl border border-dashed p-4 text-center transition-colors"
        style={{
          borderColor: dragging ? 'var(--ink)' : 'var(--line-strong)',
          background: dragging
            ? 'color-mix(in srgb, var(--ink) 6%, transparent)'
            : 'transparent',
        }}
      >
        <input
          ref={inputRef}
          id="screenshot"
          type="file"
          accept="image/png,image/jpeg"
          aria-label="Upload a screenshot"
          className="sr-only"
          onChange={(e) => {
            accept(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <span aria-hidden="true" className="text-ink-soft">
          <Icon name="file" size={26} />
        </span>
        <p className="mt-1.5 text-sm text-ink-soft">
          Drag a screenshot here, or choose a PNG/JPG up to 5 MB.
        </p>
        <div className="mt-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            Choose image
          </Button>
        </div>
        {preview ? (
          <img
            src={preview}
            alt="Selected screenshot preview"
            className="mx-auto mt-3 max-h-40 rounded-lg border border-line object-contain"
          />
        ) : null}
      </div>

      {status ? (
        <p role="status" className="meta">
          {status}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="checker-danger-text text-sm font-semibold">
          {error}
        </p>
      ) : null}

      {text || error ? (
        <div>
          <label htmlFor="ocr-text" className="label">
            Extracted text (editable)
          </label>
          <textarea
            id="ocr-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={5000}
            placeholder="Text from the screenshot will appear here."
            aria-describedby="ocr-hint"
            className="field mt-1.5"
          />
          <p id="ocr-hint" className="meta mt-1.5">
            {text.length}/5000 characters.{' '}
            {isMockMode()
              ? 'The image is read on this device and is not uploaded in the demo.'
              : 'The image is sent only for text extraction and is not stored.'}
          </p>
          <div className="mt-3">
            <Button
              type="button"
              variant="primary"
              disabled={loading || extracting || !text.trim()}
              onClick={onCheck}
            >
              {extracting ? 'Reading…' : loading ? 'Checking…' : 'Check again'}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
