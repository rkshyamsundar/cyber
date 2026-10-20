export const RISK_CONFIG = Object.freeze({
  thresholds: Object.freeze({ safeMax: 29, suspiciousMax: 64 }),
  legacyThresholds: Object.freeze({ mediumMin: 30, highMin: 60 }),
  weights: Object.freeze({ high: 25, medium: 10, utilityCombo: 20 }),
  scoreCap: 100,
  utilityWords: Object.freeze([
    'flashlight',
    'torch',
    'wallpaper',
    'calculator',
    'ringtone',
    'voice recorder',
  ]),
})

function normalizeScore(value) {
  const score = Number(value)
  if (!Number.isFinite(score)) return 0
  return Math.max(0, Math.min(RISK_CONFIG.scoreCap, Math.round(score)))
}

export function verdictFor(score) {
  const normalized = normalizeScore(score)
  if (normalized <= RISK_CONFIG.thresholds.safeMax) return 'safe'
  if (normalized <= RISK_CONFIG.thresholds.suspiciousMax) return 'suspicious'
  return 'dangerous'
}

export function legacyRiskFor(score) {
  const normalized = normalizeScore(score)
  if (normalized >= RISK_CONFIG.legacyThresholds.highMin) return 'High'
  if (normalized >= RISK_CONFIG.legacyThresholds.mediumMin) return 'Medium'
  return 'Low'
}

export function isUtilityName(name) {
  const normalized = String(name ?? '').toLowerCase()
  return RISK_CONFIG.utilityWords.some((word) => normalized.includes(word))
}

export function scorePermissions(name, picked, catalog) {
  const selected = new Set(Array.isArray(picked) ? picked : [])
  const flagged = (Array.isArray(catalog) ? catalog : []).filter(
    (permission) => permission && selected.has(permission.id),
  )
  const high = flagged.filter((permission) => permission.level === 'high').length
  const medium = flagged.filter((permission) => permission.level === 'medium').length
  const combo = high > 0 && isUtilityName(name)
  const score = normalizeScore(
    high * RISK_CONFIG.weights.high +
      medium * RISK_CONFIG.weights.medium +
      (combo ? RISK_CONFIG.weights.utilityCombo : 0),
  )

  return {
    flagged,
    high,
    medium,
    score,
    risk: legacyRiskFor(score),
    verdict: verdictFor(score),
    combo,
  }
}
