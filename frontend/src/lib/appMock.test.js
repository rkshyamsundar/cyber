import { describe, expect, it } from 'vitest'
import { mockLookupApp, mockScanApk } from './appMock'

function expectAppContractShape(result) {
  expect(['apk', 'lookup']).toContain(result.mode)
  expect(typeof result.app.name).toBe('string')
  expect(result.app.package_name === null || typeof result.app.package_name === 'string').toBe(true)
  expect(['safe', 'suspicious', 'dangerous']).toContain(result.verdict)
  expect(result.score).toBeGreaterThanOrEqual(0)
  expect(result.score).toBeLessThanOrEqual(100)
  expect(typeof result.summary).toBe('string')
  expect(Array.isArray(result.reasons)).toBe(true)
  expect(Array.isArray(result.permissions)).toBe(true)
  for (const permission of result.permissions) {
    expect(typeof permission.id).toBe('string')
    expect(['high', 'medium']).toContain(permission.level)
  }
  expect(Array.isArray(result.checks)).toBe(true)
  for (const check of result.checks) {
    expect(typeof check.id).toBe('string')
    expect(typeof check.label).toBe('string')
    expect(['pass', 'warn', 'fail', 'unknown']).toContain(check.status)
    expect(typeof check.detail).toBe('string')
  }
  if (result.fake_app) {
    expect(['match', 'mismatch', 'unverified']).toContain(result.fake_app.status)
    expect(typeof result.fake_app.reason).toBe('string')
  }
  if (result.hashes) {
    expect(['known_clean', 'known_malware', 'unknown']).toContain(result.hashes.status)
    expect(
      result.hashes.known_malware === null || typeof result.hashes.known_malware === 'boolean',
    ).toBe(true)
  }
  expect(typeof result.degraded).toBe('boolean')
  expect(typeof result.needs_verification).toBe('boolean')
  expect(typeof result.sample_data).toBe('boolean')
}

describe('mock app scanner', () => {
  it('returns a dangerous fake-app sample by default', () => {
    const result = mockScanApk({ name: 'bank.apk' })
    expectAppContractShape(result)
    expect(result.verdict).toBe('dangerous')
    expect(result.fake_app.status).toBe('mismatch')
    expect(result.hashes.status).toBe('unknown')
    expect(result.needs_verification).toBe(true)
    expect(result.sample_data).toBe(true)
  })

  it('returns deterministic clean and unverified samples', () => {
    expect(mockScanApk({ name: 'clean.apk' }).verdict).toBe('safe')
    expect(mockScanApk({ name: 'unknown.apk' }).verdict).toBe('suspicious')
    expect(mockScanApk({ name: 'bank.apk' })).toEqual(mockScanApk({ name: 'bank.apk' }))
  })

  it('looks up the official and lookalike samples', () => {
    const official = mockLookupApp('Super Flashlight')
    expectAppContractShape(official)
    expect(official.verdict).toBe('safe')
    expect(official.fake_app.status).toBe('unverified')

    const lookalike = mockLookupApp('com.example.superflashlight')
    expectAppContractShape(lookalike)
    expect(lookalike.verdict).toBe('dangerous')
    expect(lookalike.fake_app.status).toBe('mismatch')
  })

  it('returns null for an unknown lookup', () => {
    expect(mockLookupApp('Another App')).toBeNull()
    expect(mockLookupApp('')).toBeNull()
  })

  it('never uses real-looking demo signer or hash values', () => {
    for (const query of ['Super Flashlight', 'com.example.superflashlight']) {
      const result = mockLookupApp(query)
      expect(result.sample_data).toBe(true)
      for (const value of [
        result.fake_app.expected_signer_sha256,
        result.fake_app.detected_signer_sha256,
        result.hashes?.sha256,
      ]) {
        expect(value == null || value.startsWith('demo-')).toBe(true)
      }
    }
  })
})
