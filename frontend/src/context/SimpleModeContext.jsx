import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'cybersafe:simple-mode'

const DEFAULT_VALUE = { simpleMode: false, setSimpleMode: () => {}, toggle: () => {} }
const Ctx = createContext(DEFAULT_VALUE)

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** The OS setting always wins: reduced motion can never be opted out of. */
function initialSimpleMode() {
  if (prefersReducedMotion()) return true
  const stored = sessionStorage.getItem(KEY)
  if (stored !== null) return stored === '1'
  return false
}

export function SimpleModeProvider({ children }) {
  const [simpleMode, setSimpleMode] = useState(initialSimpleMode)

  useEffect(() => {
    sessionStorage.setItem(KEY, simpleMode ? '1' : '0')
    document.documentElement.classList.toggle('simple-mode', simpleMode)
  }, [simpleMode])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => {
      if (e.matches) {
        setSimpleMode(true)
        return
      }
      // The OS stopped asking for less motion — fall back to the reader's own choice.
      const stored = sessionStorage.getItem(KEY)
      setSimpleMode(stored === '1')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const value = useMemo(
    () => ({ simpleMode, setSimpleMode, toggle: () => setSimpleMode((v) => !v) }),
    [simpleMode],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSimpleMode() {
  return useContext(Ctx)
}
