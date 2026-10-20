import { describe, expect, it } from 'vitest'
import permissionsFile from '../data/permissions.json'
import {
  RISK_CONFIG,
  isUtilityName,
  legacyRiskFor,
  scorePermissions,
  verdictFor,
} from './appRisk'

const catalog = permissionsFile.catalog

const existingPermissions = [
  ['READ_SMS', 'high', 'Can read incoming messages, including one-time codes.'],
  ['RECEIVE_SMS', 'high', 'Intercepts messages before you see them.'],
  ['BIND_ACCESSIBILITY_SERVICE', 'high', 'Can read your screen and tap for you.'],
  ['BIND_DEVICE_ADMIN', 'high', 'Device-owner level control — rarely justified.'],
  ['SYSTEM_ALERT_WINDOW', 'high', 'Can draw fake login screens over real apps.'],
  ['REQUEST_INSTALL_PACKAGES', 'high', 'Can install other apps without asking again.'],
  ['READ_CONTACTS', 'medium', 'Harvests your contact list for later targeting.'],
  ['READ_CALL_LOG', 'medium', 'Sees who you call and when.'],
  ['RECORD_AUDIO', 'medium', 'Microphone access with no clear need for a utility app.'],
  ['CAMERA', 'medium', 'Camera access — check whether the feature needs it.'],
  ['ACCESS_FINE_LOCATION', 'medium', 'Precise location tracking.'],
]

const requiredPermissions = [
  'READ_SMS',
  'RECEIVE_SMS',
  'SEND_SMS',
  'BIND_ACCESSIBILITY_SERVICE',
  'SYSTEM_ALERT_WINDOW',
  'BIND_DEVICE_ADMIN',
  'REQUEST_INSTALL_PACKAGES',
  'BIND_NOTIFICATION_LISTENER_SERVICE',
  'READ_CALL_LOG',
  'READ_CONTACTS',
  'READ_PHONE_STATE',
  'CALL_PHONE',
  'RECORD_AUDIO',
  'CAMERA',
  'MANAGE_EXTERNAL_STORAGE',
  'QUERY_ALL_PACKAGES',
  'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
]

describe('app risk config', () => {
  it('keeps one config for both verdict systems', () => {
    expect(RISK_CONFIG.thresholds).toEqual({ safeMax: 29, suspiciousMax: 64 })
    expect(RISK_CONFIG.legacyThresholds).toEqual({ mediumMin: 30, highMin: 60 })
    expect(RISK_CONFIG.weights).toEqual({ high: 25, medium: 10, utilityCombo: 20 })
    expect(RISK_CONFIG.scoreCap).toBe(100)
  })

  it('maps new verdict boundaries', () => {
    expect(verdictFor(0)).toBe('safe')
    expect(verdictFor(29)).toBe('safe')
    expect(verdictFor(30)).toBe('suspicious')
    expect(verdictFor(64)).toBe('suspicious')
    expect(verdictFor(65)).toBe('dangerous')
    expect(verdictFor(100)).toBe('dangerous')
    expect(verdictFor(140)).toBe('dangerous')
    expect(verdictFor(-10)).toBe('safe')
  })

  it('keeps legacy boundaries for the existing analyzer', () => {
    expect(legacyRiskFor(0)).toBe('Low')
    expect(legacyRiskFor(29)).toBe('Low')
    expect(legacyRiskFor(30)).toBe('Medium')
    expect(legacyRiskFor(59)).toBe('Medium')
    expect(legacyRiskFor(60)).toBe('High')
    expect(legacyRiskFor(100)).toBe('High')
  })

  it('matches utility names case-insensitively', () => {
    expect(isUtilityName('Super Flashlight')).toBe(true)
    expect(isUtilityName('AURORA TORCH')).toBe(true)
    expect(isUtilityName('Voice Recorder Pro')).toBe(true)
    expect(isUtilityName('Mobile Banking')).toBe(false)
    expect(isUtilityName(undefined)).toBe(false)
  })
})

