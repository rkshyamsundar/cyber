import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'cybersafe:simple-mode'
const Ctx = createContext(null)

function initialSimpleMode() {
  const stored = sessionStorage.getItem(KEY)
  if (stored !== null) return stored === '1'
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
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
      if (e.matches) setSimpleMode(true)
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
