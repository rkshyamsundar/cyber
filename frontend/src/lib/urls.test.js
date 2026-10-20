import { describe, expect, it } from 'vitest'
import { extractUrls, findUrlRanges, limitText, normalizePastedText } from './urls'

describe('URL extraction', () => {
  it('finds plain, no-scheme and markdown links', () => {
    const text =
      'Open https://sbi.co.in/login or sbi-kyc.xyz/login, also [bank](http://192.168.0.10/verify).'
    expect(extractUrls(text)).toEqual([
      'https://sbi.co.in/login',
      'sbi-kyc.xyz/login',
      'http://192.168.0.10/verify',
    ])
  })

  it('de-duplicates case and trailing slashes', () => {
    expect(extractUrls('see Example.com/x and example.com/x/ and EXAMPLE.COM/x')).toEqual([
      'Example.com/x',
    ])
  })

  it('does not treat email addresses as links', () => {
    expect(extractUrls('Mail help@bank.com or user.name@chase.com')).toEqual([])
  })

  it('merges the optional link field and ignores duplicate matches', () => {
    expect(extractUrls('Visit sbi-kyc.xyz/login', 'https://sbi-kyc.xyz/login')).toEqual([
      'sbi-kyc.xyz/login',
      'https://sbi-kyc.xyz/login',
    ])
    expect(extractUrls('Visit sbi-kyc.xyz/login', 'sbi-kyc.xyz/login')).toEqual([
      'sbi-kyc.xyz/login',
    ])
  })

  it('returns character ranges for highlighting', () => {
    const ranges = findUrlRanges('Go to sbi-kyc.xyz/login now')
    expect(ranges).toHaveLength(1)
    expect(ranges[0].value).toBe('sbi-kyc.xyz/login')
    expect('Go to sbi-kyc.xyz/login now'.slice(ranges[0].start, ranges[0].end)).toBe(
      'sbi-kyc.xyz/login',
    )
  })

  it('normalizes pasted text and enforces the limit', () => {
    expect(normalizePastedText('  a\r\nb\tc\u00a0 ')).toBe('a\nb c')
    expect(limitText('a'.repeat(5001))).toEqual({ text: 'a'.repeat(5000), truncated: true })
  })
})
