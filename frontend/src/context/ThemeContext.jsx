import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'cybersafe:theme'
const Ctx = createContext(null)

function systemTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark'
}

function getInitialTheme() {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // ignore
  }
  return systemTheme()
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() =>
    typeof window !== 'undefined' ? getInitialTheme() : 'dark',
  )

  useEffect(() => {
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      // ignore
    }
    const root = document.documentElement
    root.setAttribute('data-theme', theme)
    root.style.colorScheme = theme
  }, [theme])

  const value = useMemo(
    () => ({ theme, setTheme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }),
    [theme],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useTheme() {
  return useContext(Ctx)
}
