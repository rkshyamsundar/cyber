import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkMessage, extractScreenshot, isMockMode } from './api'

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
})
