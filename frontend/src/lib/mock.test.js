import { describe, expect, it } from 'vitest'
import { mockCheck, mockExtractScreenshot } from './mock'

export function expectContractShape(result) {
  expect(['safe', 'suspicious', 'scam']).toContain(result.verdict)
  expect(typeof result.score).toBe('number')
  expect(result.score).toBeGreaterThanOrEqual(0)
  expect(result.score).toBeLessThanOrEqual(100)
  expect(['phishing', 'digital_arrest', 'malicious_app', 'other', 'unknown']).toContain(
    result.scam_type,
  )
  expect(Array.isArray(result.reasons)).toBe(true)
  for (const reason of result.reasons) {
    expect(typeof reason.code).toBe('string')
    expect(typeof reason.label).toBe('string')
    expect(typeof reason.evidence).toBe('string')
  }
  expect(Array.isArray(result.link_flags)).toBe(true)
  expect(typeof result.advice).toBe('string')
  expect(result.explanation === null || typeof result.explanation === 'string').toBe(true)
  expect(typeof result.degraded).toBe('boolean')
  expect(Array.isArray(result.highlights)).toBe(true)
  for (const highlight of result.highlights) {
    expect(Number.isInteger(highlight.start)).toBe(true)
    expect(Number.isInteger(highlight.end)).toBe(true)
    expect(highlight.end).toBeGreaterThan(highlight.start)
    expect(['reason', 'link']).toContain(highlight.kind)
    expect(typeof highlight.label).toBe('string')
  }
  expect(Array.isArray(result.urls_found)).toBe(true)
  for (const url of result.urls_found) {
    expect(typeof url.url).toBe('string')
    expect(typeof url.domain).toBe('string')
    expect(url.imitates === null || typeof url.imitates === 'string').toBe(true)
    expect(url.domain_age_days === null || typeof url.domain_age_days === 'number').toBe(true)
    expect(typeof url.shortened).toBe('boolean')
    expect(Array.isArray(url.redirects)).toBe(true)
    expect(typeof url.https).toBe('boolean')
    expect(Array.isArray(url.flags)).toBe(true)
    expect(typeof url.reason).toBe('string')
  }
}

describe('mock checker', () => {
  const cases = [
    {
      name: 'SBI KYC',
      input: 'SBI KYC: Your account will be suspended. Update now at sbi-kyc.xyz/login',
      verdict: 'scam',
    },
    {
      name: 'Chase account locked',
      input: 'Chase: Your account is locked. Verify at chase-secure-login.com',
      verdict: 'scam',
    },
    {
      name: 'CBI digital arrest',
      input:
        'This is CBI. A case is registered against you. Stay on the video call and transfer Rs 50,000 for verification. Do not tell anyone.',
      verdict: 'scam',
    },
    {
      name: 'genuine OTP',
      input: 'Your OTP is 123456. Do not share it with anyone.',
      verdict: 'safe',
    },
  ]

  for (const item of cases) {
    it(`returns ${item.verdict} for the ${item.name} example`, () => {
      const result = mockCheck({ text: item.input })
      expectContractShape(result)
      expect(result.verdict).toBe(item.verdict)
    })
  }

  it('is deterministic', () => {
    const input = 'This is CBI. Transfer Rs 50,000 immediately.'
    expect(mockCheck({ text: input })).toEqual(mockCheck({ text: input }))
  })

  it('explains links with domain, imitation, age, HTTPS and plain reason', () => {
    const result = mockCheck({ text: 'Update at http://sbi-kyc.xyz/login now' })
    expect(result.urls_found).toHaveLength(1)
    const link = result.urls_found[0]
    expect(link.domain).toBe('sbi-kyc.xyz')
    expect(link.imitates).toBe('SBI')
    expect(link.domain_age_days).toBeNull()
    expect(link.https).toBe(false)
    expect(link.flags).toContain('lookalike_domain')
    expect(link.flags).toContain('suspicious_tld')
    expect(link.reason).toMatch(/SBI/)
  })

  it('extracts no-scheme and markdown links and dedupes them', () => {
    const result = mockCheck({
      text: 'See [login](sbi-kyc.xyz/login) or sbi-kyc.xyz/login',
      url: 'http://sbi-kyc.xyz/login',
    })
    expect(result.urls_found).toHaveLength(2)
    expect(result.urls_found.map((u) => u.domain)).toEqual(['sbi-kyc.xyz', 'sbi-kyc.xyz'])
  })

  it('flags UPI collect requests', () => {
    const result = mockCheck({ text: 'Pay here upi://pay?pa=scam@okaxis&am=0&mode=collect' })
    expect(result.urls_found[0].flags).toContain('upi_collect')
    expect(result.verdict).toBe('scam')
  })

  it('offsets highlights into the submitted text', () => {
    const text = 'This is CBI. Transfer Rs 50,000. Visit sbi-kyc.xyz/login'
    const result = mockCheck({ text })
    for (const h of result.highlights) {
      expect(h.end).toBeLessThanOrEqual(text.length)
      expect(text.slice(h.start, h.end).length).toBeGreaterThan(0)
    }
    expect(result.highlights.some((h) => h.kind === 'link')).toBe(true)
  })

  it('returns canned screenshot text, including an empty-photo case', () => {
    expect(mockExtractScreenshot({ name: 'scam-sms.png' }).text).toMatch(/SBI KYC/)
    expect(mockExtractScreenshot({ name: 'empty.png' }).text).toBe('')
    expect(mockExtractScreenshot({ name: 'safe-note.jpg' }).text).toMatch(/OTP is 123456/)
  })
})
