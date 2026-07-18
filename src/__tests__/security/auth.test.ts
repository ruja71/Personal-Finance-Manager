import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockInvoke, mockGetSettings, mockSaveSettings } = vi.hoisted(() => ({
  mockInvoke: vi.fn(),
  mockGetSettings: vi.fn(),
  mockSaveSettings: vi.fn(),
}))

vi.mock('../../storage/tauri', () => ({
  tauriInvoke: mockInvoke,
  typeToRust: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
  rustToType: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
}))

vi.mock('../../storage/settings', () => ({
  settingsApi: {
    getSettings: mockGetSettings,
    saveSettings: mockSaveSettings,
  },
}))

import { useLockStore, setupPIN } from '../../security/auth'

describe('useLockStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useLockStore.setState({ locked: true, keyB64: null, lastActivity: Date.now() })
  })

  it('starts in locked state', () => {
    const state = useLockStore.getState()
    expect(state.locked).toBe(true)
    expect(state.keyB64).toBeNull()
  })

  it('lock sets locked to true and clears key', () => {
    useLockStore.setState({ locked: false, keyB64: 'test-key' })
    useLockStore.getState().lock()
    const state = useLockStore.getState()
    expect(state.locked).toBe(true)
    expect(state.keyB64).toBeNull()
  })

  it('updateActivity refreshes lastActivity', () => {
    const before = useLockStore.getState().lastActivity
    useLockStore.getState().updateActivity()
    expect(useLockStore.getState().lastActivity).toBeGreaterThanOrEqual(before)
  })

  it('ensureUnlocked locks after session timeout', async () => {
    const oldNow = 1000000
    vi.setSystemTime(oldNow)
    useLockStore.setState({ locked: false, keyB64: 'test', lastActivity: oldNow - 20 * 60 * 1000 })
    mockInvoke.mockImplementation((cmd: string) => {
      if (cmd === 'get_settings') return Promise.resolve({ sessionTimeoutMin: 15 })
      return Promise.resolve(undefined)
    })
    mockGetSettings.mockResolvedValue({ sessionTimeoutMin: 15 })

    await useLockStore.getState().ensureUnlocked()
    const state = useLockStore.getState()
    expect(state.locked).toBe(true)
    expect(state.keyB64).toBeNull()
    vi.useRealTimers()
  })

  it('unlockWithPIN verifies and derives key', async () => {
    mockGetSettings.mockResolvedValue({ pinHash: 'hash', pinSalt: 'salt' })
    mockInvoke.mockImplementation((cmd: string) => {
      if (cmd === 'verify_pin') return Promise.resolve(true)
      if (cmd === 'derive_key') return Promise.resolve('derived-key-b64')
      return Promise.resolve(undefined)
    })

    const result = await useLockStore.getState().unlockWithPIN('1234')
    expect(result).toBe(true)
    const state = useLockStore.getState()
    expect(state.locked).toBe(false)
    expect(state.keyB64).toBe('derived-key-b64')
  })

  it('unlockWithPIN returns false for wrong pin', async () => {
    mockGetSettings.mockResolvedValue({ pinHash: 'hash', pinSalt: 'salt' })
    mockInvoke.mockImplementation((cmd: string) => {
      if (cmd === 'verify_pin') return Promise.resolve(false)
      return Promise.resolve(undefined)
    })

    const result = await useLockStore.getState().unlockWithPIN('wrong')
    expect(result).toBe(false)
    expect(useLockStore.getState().locked).toBe(true)
  })

  it('unlockWithPIN succeeds with no pin set', async () => {
    mockGetSettings.mockResolvedValue({ pinHash: null, pinSalt: null })
    mockInvoke.mockImplementation(() => Promise.resolve(undefined))

    const result = await useLockStore.getState().unlockWithPIN('')
    expect(result).toBe(true)
    expect(useLockStore.getState().locked).toBe(false)
  })
})

describe('setupPIN', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('generates salt and hash for new pin', async () => {
    mockGetSettings.mockResolvedValue(null)
    mockSaveSettings.mockResolvedValue(undefined)
    mockInvoke.mockImplementation((cmd: string) => {
      if (cmd === 'generate_salt') return Promise.resolve('new-salt')
      if (cmd === 'hash_pin') return Promise.resolve('hashed-pin')
      return Promise.resolve(undefined)
    })

    await setupPIN('1234')
    expect(mockSaveSettings).toHaveBeenCalled()
    const saved = mockSaveSettings.mock.calls[0][0]
    expect(saved.pinSalt).toBe('new-salt')
    expect(saved.pinHash).toBe('hashed-pin')
  })
})
