import { create } from 'zustand'
import { logError } from '../utils/logger'
import { deriveKeyB64, hashPin, verifyPin, generateSalt } from './crypto'
import type { Settings } from '../models/types'

/**
 * Zustand store state for the application lock system.
 *
 * @property locked - Whether the app is currently locked
 * @property keyB64 - Base64-encoded encryption key (null when locked)
 * @property lastActivity - Timestamp of the last user activity
 * @property ensureUnlocked - Checks session timeout and locks if expired
 * @property lock - Locks the app and clears the encryption key
 * @property unlockWithPIN - Attempts to unlock with a PIN, derives key on success
 * @property updateActivity - Updates the last activity timestamp
 */
type State = {
  locked: boolean
  keyB64: string | null
  lastActivity: number
  ensureUnlocked: () => Promise<void>
  lock: () => void
  unlockWithPIN: (pin: string) => Promise<boolean>
  updateActivity: () => void
}

/**
 * Zustand store that manages application lock/unlock state and session timeout.
 * On unlock with a valid PIN, derives the encryption key used for data protection.
 * Automatically locks when the session timeout (from settings) is exceeded.
 */
export const useLockStore = create<State>((set, get) => ({
  locked: true,
  keyB64: null,
  lastActivity: Date.now(),
  updateActivity: () => set({ lastActivity: Date.now() }),
  lock: () => set({ locked: true, keyB64: null }),
  ensureUnlocked: async () => {
    try {
      const st = (await import('../storage/settings')).settingsApi
      const s = await st.getSettings()
      const timeout = (s?.sessionTimeoutMin ?? 15) * 60 * 1000
      if (Date.now() - get().lastActivity > timeout) {
        set({ locked: true, keyB64: null })
      }
    } catch (err) {
      logError('ensureUnlocked', err)
    }
  },
  unlockWithPIN: async (pin: string) => {
    try {
      const st = (await import('../storage/settings')).settingsApi
      const s = await st.getSettings()
      if (!s?.pinHash || !s?.pinSalt) {
        set({ locked: false, keyB64: null, lastActivity: Date.now() })
        return true
      }
      const ok = await verifyPin(pin, s.pinHash)
      if (!ok) return false
      const key = await deriveKeyB64(pin, s.pinSalt)
      set({ locked: false, keyB64: key, lastActivity: Date.now() })
      return true
    } catch (err) {
      logError('unlockWithPIN', err)
      return false
    }
  },
}))

/**
 * Sets up or changes the application PIN.
 * Generates a salt (or reuses existing), hashes the PIN, and saves it to settings.
 *
 * @param pin - The new PIN to set up
 * @throws If the settings API fails to load or save
 *
 * @example
 * await setupPIN('1234')
 */
export async function setupPIN(pin: string): Promise<void> {
  try {
    const st = (await import('../storage/settings')).settingsApi
    const s: Settings = (await st.getSettings()) || {
      lang: 'sr',
      currency: 'RSD',
      ratesEur: 117.0,
      ratesUsd: 108.0,
      theme: 'light',
      encryption: true,
      sessionTimeoutMin: 15
    }
    const salt = s.pinSalt || (await generateSalt())
    const pinHash = await hashPin(pin, salt)
    const updated: Settings = { ...s, pinSalt: salt, pinHash }
    await st.saveSettings(updated)
  } catch (err) {
    logError('setupPIN', err)
    throw err
  }
}
