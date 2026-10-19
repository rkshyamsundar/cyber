const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '')

async function post(path, payload) {
  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error(
      'We could not reach the checker. Make sure the backend is running, then try again.',
    )
  }
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(body?.message || 'The checker could not read that input. Please try again.')
  }
  return body
}

export function checkMessage({ text, url }) {
  const payload = {}
  if (text && text.trim()) payload.text = text
  if (url && url.trim()) payload.url = url
  return post('/api/check', payload)
}

export async function getStats() {
  let res
  try {
    res = await fetch(`${BASE}/api/stats`)
  } catch {
    return null
  }
  if (!res.ok) return null
  return res.json().catch(() => null)
}