describe('permission scoring', () => {
  it('keeps the Super Flashlight result identical', () => {
    const result = scorePermissions(
      'Super Flashlight',
      ['READ_SMS', 'BIND_ACCESSIBILITY_SERVICE'],
      catalog,
    )

    expect(result.score).toBe(70)
    expect(result.risk).toBe('High')
    expect(result.verdict).toBe('dangerous')
    expect(result.high).toBe(2)
    expect(result.medium).toBe(0)
    expect(result.combo).toBe(true)
    expect(result.flagged.map((permission) => permission.id)).toEqual([
      'READ_SMS',
      'BIND_ACCESSIBILITY_SERVICE',
    ])
  })

  it('keeps the existing weights and thresholds', () => {
    const oneHigh = scorePermissions('App', ['READ_SMS'], catalog)
    expect(oneHigh.score).toBe(25)
    expect(oneHigh.risk).toBe('Low')

    const twoHigh = scorePermissions('App', ['READ_SMS', 'RECEIVE_SMS'], catalog)
    expect(twoHigh.score).toBe(50)
    expect(twoHigh.risk).toBe('Medium')

    const twoHighOneMedium = scorePermissions(
      'App',
      ['READ_SMS', 'RECEIVE_SMS', 'CAMERA'],
      catalog,
    )
    expect(twoHighOneMedium.score).toBe(60)
    expect(twoHighOneMedium.risk).toBe('High')
    expect(twoHighOneMedium.verdict).toBe('suspicious')

    const twoMedium = scorePermissions('App', ['CAMERA', 'READ_CONTACTS'], catalog)
    expect(twoMedium.score).toBe(20)
    expect(twoMedium.risk).toBe('Low')
  })

  it('only applies the utility combo to a high-severity selection', () => {
    const utilityHigh = scorePermissions('Portable Torch', ['READ_SMS'], catalog)
    expect(utilityHigh.score).toBe(45)
    expect(utilityHigh.combo).toBe(true)

    const utilityMedium = scorePermissions('Calculator', ['CAMERA'], catalog)
    expect(utilityMedium.score).toBe(10)
    expect(utilityMedium.combo).toBe(false)

    const nonUtilityHigh = scorePermissions('Bank App', ['READ_SMS'], catalog)
    expect(nonUtilityHigh.score).toBe(25)
    expect(nonUtilityHigh.combo).toBe(false)
  })

  it('caps the score, ignores unknown ids and ignores duplicates', () => {
    const all = scorePermissions(
      'All Permissions',
      [...catalog.map((permission) => permission.id), catalog[0].id, 'NOT_A_PERMISSION'],
      catalog,
    )

    expect(all.score).toBe(100)
    expect(all.flagged).toHaveLength(catalog.length)
    expect(all.risk).toBe('High')
    expect(all.verdict).toBe('dangerous')
  })

  it('returns a safe empty result', () => {
    const result = scorePermissions('', [], catalog)
    expect(result).toMatchObject({
      flagged: [],
      high: 0,
      medium: 0,
      score: 0,
      risk: 'Low',
      verdict: 'safe',
      combo: false,
    })
  })
})

describe('permission knowledge', () => {
  it('keeps the existing 11 permissions in their original order', () => {
    expect(
      catalog.slice(0, existingPermissions.length).map((permission) => [
        permission.id,
        permission.level,
        permission.what.en,
      ]),
    ).toEqual(existingPermissions)
  })

  it('covers every required permission exactly once', () => {
    const ids = catalog.map((permission) => permission.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toEqual(expect.arrayContaining(requiredPermissions))
    expect(catalog.filter((permission) => permission.level === 'high')).toHaveLength(9)
    expect(catalog.filter((permission) => permission.level === 'medium')).toHaveLength(9)
  })

  it('has English and Hindi explanations for every permission', () => {
    for (const permission of catalog) {
      expect(permission.level === 'high' || permission.level === 'medium').toBe(true)
      expect(permission.label.en.trim()).not.toBe('')
      expect(permission.label.hi.trim()).not.toBe('')
      expect(permission.what.en.trim()).not.toBe('')
      expect(permission.what.hi.trim()).not.toBe('')
      expect(permission.why_scammers_want_it.en.trim()).not.toBe('')
      expect(permission.why_scammers_want_it.hi.trim()).not.toBe('')
    }
  })
})
