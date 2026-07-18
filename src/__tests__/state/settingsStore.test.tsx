import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'

const { mockGetSettings, mockSaveSettings } = vi.hoisted(() => ({
  mockGetSettings: vi.fn(),
  mockSaveSettings: vi.fn(),
}))

vi.mock('../../storage/settings', () => ({
  settingsApi: {
    getSettings: mockGetSettings,
    saveSettings: mockSaveSettings,
  },
}))

vi.mock('../../theme', () => ({
  AppThemeProvider: ({ children }: any) => children,
  useAppTheme: () => ({
    mode: 'light' as const,
    toggle: vi.fn(),
    setMode: vi.fn(),
    theme: {} as any,
  }),
}))

import { SettingsProvider, useSettings } from '../../state/settings'
import type { Settings } from '../../models/types'

function TestConsumer() {
  const { settings, setSettings } = useSettings()
  return (
    <div>
      <span data-testid="lang">{settings.lang}</span>
      <span data-testid="currency">{settings.currency}</span>
      <span data-testid="theme">{settings.theme}</span>
      <span data-testid="encryption">{String(settings.encryption)}</span>
      <span data-testid="timeout">{settings.sessionTimeoutMin}</span>
      <button data-testid="save-btn" onClick={() => setSettings({ ...settings, lang: 'en' })}>
        Change
      </button>
    </div>
  )
}

describe('SettingsProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('provides default settings', () => {
    mockGetSettings.mockResolvedValue(undefined)
    render(
      <SettingsProvider>
        <TestConsumer />
      </SettingsProvider>
    )
    expect(screen.getByTestId('lang').textContent).toBe('en')
    expect(screen.getByTestId('currency').textContent).toBe('RSD')
    expect(screen.getByTestId('theme').textContent).toBe('light')
    expect(screen.getByTestId('encryption').textContent).toBe('true')
    expect(screen.getByTestId('timeout').textContent).toBe('15')
  })

  it('loads settings from API on mount', async () => {
    const apiSettings: Settings = {
      lang: 'en',
      currency: 'USD',
      ratesEur: 1.0,
      ratesUsd: 1.0,
      theme: 'dark',
      encryption: false,
      sessionTimeoutMin: 5,
    }
    mockGetSettings.mockResolvedValue(apiSettings)
    render(
      <SettingsProvider>
        <TestConsumer />
      </SettingsProvider>
    )
    await waitFor(() => {
      expect(screen.getByTestId('lang').textContent).toBe('en')
    })
    expect(screen.getByTestId('currency').textContent).toBe('USD')
    expect(screen.getByTestId('theme').textContent).toBe('dark')
    expect(screen.getByTestId('encryption').textContent).toBe('false')
    expect(screen.getByTestId('timeout').textContent).toBe('5')
  })

  it('saves settings via API on setSettings', async () => {
    mockGetSettings.mockResolvedValue(undefined)
    mockSaveSettings.mockResolvedValue(undefined)
    render(
      <SettingsProvider>
        <TestConsumer />
      </SettingsProvider>
    )
    fireEvent.click(screen.getByTestId('save-btn'))
    await waitFor(() => {
      expect(mockSaveSettings).toHaveBeenCalledTimes(1)
    })
    expect(screen.getByTestId('lang').textContent).toBe('en')
  })
})
