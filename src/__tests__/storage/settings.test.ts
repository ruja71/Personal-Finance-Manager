import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockInvoke } = vi.hoisted(() => ({
  mockInvoke: vi.fn(),
}))

vi.mock('../../storage/tauri', () => ({
  tauriInvoke: mockInvoke,
  typeToRust: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
  rustToType: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
}))

import { settingsApi } from '../../storage/settings'
import type { Settings } from '../../models/types'

describe('settingsApi', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
  })

  it('getSettings calls get_settings command', async () => {
    const mockSettings: Settings = {
      lang: 'sr',
      currency: 'RSD',
      ratesEur: 117.0,
      ratesUsd: 108.0,
      theme: 'light',
      encryption: true,
      sessionTimeoutMin: 15,
    }
    mockInvoke.mockResolvedValue(mockSettings)
    const result = await settingsApi.getSettings()
    expect(result).toEqual(mockSettings)
    expect(mockInvoke).toHaveBeenCalledWith('get_settings')
  })

  it('getSettings returns undefined when null', async () => {
    mockInvoke.mockResolvedValue(null)
    const result = await settingsApi.getSettings()
    expect(result).toBeUndefined()
  })

  it('saveSettings calls save_settings command', async () => {
    mockInvoke.mockResolvedValue(undefined)
    const mockSettings: Settings = {
      lang: 'en',
      currency: 'EUR',
      ratesEur: 1.0,
      ratesUsd: 0.92,
      theme: 'dark',
      encryption: false,
      sessionTimeoutMin: 5,
    }
    await settingsApi.saveSettings(mockSettings)
    expect(mockInvoke).toHaveBeenCalledWith('save_settings', { settings: mockSettings })
  })
})
