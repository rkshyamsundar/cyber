import { extractUrls, findUrlRanges } from './urls'

export const FLAG_LABELS = {
  shortened_url: 'Uses a link shortener that hides the real destination',
  ip_host: 'The link points at a raw number address, not a real website name',
  no_https: 'The link is not secure (no https)',
  lookalike_domain: 'The website name imitates a well-known brand',
  suspicious_tld: 'The website ends in a domain often used for spam',
  punycode: 'The link contains hidden characters that disguise its name',
  excessive_subdomains: 'The link has an unusual number of sub-parts',
  at_symbol_in_url: 'The link uses @ in a way that can hide the real address',
  upi_collect: 'This is a collect request, which can take money instead of sending it',
  unknown_payee: 'The payment recipient is not a known business',
}

const BRANDS = {
  sbi: { label: 'SBI', domains: ['sbi.co.in', 'onlinesbi.sbi', 'sbi.in'] },
  hdfc: { label: 'HDFC', domains: ['hdfcbank.com', 'hdfc.com', 'hdfcsec.com'] },
  icici: { label: 'ICICI', domains: ['icicibank.com', 'icici.com', 'icicilombard.com'] },
  axis: { label: 'Axis Bank', domains: ['axisbank.co.in', 'axisbank.com'] },
  chase: { label: 'Chase', domains: ['chase.com'] },
  rbi: { label: 'RBI', domains: ['rbi.org.in', 'rbidraft.rbi.org.in'] },
  paytm: { label: 'Paytm', domains: ['paytm.com'] },
  phonepe: { label: 'PhonePe', domains: ['phonepe.com'] },
  paypal: { label: 'PayPal', domains: ['paypal.com', 'paypal.in'] },
  amazon: { label: 'Amazon', domains: ['amazon.in', 'amazon.com'] },
  flipkart: { label: 'Flipkart', domains: ['flipkart.com'] },
}

const SHORTENERS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'ow.ly',
  'rebrand.ly',
  's.id',
  'lnkd.in',
]

const SUSPICIOUS_TLDS = [
  'top',
  'xyz',
  'click',
  'buzz',
  'loan',
  'monster',
  'rest',
  'ru',
  'cn',
  'tk',
  'ml',
  'cf',
  'gq',
  'zip',
  'mov',
  'online',
  'site',
  'shop',
]

