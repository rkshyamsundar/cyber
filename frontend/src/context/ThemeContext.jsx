import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'cybersafe:theme'
const Ctx = createContext(null)

function getInitialTheme() {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // ignore
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light'
  }
  return 'dark'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => (typeof window !== 'undefined' ? getInitialTheme() : 'dark'))

  useEffect(() => {
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      // ignore
    }
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.classList.toggle('theme-light', theme === 'light')
    document.documentElement.classList.toggle('theme-dark', theme === 'dark')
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
