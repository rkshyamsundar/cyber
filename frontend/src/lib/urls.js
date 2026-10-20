const MARKDOWN_LINK = /\[([^\]]*)\]\(\s*((?:https?:\/\/|www\.)[^)\s]+|[^)\s]+\.[a-z]{2,24}[^)\s]*)\s*\)/gi
const URL_RE =
  /(?:https?:\/\/|upi:\/\/|www\.)[^\s<>"'`]+|\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}(?::\d{2,5})?(?:\/[^\s<>"'`]*)?/gi
const IPV4_RE = /\b(?:\d{1,3}\.){3}\d{1,3}(?::\d{2,5})?(?:\/[^\s<>"'`]*)?/g

const TRAILING = `.,;:!?)]}></"'“”‘’`

export function normalizePastedText(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, ' ')
    .trim()
}

export function limitText(value, max = 5000) {
  const text = String(value ?? '')
  return text.length > max
    ? { text: text.slice(0, max), truncated: true }
    : { text, truncated: false }
}

function trimToken(value) {
  let start = 0
  let end = value.length
  while (start < end && TRAILING.includes(value[start])) start += 1
  while (end > start && TRAILING.includes(value[end - 1])) end -= 1
  return { value: value.slice(start, end), offset: start }
}

function isEmailContext(text, start, end) {
  return text[start - 1] === '@' || text[end] === '@'
}

function overlaps(ranges, start, end) {
  return ranges.some((r) => start < r.end && end > r.start)
}

export function findUrlRanges(text) {
  const source = String(text ?? '')
  if (!source) return []

  const ranges = []
  const masked = source.split('')

  for (const match of source.matchAll(MARKDOWN_LINK)) {
    const target = match[2]
    const start = match.index + match[0].indexOf(target)
    const end = start + target.length
    const { value } = trimToken(target)
    if (!value) continue
    ranges.push({ value, start, end: start + value.length })
    for (let i = match.index; i < match.index + match[0].length; i += 1) masked[i] = ' '
  }

  const scan = masked.join('')

  function collect(regex) {
    for (const match of scan.matchAll(regex)) {
      const raw = match[0]
      const start = match.index
      const end = start + raw.length
      if (overlaps(ranges, start, end)) continue
      const { value, offset } = trimToken(raw)
      if (!value) continue
      const realStart = start + offset
      const realEnd = realStart + value.length
      if (isEmailContext(source, realStart, realEnd)) continue
      ranges.push({ value, start: realStart, end: realEnd })
    }
  }

  collect(URL_RE)
  collect(IPV4_RE)

  ranges.sort((a, b) => a.start - b.start)

  const seen = new Set()
  return ranges.filter((range) => {
    const key = normalizeUrlKey(range.value)
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function normalizeUrlKey(value) {
  return String(value ?? '')
    .trim()
    .replace(/^[<("'“]+|[>"'”).,;:!?\]]+$/g, '')
    .replace(/\/+$/, '')
    .toLowerCase()
}

export function extractUrls(text, url) {
  const found = findUrlRanges(text).map((r) => r.value)
  const extra = String(url ?? '').trim()
  if (extra) found.push(extra)
  const seen = new Set()
  return found.filter((item) => {
    const key = normalizeUrlKey(item)
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}
