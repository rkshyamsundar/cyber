import { describe, expect, it } from 'vitest'
import { MAX_APK_BYTES, formatFileSize, validateApkFile } from './apkFile'

function item(name, size = 1024, type = 'application/vnd.android.package-archive') {
  return { name, size, type }
}

describe('validateApkFile', () => {
  it('accepts a single APK', () => {
    expect(validateApkFile(item('app.apk'))).toBe('')
  })

  it('rejects missing, empty and oversized files', () => {
    expect(validateApkFile(null)).toMatch(/Choose a single/)
    expect(validateApkFile(item('app.apk', 0))).toMatch(/empty/)
    expect(validateApkFile(item('app.apk', MAX_APK_BYTES + 1))).toMatch(/over 50 MB/)
  })

  it('rejects bundles and non-APK files', () => {
    expect(validateApkFile(item('app.xapk'))).toMatch(/XAPK and split APK/)
    expect(validateApkFile(item('app.zip'))).toMatch(/single \.apk/)
    expect(validateApkFile(item('app.apk', 1024, 'text/plain'))).toMatch(/does not look like/)
  })
})

describe('formatFileSize', () => {
  it('uses compact units', () => {
    expect(formatFileSize(900)).toBe('900 B')
    expect(formatFileSize(1536)).toBe('1.5 KB')
    expect(formatFileSize(MAX_APK_BYTES)).toBe('50.0 MB')
  })
})
