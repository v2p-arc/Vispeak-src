'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type ThemeMode = 'dark' | 'light'
export type AccentColor = 'orange' | 'white' | 'black'

interface ThemeContextValue {
  theme: ThemeMode
  accent: AccentColor
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  setAccent: (accent: AccentColor) => void
}

const STORAGE_KEY = 'vispeak-site-theme'

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({
  children,
  forcedTheme,
}: {
  children: ReactNode
  forcedTheme?: ThemeMode
}) {
  const [theme, setThemeState] = useState<ThemeMode>(forcedTheme ?? 'dark')
  const [accent, setAccentState] = useState<AccentColor>('orange')

  useEffect(() => {
    if (forcedTheme) {
      setThemeState(forcedTheme)
      document.documentElement.dataset.theme = forcedTheme
      return
    }

    const params = new URLSearchParams(window.location.search)
    if (params.get('embed') === '1') {
      setThemeState('dark')
      document.documentElement.dataset.theme = 'dark'
      return
    }

    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') {
      setThemeState(saved)
      document.documentElement.dataset.theme = saved
    } else {
      document.documentElement.dataset.theme = 'dark'
    }
  }, [forcedTheme])

  const setTheme = (nextTheme: ThemeMode) => {
    setThemeState(nextTheme)
    document.documentElement.dataset.theme = nextTheme
    if (!forcedTheme) {
      window.localStorage.setItem(STORAGE_KEY, nextTheme)
    }
  }

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  const setAccent = (nextAccent: AccentColor) => {
    setAccentState(nextAccent)
    document.documentElement.dataset.accent = nextAccent
  }

  return (
    <ThemeContext.Provider value={{ theme, accent, setTheme, toggleTheme, setAccent }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }
  return ctx
}
