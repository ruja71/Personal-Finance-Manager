import React from 'react'
import ReactDOM from 'react-dom/client'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { useAppTheme, AppThemeProvider } from './theme'
import { I18nProvider } from './modules/i18n/I18nProvider'
import { SettingsProvider } from './state/settings'
import { AppLockProvider } from './state/lock'
import { ErrorBoundary } from './utils/ErrorBoundary'
import { seedFromPublic } from './app-seed'
import './styles.css'

const RootApp = () => {
  const { theme } = useAppTheme()
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SettingsProvider>
        <I18nProvider>
          <AppLockProvider>
            <ErrorBoundary>
              <RouterProvider router={router} />
            </ErrorBoundary>
          </AppLockProvider>
        </I18nProvider>
      </SettingsProvider>
    </ThemeProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppThemeProvider>
      <RootApp />
    </AppThemeProvider>
  </React.StrictMode>
)

seedFromPublic()
