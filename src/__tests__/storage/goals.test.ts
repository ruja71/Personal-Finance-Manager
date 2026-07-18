import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockInvoke } = vi.hoisted(() => ({
  mockInvoke: vi.fn(),
}))

vi.mock('../../storage/tauri', () => ({
  tauriInvoke: mockInvoke,
  typeToRust: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
  rustToType: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
}))

import { goalsApi } from '../../storage/goals'

describe('goalsApi', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
  })

  it('list calls get_goals command', async () => {
    const mockGoals = [
      { id: '1', name: 'Letovanje', targetAmountRsd: 200000, targetDate: '2025-06-01', currentAmountRsd: 50000 },
    ]
    mockInvoke.mockResolvedValue(mockGoals)
    const list = await goalsApi.list()
    expect(list).toEqual(mockGoals)
    expect(mockInvoke).toHaveBeenCalledWith('get_goals')
  })

  it('save calls save_goal command', async () => {
    mockInvoke.mockResolvedValue(undefined)
    const goal = { id: '1', name: 'Letovanje', targetAmountRsd: 200000, targetDate: '2025-06-01', currentAmountRsd: 50000 }
    await goalsApi.save(goal)
    expect(mockInvoke).toHaveBeenCalledWith('save_goal', { goal })
  })

  it('remove calls delete_goal command', async () => {
    mockInvoke.mockResolvedValue(undefined)
    await goalsApi.remove('test-id')
    expect(mockInvoke).toHaveBeenCalledWith('delete_goal', { id: 'test-id' })
  })
})
