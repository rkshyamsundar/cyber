const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '')
const TIMEOUT_MS = 10000
const MOCK_DELAY = import.meta.env.MODE === 'test' ? 0 : 280

export class CheckError extends Error {
  constructor(code, message, status = 0) {
    super(message)
    this.name = 'CheckError'
    this.code = code
    this.status = status
  }
}

export function isMockMode() {
  return import.meta.env.VITE_USE_MOCK !== 'false'
}

function timeoutSignal(external) {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, TIMEOUT_MS)
  const onAbort = () => controller.abort()
  if (external) {
    if (external.aborted) controller.abort()
    else external.addEventListener('abort', onAbort, { once: true })
  }
  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup() {
      clearTimeout(timer)
      external?.removeEventListener?.('abort', onAbort)
    },
  }
}

function errorFromResponse(status, body) {
  const code = body?.code || body?.error || `HTTP_${status}`
  if (status >= 500) {
    return new CheckError(
      code,
      'The checker is having trouble right now. Please try again in a moment.',
      status,
    )
  }
  if (status === 413) {
    return new CheckError(
      code,
      'That image is too large. Please use a file under 5 MB.',
      status,
    )
  }
  if (status === 429) {
    return new CheckError(
      code,
      'Too many checks in a short time. Please wait a moment and try again.',
      status,
    )
  }
  const safe =
    typeof body?.message === 'string' &&
    body.message.length < 200 &&
    !/request failed|stack|traceback|internal server error/i.test(body.message)
  return new CheckError(
    code,
    safe ? body.message : 'We could not check that input. Please review it and try again.',
    status,
  )
}

async function request(path, { method = 'POST', body, signal, headers } = {}) {
  const timer = timeoutSignal(signal)
  try {
    let res
    try {
      res = await fetch(`${BASE}${path}`, {
        method,
        headers,
        body,
        signal: timer.signal,
      })
    } catch (err) {
      if (err?.name === 'AbortError') {
        if (timer.didTimeout()) {
          throw new CheckError('timeout', 'This is taking longer than usual. Please try again.')
        }
        throw new CheckError('aborted', '')
      }
      throw new CheckError(
        'network',
        'We could not reach the checker. Please check your connection and try again.',
      )
    }

    const data = await res.json().catch(() => null)
    if (!res.ok) throw errorFromResponse(res.status, data)
    return data
  } finally {
    timer.cleanup()
  }
}

function normalizeResult(data) {
  if (!data || typeof data !== 'object') {
    throw new CheckError('bad_response', 'The checker sent an unreadable result. Please try again.')
  }
  if (!['safe', 'suspicious', 'scam'].includes(data.verdict)) {
    throw new CheckError('bad_response', 'The checker sent an unreadable result. Please try again.')
  }
  const reasons = Array.isArray(data.reasons)
    ? data.reasons.filter((r) => r && typeof r.label === 'string')
    : []
  const linkFlags = Array.isArray(data.link_flags)
    ? data.link_flags.filter((f) => typeof f === 'string')
    : []
  const urls = Array.isArray(data.urls_found)
    ? data.urls_found.filter((u) => u && typeof u.url === 'string' && typeof u.domain === 'string')
    : []
  const highlights = Array.isArray(data.highlights)
    ? data.highlights.filter(
        (h) =>
          h &&
          Number.isInteger(h.start) &&
          Number.isInteger(h.end) &&
          h.end > h.start &&
          h.start >= 0,
      )
    : []
  return {
    verdict: data.verdict,
    score: Math.max(0, Math.min(100, Number(data.score) || 0)),
    scam_type: typeof data.scam_type === 'string' ? data.scam_type : 'unknown',
    reasons,
    link_flags: linkFlags,
    advice: typeof data.advice === 'string' ? data.advice : '',
    explanation: data.explanation ?? null,
    degraded: Boolean(data.degraded),
    highlights,
    urls_found: urls,
  }
}

export async function checkMessage({ text, url } = {}, { signal } = {}) {
  if (isMockMode()) {
    const { mockCheck, mockWait } = await import('./lib/mock')
    await mockWait(MOCK_DELAY, signal)
    return normalizeResult(mockCheck({ text, url }))
  }

  const payload = {}
  if (text && text.trim()) payload.text = text
  if (url && url.trim()) payload.url = url
  const data = await request('/api/check', {
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json' },
    signal,
  })
  return normalizeResult(data)
}

export async function extractScreenshot(file, { signal } = {}) {
  if (isMockMode()) {
    const { mockExtractScreenshot, mockWait } = await import('./lib/mock')
    await mockWait(MOCK_DELAY, signal)
    const data = mockExtractScreenshot(file)
    if (!data.text?.trim()) {
      throw new CheckError(
        'no_text',
        'We could not find any text in that image. Please paste the text instead.',
        400,
      )
    }
    return data
  }

  const form = new FormData()
  form.append('file', file)
  const data = await request('/api/check/screenshot', { body: form, signal })
  const text = typeof data?.text === 'string' ? data.text.slice(0, 5000) : ''
  if (!text.trim()) {
    throw new CheckError(
      'no_text',
      'We could not find any text in that image. Please paste the text instead.',
      400,
    )
  }
  return {
    text,
    degraded: Boolean(data?.degraded),
    engine: data?.engine || 'ocr',
  }
}

export async function getStats() {
  let res
  try {
    res = await fetch(`${BASE}/api/stats`)
  } catch {
    return null
  }
  if (!res.ok) return null
  return res.json().catch(() => null)
}
