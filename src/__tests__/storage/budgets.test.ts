import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockInvoke } = vi.hoisted(() => ({
  mockInvoke: vi.fn(),
}))

vi.mock('../../storage/tauri', () => ({
  tauriInvoke: mockInvoke,
  typeToRust: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
  rustToType: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
}))

import { budgetsApi } from '../../storage/budgets'

describe('budgetsApi', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
  })

  it('list calls get_budgets command', async () => {
    const mockBudgets = [
      { id: '1', month: 6, year: 2024, category: 'Hrana', limitRsd: 30000 },
      { id: '2', month: 6, year: 2024, category: 'Prevoz', limitRsd: 15000 },
    ]
    mockInvoke.mockResolvedValue(mockBudgets)
    const list = await budgetsApi.list()
    expect(list).toEqual(mockBudgets)
    expect(mockInvoke).toHaveBeenCalledWith('get_budgets')
  })

  it('save calls save_budget command', async () => {
    mockInvoke.mockResolvedValue(undefined)
    const budget = { id: '1', month: 6, year: 2024, category: 'Hrana', limitRsd: 30000 }
    await budgetsApi.save(budget)
    expect(mockInvoke).toHaveBeenCalledWith('save_budget', { budget })
  })

  it('remove calls delete_budget command', async () => {
    mockInvoke.mockResolvedValue(undefined)
    await budgetsApi.remove('test-id')
    expect(mockInvoke).toHaveBeenCalledWith('delete_budget', { id: 'test-id' })
  })
})
