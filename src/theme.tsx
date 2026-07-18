import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { createTheme, PaletteMode } from '@mui/material'

type ThemeCtx = {
  mode: PaletteMode
  toggle: () => void
  setMode: (m: PaletteMode) => void
  theme: ReturnType<typeof createTheme>
}

const ThemeContext = createContext<ThemeCtx | null>(null)

export const AppThemeProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [mode, setModeState] = useState<PaletteMode>(() => (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))

  const setMode = useCallback((m: PaletteMode) => {
    setModeState(m)
    import('./storage/settings').then(({ settingsApi }) =>
      settingsApi.getSettings().then(s => {
        if (s) settingsApi.saveSettings({ ...s, theme: m })
      })
    )
  }, [])

  const toggle = useCallback(() => setModeState((m) => {
    const next = m === 'light' ? 'dark' : 'light'
    import('./storage/settings').then(({ settingsApi }) =>
      settingsApi.getSettings().then(s => {
        if (s) settingsApi.saveSettings({ ...s, theme: next })
      })
    )
    return next
  }), [setModeState])

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: '#0b6bcb' },
          secondary: { main: '#00bfa6' },
        },
        typography: {
          fontFamily: 'Inter, Roboto, Arial, Helvetica, sans-serif',
          fontSize: 14,
        },
        shape: { borderRadius: 12 },
      }),
    [mode]
  )
  return <ThemeContext.Provider value={{ mode, toggle, setMode, theme }}>{children}</ThemeContext.Provider>
}

export const useAppTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('ThemeContext nije inicijalizovan')
  return ctx
}
