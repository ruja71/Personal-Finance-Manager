import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { Settings } from '../models/types'
import { settingsApi } from '../storage/settings'

const SettingsCtx = createContext<{ settings: Settings; setSettings: (s: Settings)=>Promise<void> } | null>(null)

/**
 * React context provider that loads and manages application settings.
 * Fetches settings from the backend on mount, applies the theme, and
 * provides a setSettings function to persist changes.
 *
 * @param children - Child components to render within the settings context
 *
 * @example
 * <SettingsProvider>
 *   <App />
 * </SettingsProvider>
 */
export const SettingsProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [settings, setSettingsState] = useState<Settings>({
    lang: 'en',
    currency: 'RSD',
    ratesEur: 117.0,
    ratesUsd: 108.0,
    theme: 'light',
    encryption: true,
    sessionTimeoutMin: 15
  })

  useEffect(() => {
    settingsApi.getSettings().then((s) => {
      if (s) {
        setSettingsState(s)
        if (s.theme === 'dark' || s.theme === 'light') {
          import('../theme').then(({ useAppTheme }) => {
            try { useAppTheme().setMode(s.theme) } catch {}
          })
        }
      }
    })
  }, [])

  const setSettings = useCallback(async (s: Settings) => {
    await settingsApi.saveSettings(s)
    setSettingsState(s)
  }, [])

  return <SettingsCtx.Provider value={{ settings, setSettings }}>{children}</SettingsCtx.Provider>
}

/**
 * Hook that returns the current settings and a function to update them.
 * Must be used within a SettingsProvider.
 *
 * @returns An object with `settings` (current Settings) and `setSettings` (async updater)
 * @throws If used outside of SettingsProvider
 *
 * @example
 * const { settings, setSettings } = useSettings()
 * console.log(settings.theme)
 * await setSettings({ ...settings, theme: 'dark' })
 */
export const useSettings = () => {
  const ctx = useContext(SettingsCtx)
  if (!ctx) throw new Error('Settings context missing')
  return ctx
}
