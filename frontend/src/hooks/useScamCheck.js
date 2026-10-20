import { useState } from 'react'
import { checkMessage } from '../api'

/**
 * Single source of truth for the Scam Checker behaviour.
 * Used by the full checker page and the homepage preview so both
 * call the real /api/check contract and share validation + errors.
 */
export default function useScamCheck() {
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function run(nextText, nextUrl) {
    const t = nextText ?? text
    const u = nextUrl ?? url
    if (!t.trim() && !u.trim()) {
      setResult(null)
      setError('Paste a message or a link first, or pick an example.')
      return false
    }
    setError('')
    setLoading(true)
    try {
      const body = await checkMessage({ text: t, url: u })
      setResult(body)
      return true
    } catch (err) {
      setResult(null)
      setError(err.message)
      return false
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setResult(null)
    setError('')
  }

  return { text, setText, url, setUrl, result, error, loading, run, reset }
}
