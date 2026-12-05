const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '')
const TIMEOUT_MS = 10000
const APK_TIMEOUT_MS = 12000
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

function timeoutSignal(external, timeoutMs = TIMEOUT_MS) {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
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

function errorFromResponse(status, body, { tooLargeMessage } = {}) {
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
      tooLargeMessage || 'That file is too large. Please choose a smaller file.',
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

async function request(
  path,
  { method = 'POST', body, signal, headers, timeoutMs = TIMEOUT_MS, tooLargeMessage } = {},
) {
  const timer = timeoutSignal(signal, timeoutMs)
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
    if (!res.ok) throw errorFromResponse(res.status, data, { tooLargeMessage })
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

export async function checkMessageAI({ text } = {}, { signal } = {}) {
  if (isMockMode()) {
    const { mockCheck, mockWait } = await import('./lib/mock')
    await mockWait(MOCK_DELAY, signal)
    return normalizeResult(mockCheck({ text, url: '' }))
  }

  if (!text || !text.trim()) {
    throw new CheckError('empty_text', 'Provide a message to check.', 422)
  }
  if (text.length > 2000) {
    throw new CheckError('text_too_long', 'Message must be 2000 characters or fewer.', 422)
  }

  const data = await request('/api/check-ai', {
    body: JSON.stringify({ text: text.trim() }),
    headers: { 'Content-Type': 'application/json' },
    signal,
    timeoutMs: 60000,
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
  const data = await request('/api/check/screenshot', {
    body: form,
    signal,
    tooLargeMessage: 'That image is too large. Please use a file under 5 MB.',
  })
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

const APP_MODES = new Set(['permissions', 'apk', 'lookup'])
const APP_VERDICTS = new Set(['safe', 'suspicious', 'dangerous'])
const APP_SOURCES = new Set(['manual', 'upload', 'catalog'])
const CHECK_STATUSES = new Set(['pass', 'warn', 'fail', 'unknown'])
const FAKE_APP_STATUSES = new Set(['match', 'mismatch', 'unverified'])
const HASH_STATUSES = new Set(['known_clean', 'known_malware', 'unknown'])

function badAppResponse() {
  return new CheckError(
    'bad_response',
    'The app scanner sent an unreadable result. Please try again.',
  )
}

function textOr(value, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function nullableText(value) {
  return typeof value === 'string' && value ? value : null
}

function normalizeFakeApp(raw) {
  if (!raw || typeof raw !== 'object') return null
  return {
    status: FAKE_APP_STATUSES.has(raw.status) ? raw.status : 'unverified',
    expected_package: nullableText(raw.expected_package),
    detected_package: nullableText(raw.detected_package),
    expected_signer_sha256: nullableText(raw.expected_signer_sha256),
    detected_signer_sha256: nullableText(raw.detected_signer_sha256),
    reason: textOr(raw.reason),
  }
}

function normalizeHashes(raw) {
  if (!raw || typeof raw !== 'object') return null
  return {
    sha256: nullableText(raw.sha256),
    known_malware: typeof raw.known_malware === 'boolean' ? raw.known_malware : null,
    status: HASH_STATUSES.has(raw.status) ? raw.status : 'unknown',
    source: textOr(raw.source, 'unknown'),
  }
}

function normalizeAppScan(data) {
  if (!data || typeof data !== 'object') throw badAppResponse()
  if (!APP_MODES.has(data.mode) || !APP_VERDICTS.has(data.verdict)) throw badAppResponse()

  const rawApp = data.app && typeof data.app === 'object' ? data.app : {}
  const reasons = Array.isArray(data.reasons)
    ? data.reasons
        .filter((reason) => reason && typeof reason.label === 'string')
        .map((reason) => ({
          code: textOr(reason.code),
          label: reason.label,
          detail: textOr(reason.detail),
        }))
    : []
  const permissions = Array.isArray(data.permissions)
    ? data.permissions
        .filter(
          (permission) =>
            permission &&
            typeof permission.id === 'string' &&
            (permission.level === 'high' || permission.level === 'medium'),
        )
        .map((permission) => ({ id: permission.id, level: permission.level }))
    : []
  const checks = Array.isArray(data.checks)
    ? data.checks
        .filter(
          (check) =>
            check &&
            typeof check.id === 'string' &&
            typeof check.label === 'string' &&
            CHECK_STATUSES.has(check.status),
        )
        .map((check) => ({
          id: check.id,
          label: check.label,
          status: check.status,
          detail: textOr(check.detail),
        }))
    : []

  return {
    mode: data.mode,
    app: {
      name: textOr(rawApp.name),
      package_name: nullableText(rawApp.package_name),
      developer: nullableText(rawApp.developer),
      source: APP_SOURCES.has(rawApp.source) ? rawApp.source : 'catalog',
    },
    verdict: data.verdict,
    score: Math.max(0, Math.min(100, Number(data.score) || 0)),
    summary: textOr(data.summary),
    reasons,
    permissions,
    checks,
    fake_app: normalizeFakeApp(data.fake_app),
    hashes: normalizeHashes(data.hashes),
    degraded: Boolean(data.degraded),
    needs_verification: data.needs_verification !== false,
    sample_data: Boolean(data.sample_data),
  }
}

export async function scanApk(file, { signal } = {}) {
  if (!file) {
    throw new CheckError('no_file', 'Choose an APK file first.', 400)
  }

  if (isMockMode()) {
    const { mockScanApk } = await import('./lib/appMock')
    const { mockWait } = await import('./lib/mock')
    await mockWait(MOCK_DELAY, signal)
    return normalizeAppScan(mockScanApk(file))
  }

  const form = new FormData()
  form.append('file', file)
  const data = await request('/api/scan-app/apk', {
    body: form,
    signal,
    timeoutMs: APK_TIMEOUT_MS,
    tooLargeMessage: 'That APK is too large. Please choose a file under 50 MB.',
  })
  return normalizeAppScan(data)
}

export async function lookupApp(query, { signal } = {}) {
  const clean = typeof query === 'string' ? query.trim() : ''
  if (!clean) {
    throw new CheckError('empty_query', 'Enter an app name or package name.', 400)
  }
  if (clean.length > 200) {
    throw new CheckError('query_too_long', 'That name is too long. Use 200 characters or fewer.', 400)
  }

  // Name lookup is live by default; the mock is kept for tests and for
  // frontend-only demos that explicitly set VITE_USE_MOCK=true.
  const useMockLookup = isMockMode()
  if (useMockLookup) {
    const { mockLookupApp } = await import('./lib/appMock')
    const { mockWait } = await import('./lib/mock')
    await mockWait(MOCK_DELAY, signal)
    const data = mockLookupApp(clean)
    if (!data) {
      throw new CheckError(
        'not_found',
        'We could not find that app in the sample catalogue. Try “Super Flashlight”.',
        404,
      )
    }
    return normalizeAppScan(data)
  }

  const data = await request('/api/scan-app/lookup', {
    body: JSON.stringify({ query: clean }),
    headers: { 'Content-Type': 'application/json' },
    signal,
  })
  return normalizeAppScan(data)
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

export async function getBankHelplines() {
  if (isMockMode()) {
    const { getBankHelplinesMock } = await import('./lib/mock')
    return getBankHelplinesMock()
  }
  let res
  try {
    res = await fetch(`${BASE}/api/banks/helplines`)
  } catch {
    return null
  }
  if (!res.ok) return null
  return res.json().catch(() => null)
}
