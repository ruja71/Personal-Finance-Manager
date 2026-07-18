import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockInvoke } = vi.hoisted(() => ({
  mockInvoke: vi.fn(),
}))

vi.mock('../../storage/tauri', () => ({
  tauriInvoke: mockInvoke,
  typeToRust: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
  rustToType: (t: string) => t === 'PRIHOD' ? 'PRIHOD' : 'RASHOD',
}))

import { transactionsApi } from '../../storage/transactions'

describe('transactionsApi', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
  })

  it('list returns transactions with type mapped from tx_type', async () => {
    const mockTx = { id: '1', tx_type: 'PRIHOD', amount_rsd: 50000, date: '2024-06-15', category: 'Plata', description: '', note: '', tags: null, archived: null }
    mockInvoke.mockResolvedValue([mockTx])
    const list = await transactionsApi.list()
    expect(list).toHaveLength(1)
    expect(list[0].type).toBe('PRIHOD')
  })

  it('list handles empty response', async () => {
    mockInvoke.mockResolvedValue([])
    const list = await transactionsApi.list()
    expect(list).toEqual([])
  })

  it('save calls tauriInvoke with tx_type', async () => {
    mockInvoke.mockResolvedValue(undefined)
    const tx = { id: '1', type: 'PRIHOD' as const, amountRsd: 50000, date: '2024-06-15', category: 'Plata' }
    await transactionsApi.save(tx as any)
    expect(mockInvoke).toHaveBeenCalledWith('save_transaction', expect.objectContaining({
      tx: expect.objectContaining({ tx_type: 'PRIHOD' })
    }))
  })

  it('remove calls tauriInvoke with id', async () => {
    mockInvoke.mockResolvedValue(undefined)
    await transactionsApi.remove('test-id')
    expect(mockInvoke).toHaveBeenCalledWith('delete_transaction', { id: 'test-id' })
  })
})
