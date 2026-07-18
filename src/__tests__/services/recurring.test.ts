import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockInvoke, mockSave } = vi.hoisted(() => ({
  mockInvoke: vi.fn(),
  mockSave: vi.fn(),
}))

vi.mock('../../storage/tauri', () => ({
  tauriInvoke: mockInvoke,
  typeToRust: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
  rustToType: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
}))

vi.mock('../../storage/transactions', () => ({
  transactionsApi: {
    save: mockSave,
  },
}))

import { generateRecurring } from '../../services/recurring'

describe('generateRecurring', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
    mockSave.mockReset()
  })

  it('does nothing when no recurring rules exist', async () => {
    mockInvoke.mockResolvedValue([])
    await generateRecurring()
    expect(mockSave).not.toHaveBeenCalled()
  })

  it('skips inactive rules', async () => {
    mockInvoke.mockImplementation((cmd: string) => {
      if (cmd === 'get_recurring') {
        return Promise.resolve([{ id: '1', prototype_json: JSON.stringify({ type: 'RASHOD', amountRsd: 1000, category: 'Hrana' }), recurrence: 'DAILY', nextRun: '2024-01-01T00:00:00.000Z', active: false }])
      }
      if (cmd === 'save_recurring') return Promise.resolve(undefined)
      return Promise.resolve([])
    })
    await generateRecurring()
    expect(mockSave).not.toHaveBeenCalled()
  })

  it('generates transactions for active daily rules in the past', async () => {
    mockInvoke.mockImplementation((cmd: string) => {
      if (cmd === 'get_recurring') {
        return Promise.resolve([{ id: '1', prototype_json: JSON.stringify({ type: 'RASHOD', amountRsd: 1000, category: 'Hrana' }), recurrence: 'DAILY', nextRun: '2024-01-01T00:00:00.000Z', active: true }])
      }
      if (cmd === 'save_recurring') return Promise.resolve(undefined)
      return Promise.resolve([])
    })
    await generateRecurring()
    expect(mockSave).toHaveBeenCalled()
  })

  it('respects MAX_GENERATIONS limit', async () => {
    mockInvoke.mockImplementation((cmd: string) => {
      if (cmd === 'get_recurring') {
        return Promise.resolve([{ id: '1', prototype_json: JSON.stringify({ type: 'RASHOD', amountRsd: 1000, category: 'Hrana' }), recurrence: 'DAILY', nextRun: '2020-01-01T00:00:00.000Z', active: true }])
      }
      if (cmd === 'save_recurring') return Promise.resolve(undefined)
      return Promise.resolve([])
    })
    await generateRecurring()
    expect(mockSave).toHaveBeenCalled()
    expect(mockSave.mock.calls.length).toBeLessThanOrEqual(365)
  })
})
