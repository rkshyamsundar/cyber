import { useCallback, useEffect, useRef, useState } from 'react'
import { checkMessage, checkMessageAI } from '../api'
import { extractUrls } from '../lib/urls'

const FALLBACK_ERROR = 'We could not check that message. Please try again.'
const MAX_LINKS_IN_URL_FIELD = 12
const MAX_URL_FIELD = 2000

const VERDICT_ORDER = { safe: 0, suspicious: 1, scam: 2 }

function mergeResults(ruleResult, aiResult) {
  if (!aiResult) return { ...ruleResult, aiAssisted: false }
  if (!ruleResult) return { ...aiResult, aiAssisted: true }

  const mergedReasons = [...ruleResult.reasons]
  for (const aiReason of aiResult.reasons) {
    const exists = mergedReasons.some(r => r.label === aiReason.label)
    if (!exists) mergedReasons.push(aiReason)
  }

  const ruleSeverity = VERDICT_ORDER[ruleResult.verdict] ?? 0
  const aiSeverity = VERDICT_ORDER[aiResult.verdict] ?? 0
  const finalVerdict = aiSeverity > ruleSeverity ? aiResult.verdict : ruleResult.verdict
  const finalScore = Math.max(ruleResult.score, aiResult.score)
  const finalAdvice = ruleResult.advice?.trim() ? ruleResult.advice : (aiResult.advice?.trim() ? aiResult.advice : ruleResult.advice)

  return {
    ...ruleResult,
    verdict: finalVerdict,
    score: finalScore,
    reasons: mergedReasons,
    advice: finalAdvice,
    aiAssisted: true,
  }
}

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
  const ruleResultRef = useRef(null)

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

    let ruleBody = null
    let aiBody = null

    try {
      const [ruleRes, aiRes] = await Promise.allSettled([
        checkMessage({ text: t, url: urlField }, { signal: controller.signal }),
        t ? checkMessageAI({ text: t }, { signal: controller.signal }) : Promise.resolve(null),
      ])

      if (!mountedRef.current || controller.signal.aborted) return false

      if (ruleRes.status === 'rejected') {
        const err = ruleRes.reason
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
      }

      ruleBody = ruleRes.value
      ruleResultRef.current = ruleBody

      if (aiRes.status === 'fulfilled' && aiRes.value) {
        aiBody = aiRes.value
      } else if (aiRes.status === 'rejected') {
        console.warn('AI check failed:', aiRes.reason)
      }

      const mergedResult = mergeResults(ruleBody, aiBody)
      setResult(mergedResult)
      setChecked({ text: t, url: u })
      return mergedResult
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
    ruleResultRef.current = null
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