const RULES = [
  {
    code: 'URGENCY',
    label: 'Pressures you to act immediately',
    weight: 15,
    test: /\b(immediately|within 24 hours|last warning|last chance|act now|act fast|right away|expires today|urgent)\b/i,
  },
  {
    code: 'AUTHORITY_IMPERSONATION',
    label: 'Claims to be a police, government or bank official',
    weight: 20,
    test: /\b(cbi|police|customs|court|rbi|officer|government|govt|income tax|state bank|sbi|hdfc|icici|axis bank|chase|bank)\b/i,
  },
  {
    code: 'DIGITAL_ARREST',
    label: 'Uses digital-arrest scripting',
    weight: 25,
    test: /\b(digital arrest|video call|do not disconnect|case registered|arrest warrant|money laundering|parcel seized)\b/i,
  },
  {
    code: 'SECRECY_ISOLATION',
    label: 'Tells you to keep it secret or stay on the call',
    weight: 20,
    test: /\b(do not tell anyone|don't tell anyone|stay on the call|keep this confidential|tell no one|do not discuss this)\b/i,
  },
  {
    code: 'PAYMENT_PRESSURE',
    label: 'Demands money, a transfer or payment details',
    weight: 20,
    test: /\b(transfer|upi|verification deposit|gift cards?|crypto|pay fine|account number|bitcoin)\b/i,
  },
  {
    code: 'CREDENTIAL_REQUEST',
    label: 'Asks for OTP, PIN, password or identity details',
    weight: 20,
    test: /\b(otp|pin|password|cvv|kyc update|kyc|aadhaar|aadhar|pan number)\b/i,
  },
  {
    code: 'ACCOUNT_THREAT',
    label: 'Threatens to block or freeze your account',
    weight: 15,
    test: /\b(account (?:will be|is|has been) (?:blocked|locked|suspended|frozen)|will be blocked|account freezes)\b/i,
  },
  {
    code: 'BRAND_ACCOUNT_THREAT',
    label: 'A bank name is used to threaten your account or KYC',
    weight: 35,
    test: null,
  },
]

const ADVICE = {
  safe: 'Nothing obvious stands out. Never share an OTP, PIN or password with anyone who calls, and if a message pressures you later, check it here first.',
  suspicious:
    "Treat this with care. Do not click links or pay anything. Verify by calling the official number from the bank's website or app, not the number in the message.",
  scam: 'Do not reply, click or pay. Block the sender. If you already paid or shared details, contact your bank now and report it on the national cybercrime portal or at your police station.',
}

const SCREENSHOT_SCAM =
  'SBI KYC ALERT: Your account will be blocked. Update KYC immediately at sbi-kyc.xyz/login'
const SCREENSHOT_SAFE = 'Your OTP is 123456. Do not share it with anyone.'

function brandThreat(haystack) {
  const brand = haystack.match(/\b(chase|sbi|hdfc|icici|axis)\b/i)
  const threat = haystack.match(/\b(locked|blocked|suspended|frozen|kyc)\b/i)
  if (!brand || !threat) return null
  return {
    code: 'BRAND_ACCOUNT_THREAT',
    label: 'A bank name is used to threaten your account or KYC',
    evidence: `${brand[0]} … ${threat[0]}`,
    weight: 35,
  }
}

function hostOf(raw) {
  if (/^upi:\/\//i.test(raw)) return ''
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `http://${raw}`).hostname.toLowerCase()
  } catch {
    return ''
  }
}

function analyzeUpi(raw) {
  let params
  try {
    params = new URL(raw).searchParams
  } catch {
    params = new URLSearchParams(raw.split('?')[1] || '')
  }
  const payee = params.get('pa') || ''
  const amount = params.get('am') || ''
  const mode = (params.get('mode') || '').toLowerCase()
  const flags = ['unknown_payee']
  if (mode === 'collect' || amount === '0') flags.unshift('upi_collect')
  return {
    url: raw,
    domain: payee || 'UPI payment',
    imitates: null,
    domain_age_days: null,
    shortened: false,
    redirects: [],
    https: true,
    flags,
    reason: flags.includes('upi_collect')
      ? 'This is a UPI collect request. Approving it can take money from you, not send money to you.'
      : 'This UPI request asks you to pay a recipient that cannot be verified.',
  }
}

