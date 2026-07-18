import type { Settings } from '../models/types'
import { tauriInvoke } from './tauri'

export const settingsApi = {
  /**
   * Retrieves application settings from the backend.
   * Returns undefined when no settings have been saved yet.
   *
   * @returns A promise resolving to the settings object, or undefined if not set
   *
   * @example
   * const settings = await settingsApi.getSettings()
   * if (settings) console.log(settings.theme)
   */
  async getSettings(): Promise<Settings | undefined> {
    return tauriInvoke<Settings | null>('get_settings').then((s) => s ?? undefined)
  },

  /**
   * Saves application settings to the backend.
   *
   * @param s - The full settings object to persist
   * @returns A promise that resolves when the settings have been saved
   *
   * @example
   * await settingsApi.saveSettings({ lang: 'en', currency: 'EUR', ratesEur: 117, ratesUsd: 108, theme: 'dark', encryption: true, sessionTimeoutMin: 15 })
   */
  async saveSettings(s: Settings): Promise<void> {
    return tauriInvoke<void>('save_settings', { settings: s })
  }
}
