import { useEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon'
import { Button } from '../ui/kit'

const MAX_BYTES = 5 * 1024 * 1024

function hasDetector() {
  return typeof window !== 'undefined' && 'BarcodeDetector' in window
}

export default function QrTab({ onCheck }) {
  const [preview, setPreview] = useState('')
  const [decoded, setDecoded] = useState('')
  const [error, setError] = useState('')
  const [scanning, setScanning] = useState(false)
  const inputRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const previewRef = useRef('')
  const rafRef = useRef(0)

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
      stopCamera()
    }
  }, [])

  function stopCamera() {
    cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks?.().forEach((track) => track.stop())
    streamRef.current = null
    setScanning(false)
  }

  async function decodeFile(file) {
    if (!file) return ''
    if (!hasDetector()) {
      throw new Error(
        'QR scanning is not supported in this browser. Please paste the text or link instead.',
      )
    }
    if (!/\.(png|jpe?g)$/i.test(file.name) && !['image/png', 'image/jpeg'].includes(file.type)) {
      throw new Error('Please use a PNG or JPG image.')
    }
    if (file.size > MAX_BYTES) throw new Error('That image is over 5 MB. Please use a smaller file.')
    const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
    const codes = await detector.detect(file)
    return codes?.[0]?.rawValue || ''
  }

  async function onFile(file) {
    setError('')
    setDecoded('')
    try {
      const value = await decodeFile(file)
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
      const nextPreview = URL.createObjectURL(file)
      previewRef.current = nextPreview
      setPreview(nextPreview)
      if (!value) {
        setError('No QR code was found in that image. Try a clearer photo.')
        return
      }
      setDecoded(value)
    } catch (err) {
      setError(err?.message || 'We could not read that QR code.')
    }
  }

  async function startCamera() {
    setError('')
    if (!hasDetector()) {
      setError('QR scanning is not supported in this browser. Please paste the text or link instead.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera access is not available in this browser. Upload a QR image instead.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setScanning(true)
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
      const scan = async () => {
        if (!streamRef.current || !videoRef.current) return
        try {
          const codes = await detector.detect(videoRef.current)
          if (codes?.[0]?.rawValue) {
            setDecoded(codes[0].rawValue)
            stopCamera()
            return
          }
        } catch {
          /* keep trying while the camera warms up */
        }
        rafRef.current = requestAnimationFrame(scan)
      }
      rafRef.current = requestAnimationFrame(scan)
    } catch {
      stopCamera()
      setError('Camera access was blocked. Upload a QR image instead.')
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        QR codes are decoded on this device. The image is not uploaded anywhere.
      </p>
      <div className="rounded-xl border border-dashed border-line-strong p-4 text-center">
        <span aria-hidden="true" className="text-ink-soft">
          <Icon name="radar" size={26} />
        </span>
        <input
          ref={inputRef}
          id="qr-image"
          type="file"
          accept="image/png,image/jpeg"
          aria-label="Upload a QR image"
          className="sr-only"
          onChange={(e) => {
            onFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <div className="mt-2 flex flex-wrap justify-center gap-2.5">
          <Button type="button" variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
            Upload QR image
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={startCamera} disabled={scanning}>
            {scanning ? 'Scanning…' : 'Use camera'}
          </Button>
          {scanning ? (
            <Button type="button" variant="ghost" size="sm" onClick={stopCamera}>
              Stop camera
            </Button>
          ) : null}
        </div>
        <video
          ref={videoRef}
          muted
          playsInline
          className={scanning ? 'mx-auto mt-3 max-h-48 rounded-lg border border-line' : 'hidden'}
        />
        {preview ? (
          <img
            src={preview}
            alt="Selected QR code preview"
            className="mx-auto mt-3 max-h-40 rounded-lg border border-line object-contain"
          />
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="checker-danger-text text-sm font-semibold">
          {error}
        </p>
      ) : null}
      {decoded ? (
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="meta">Decoded on this device</p>
          <p className="mt-1 break-all font-mono text-sm text-ink">{decoded}</p>
          <div className="mt-3">
            <Button type="button" variant="primary" size="sm" onClick={() => onCheck(decoded)}>
              Check this code
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