function analyzeUrl(raw) {
  if (/^upi:\/\//i.test(raw)) return analyzeUpi(raw)
  const host = hostOf(raw)
  if (!host) return null
  const domain = host.replace(/^www\./, '')
  const flags = []
  let imitates = null

  if (SHORTENERS.some((s) => domain === s || domain.endsWith(`.${s}`))) {
    flags.push('shortened_url')
  }
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) flags.push('ip_host')
  if (!/^https:\/\//i.test(raw)) flags.push('no_https')
  if (raw.includes('@')) flags.push('at_symbol_in_url')

  for (const [token, brand] of Object.entries(BRANDS)) {
    if (!domain.includes(token)) continue
    const official = brand.domains.some(
      (d) => domain === d || domain.endsWith(`.${d}`),
    )
    if (!official) {
      flags.push('lookalike_domain')
      imitates = brand.label
    }
    break
  }

  const tld = domain.split('.').pop()
  if (SUSPICIOUS_TLDS.includes(tld)) flags.push('suspicious_tld')
  if (host.includes('xn--') || /[^\u0020-\u007e]/.test(host)) flags.push('punycode')
  if (host.split('.').length >= 5) flags.push('excessive_subdomains')

  const unique = [...new Set(flags)]
  const parts = []
  if (unique.includes('lookalike_domain') && imitates) {
    parts.push(`The domain copies ${imitates}'s name but is not the official site.`)
  }
  if (unique.includes('shortened_url')) parts.push('The link is shortened, so the real destination is hidden.')
  if (unique.includes('ip_host')) parts.push('The link points at a raw number address, not a normal website name.')
  if (unique.includes('no_https')) parts.push('The connection is not encrypted (no https).')
  if (unique.includes('suspicious_tld')) parts.push('The domain ending is often used for spam.')
  if (unique.includes('punycode')) parts.push('The link contains disguised characters.')
  if (unique.includes('excessive_subdomains')) parts.push('The link uses an unusual number of sub-parts.')
  if (unique.includes('at_symbol_in_url')) parts.push('The link uses @ in a way that can hide the real address.')
  if (parts.length === 0) parts.push('No obvious link problem was found by the offline check.')

  return {
    url: raw,
    domain,
    imitates,
    domain_age_days: null,
    shortened: unique.includes('shortened_url'),
    redirects: unique.includes('shortened_url') ? ['Destination hidden by the shortener'] : [],
    https: /^https:\/\//i.test(raw),
    flags: unique,
    reason: parts.join(' '),
  }
}

function verdictFor(score) {
  if (score <= 29) return 'safe'
  if (score <= 59) return 'suspicious'
  return 'scam'
}

function scamTypeFor(verdict, codes) {
  if (verdict === 'safe') return 'unknown'
  if (codes.has('DIGITAL_ARREST')) return 'digital_arrest'
  if (codes.has('AUTHORITY_IMPERSONATION') || codes.has('CREDENTIAL_REQUEST')) return 'phishing'
  return 'other'
}

function buildHighlights(text, reasons) {
  if (!text) return []
  const ranges = []
  const linkRanges = findUrlRanges(text)
  for (const link of linkRanges) {
    ranges.push({ start: link.start, end: link.end, kind: 'link', label: 'Link in the message' })
  }
  for (const reason of reasons) {
    const evidence = String(reason.evidence || '').trim()
    if (!evidence || evidence.includes(' … ')) continue
    const index = text.toLowerCase().indexOf(evidence.toLowerCase())
    if (index < 0) continue
    const start = index
    const end = index + evidence.length
    if (ranges.some((r) => start < r.end && end > r.start)) continue
    ranges.push({ start, end, kind: 'reason', label: reason.label })
  }
  return ranges.sort((a, b) => a.start - b.start).slice(0, 20)
}

export function mockCheck({ text = '', url = '' } = {}) {
  const body = String(text || '')
  const haystack = [body, url].filter(Boolean).join('\n')
  const reasons = []
  const codes = new Set()
  let score = 0

  for (const rule of RULES) {
    const match = rule.test ? haystack.match(rule.test) : brandThreat(haystack)
    if (!match) continue
    const evidence = Array.isArray(match) ? match[0] : match.evidence
    reasons.push({ code: rule.code, label: rule.label, evidence })
    codes.add(rule.code)
    score += rule.weight
  }

  const combos = [
    {
      code: 'COMBINATION_AUTHORITY_PAYMENT',
      label: 'A supposed authority demanding money',
      needs: ['AUTHORITY_IMPERSONATION', 'PAYMENT_PRESSURE'],
      weight: 15,
    },
    {
      code: 'COMBINATION_SECRECY_PAYMENT',
      label: 'Demands secrecy while asking for money',
      needs: ['SECRECY_ISOLATION', 'PAYMENT_PRESSURE'],
      weight: 15,
    },
  ]

  for (const combo of combos) {
    if (!combo.needs.every((code) => codes.has(code))) continue
    const evidence = combo.needs
      .map((code) => reasons.find((r) => r.code === code)?.evidence || '')
      .join(' + ')
    reasons.push({ code: combo.code, label: combo.label, evidence })
    score += combo.weight
  }

  const links = extractUrls(body, url)
  const analyses = links.map(analyzeUrl).filter(Boolean)
  const flags = []
  for (const analysis of analyses) {
    for (const flag of analysis.flags) {
      if (flags.includes(flag)) continue
      flags.push(flag)
      reasons.push({ code: flag.toUpperCase(), label: FLAG_LABELS[flag], evidence: analysis.url })
      score += flag === 'upi_collect' ? 50 : 15
    }
  }

  score = Math.min(score, 100)
  const verdict = verdictFor(score)

  return {
    verdict,
    score,
    scam_type: scamTypeFor(verdict, codes),
    reasons,
    link_flags: flags,
    advice: ADVICE[verdict],
    explanation: null,
    degraded: false,
    highlights: buildHighlights(body, reasons),
    urls_found: analyses,
  }
}

export function mockExtractScreenshot(file) {
  const name = String(file?.name || '').toLowerCase()
  if (name.includes('empty') || name.includes('blank')) {
    return { text: '', degraded: false, engine: 'mock-ocr' }
  }
  if (name.includes('safe')) {
    return { text: SCREENSHOT_SAFE, degraded: false, engine: 'mock-ocr' }
  }
  return { text: SCREENSHOT_SCAM, degraded: false, engine: 'mock-ocr' }
}

export const BANK_HELPLINES = [
  {
    id: 'state-bank-of-india',
    name: 'State Bank of India',
    aliases: ['SBI'],
    category: 'public',
    helpline_247: null,
    alt_numbers: [],
    fraud_email: null,
    source_url: null,
    last_verified: null,
    needs_verification: true,
  },
  {
    id: 'hdfc-bank',
    name: 'HDFC Bank',
    aliases: ['HDFC'],
    category: 'private',
    helpline_247: null,
    alt_numbers: [],
    fraud_email: null,
    source_url: null,
    last_verified: null,
    needs_verification: true,
  },
  {
    id: 'icici-bank',
    name: 'ICICI Bank',
    aliases: ['ICICI'],
    category: 'private',
    helpline_247: null,
    alt_numbers: [],
    fraud_email: null,
    source_url: null,
    last_verified: null,
    needs_verification: true,
  },
  {
    id: 'axis-bank',
    name: 'Axis Bank',
    aliases: ['Axis'],
    category: 'private',
    helpline_247: null,
    alt_numbers: [],
    fraud_email: null,
    source_url: null,
    last_verified: null,
    needs_verification: true,
  },
  {
    id: 'punjab-national-bank',
    name: 'Punjab National Bank',
    aliases: ['PNB'],
    category: 'public',
    helpline_247: null,
    alt_numbers: [],
    fraud_email: null,
    source_url: null,
    last_verified: null,
    needs_verification: true,
  },
  {
    id: 'bank-of-baroda',
    name: 'Bank of Baroda',
    aliases: ['BoB'],
    category: 'public',
    helpline_247: null,
    alt_numbers: [],
    fraud_email: null,
    source_url: null,
    last_verified: null,
    needs_verification: true,
  },
  {
    id: 'canara-bank',
    name: 'Canara Bank',
    aliases: ['Canara'],
    category: 'public',
    helpline_247: null,
    alt_numbers: [],
    fraud_email: null,
    source_url: null,
    last_verified: null,
    needs_verification: true,
  },
  {
    id: 'kotak-mahindra-bank',
    name: 'Kotak Mahindra Bank',
    aliases: ['Kotak'],
    category: 'private',
    helpline_247: null,
    alt_numbers: [],
    fraud_email: null,
    source_url: null,
    last_verified: null,
    needs_verification: true,
  },
]

export function getBankHelplinesMock() {
  return BANK_HELPLINES
}

export function mockWait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener?.('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(timer)
      signal?.removeEventListener?.('abort', onAbort)
      reject(new DOMException('Aborted', 'AbortError'))
    }
    signal?.addEventListener?.('abort', onAbort)
  })
}

