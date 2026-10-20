import { useCallback, useEffect, useRef, useState } from 'react'
import { checkMessage } from '../api'
import { extractUrls } from '../lib/urls'

const FALLBACK_ERROR = 'We could not check that message. Please try again.'
const MAX_LINKS_IN_URL_FIELD = 12
const MAX_URL_FIELD = 2000

export default function useScamCheck() {
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [checked, setChecked] = useState({ text: '', url: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const controllerRef = useRef(null)
  const loadingRef = useRef(false)
  const mountedRef = useRef(true)
  const lastRunRef = useRef('')
  const lastSubmittedRef = useRef({ text: '', url: '' })

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      controllerRef.current?.abort()
    }
  }, [])

  const run = useCallback(async (nextText, nextUrl) => {
    const t = String(nextText ?? text).trim()
    const u = String(nextUrl ?? url).trim()
    const key = `${t}\u0000${u}`
    if (loadingRef.current && lastRunRef.current === key) return false

    if (!t && !u) {
      setResult(null)
      setError('Paste a message or a link first, or pick an example.')
      return false
    }

    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    loadingRef.current = true
    lastRunRef.current = key
    lastSubmittedRef.current = { text: t, url: u }

    setError('')
    setLoading(true)

    const merged = extractUrls(t, u)
    const urlField = merged
      .slice(0, MAX_LINKS_IN_URL_FIELD)
      .join(' ')
      .slice(0, MAX_URL_FIELD)

    try {
      const body = await checkMessage(
        { text: t, url: urlField },
        { signal: controller.signal },
      )
      if (!mountedRef.current || controller.signal.aborted) return false
      setResult(body)
      setChecked({ text: t, url: u })
      return true
    } catch (err) {
      if (
        !mountedRef.current ||
        controller.signal.aborted ||
        err?.code === 'aborted' ||
        err?.name === 'AbortError'
      ) {
        return false
      }
      setResult(null)
      setError(err?.message || FALLBACK_ERROR)
      return false
    } finally {
      if (controllerRef.current === controller) {
        loadingRef.current = false
        if (mountedRef.current) setLoading(false)
      }
    }
  }, [text, url])

  const retry = useCallback(() => {
    const last = lastSubmittedRef.current
    return run(last.text, last.url)
  }, [run])

  const reset = useCallback(() => {
    controllerRef.current?.abort()
    loadingRef.current = false
    setResult(null)
    setError('')
    setLoading(false)
  }, [])

  const clear = useCallback(() => {
    reset()
    setText('')
    setUrl('')
    setChecked({ text: '', url: '' })
    lastSubmittedRef.current = { text: '', url: '' }
    lastRunRef.current = ''
  }, [reset])

  return {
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
    reset,
    clear,
  }
}
