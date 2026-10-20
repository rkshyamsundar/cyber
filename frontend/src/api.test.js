import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkMessage, extractScreenshot, isMockMode, lookupApp, scanApk } from './api'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

describe('api client', () => {
  it('uses the mock by default', async () => {
    expect(isMockMode()).toBe(true)
    const result = await checkMessage({ text: 'Your OTP is 123456. Do not share it with anyone.' })
    expect(result.verdict).toBe('safe')
  })

  it('times out after 10 seconds with friendly copy', async () => {
    vi.useFakeTimers()
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubGlobal(
      'fetch',
      vi.fn((url, options) => {
        return new Promise((resolve, reject) => {
          options.signal.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          )
        })
      }),
    )
    const pending = checkMessage({ text: 'hello' }).catch((err) => err)
    await vi.advanceTimersByTimeAsync(10000)
    const err = await pending
    expect(err.code).toBe('timeout')
    expect(err.message).toMatch(/longer than usual/i)
  })

  it('hides raw 5xx text', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(500, { error: 'boom', message: 'Request failed (500)' })),
    )
    const err = await checkMessage({ text: 'hello' }).catch((e) => e)
    expect(err.status).toBe(500)
    expect(err.message).not.toMatch(/request failed|boom/i)
    expect(err.message).toMatch(/having trouble/i)
  })

  it('uses safe 4xx messages and keeps the code', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse(422, {
          error: 'invalid_input',
          code: 'TEXT_TOO_LONG',
          message: 'text must be 5000 characters or fewer',
        }),
      ),
    )
    const err = await checkMessage({ text: 'hello' }).catch((e) => e)
    expect(err.code).toBe('TEXT_TOO_LONG')
    expect(err.message).toBe('text must be 5000 characters or fewer')
  })

  it('reports caller aborts separately from timeouts', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (url, options) =>
          new Promise((resolve, reject) => {
            options.signal.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError')),
            )
          }),
      ),
    )
    const controller = new AbortController()
    const pending = checkMessage({ text: 'hello' }, { signal: controller.signal }).catch(
      (err) => err,
    )
    controller.abort()
    const err = await pending
    expect(err.code).toBe('aborted')
  })

  it('returns a friendly no-text error for a blank screenshot', async () => {
    const file = new File(['x'], 'empty.png', { type: 'image/png' })
    const err = await extractScreenshot(file).catch((e) => e)
    expect(err.code).toBe('no_text')
    expect(err.message).toMatch(/paste the text instead/i)
  })

  it('scans an APK through the labelled mock by default', async () => {
    const file = new File(['demo'], 'fake.apk', {
      type: 'application/vnd.android.package-archive',
    })
    const result = await scanApk(file)
    expect(result.mode).toBe('apk')
    expect(result.sample_data).toBe(true)
    expect(result.needs_verification).toBe(true)
    expect(result.verdict).toBe('dangerous')
    expect(result.fake_app.status).toBe('mismatch')
    expect(result.permissions.map((permission) => permission.id)).toContain('READ_SMS')
  })

  it('keeps separate sample states for clean and unknown APKs', async () => {
    const clean = await scanApk(new File(['demo'], 'clean.apk'))
    const unknown = await scanApk(new File(['demo'], 'unknown.apk'))
    expect(clean.verdict).toBe('safe')
    expect(unknown.verdict).toBe('suspicious')
  })

  it('looks up the sample official app and rejects an empty query', async () => {
    const result = await lookupApp('Super Flashlight')
    expect(result.mode).toBe('lookup')
    expect(result.app.package_name).toBe('com.example.flashlight')
    expect(result.sample_data).toBe(true)

    const err = await lookupApp('   ').catch((e) => e)
    expect(err.code).toBe('empty_query')
  })

  it('returns a friendly not-found error for an unknown sample lookup', async () => {
    const err = await lookupApp('Some Other App').catch((e) => e)
    expect(err.code).toBe('not_found')
    expect(err.message).toMatch(/sample catalogue/i)
  })

  it('calls the live lookup endpoint when the mock is off', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    const fetchMock = vi.fn(async () =>
      jsonResponse(200, {
        mode: 'lookup',
        app: {
          name: 'WhatsApp Messenger',
          package_name: 'com.whatsapp',
          developer: 'WhatsApp LLC',
          source: 'catalog',
        },
        verdict: 'safe',
        score: 15,
        summary: 'Found on Google Play.',
        reasons: [],
        permissions: [],
        checks: [],
        fake_app: {
          status: 'unverified',
          expected_package: 'com.whatsapp',
          detected_package: null,
          expected_signer_sha256: null,
          detected_signer_sha256: null,
          reason: 'Listing only.',
        },
        hashes: null,
        degraded: false,
        needs_verification: true,
        sample_data: false,
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const result = await lookupApp('WhatsApp')

    expect(result.app.package_name).toBe('com.whatsapp')
    expect(result.sample_data).toBe(false)
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toMatch(/\/api\/scan-app\/lookup$/)
    expect(JSON.parse(options.body)).toEqual({ query: 'WhatsApp' })
  })

  it('aborts an APK scan after 12 seconds', async () => {
    vi.useFakeTimers()
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (url, options) =>
          new Promise((resolve, reject) => {
            options.signal.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError')),
            )
          }),
      ),
    )
    const pending = scanApk(new File(['demo'], 'fake.apk')).catch((err) => err)
    let settled = false
    pending.then(() => {
      settled = true
    })

    await vi.advanceTimersByTimeAsync(11999)
    expect(settled).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    const err = await pending
    expect(err.code).toBe('timeout')
  })

  it('uses APK-specific 413 copy', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(413, { error: 'too_large', code: 'FILE_TOO_LARGE' })),
    )
    const err = await scanApk(new File(['demo'], 'huge.apk')).catch((e) => e)
    expect(err.status).toBe(413)
    expect(err.message).toMatch(/under 50 MB/i)
  })

  it('rejects an unreadable app result', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(200, { mode: 'apk', verdict: 'not-a-verdict' })),
    )
    const err = await scanApk(new File(['demo'], 'fake.apk')).catch((e) => e)
    expect(err.code).toBe('bad_response')
  })
})
