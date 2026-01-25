import React, { createContext, useContext, useEffect } from 'react'
import { Theme, ThemeMode, ThemeConfig } from '../themes/types'
import { defaultDarkTheme } from '../themes/themes'
import { applyTheme } from '../themes/utils'

interface ThemeContextType {
  theme: Theme
  themeConfig: ThemeConfig
  availableThemes: Theme[]
  setTheme: (themeId: string) => void
  setMode: (mode: ThemeMode) => void
  toggleMode: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = defaultDarkTheme
  const themeConfig: ThemeConfig = { themeId: theme.id, mode: 'dark' }

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const setTheme = (_themeId: string) => {}
  const setMode = (_mode: ThemeMode) => {}
  const toggleMode = () => {}

  const value: ThemeContextType = {
    theme,
    themeConfig,
    availableThemes: [theme],
    setTheme,
    setMode,
    toggleMode
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
