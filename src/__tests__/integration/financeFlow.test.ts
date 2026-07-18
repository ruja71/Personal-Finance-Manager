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
import { budgetsApi } from '../../storage/budgets'
import { goalsApi } from '../../storage/goals'
import { computeDashboard } from '../../services/analytics'
import { generateRecurring } from '../../services/recurring'
import { exportCSV, exportXLSX, exportPDF } from '../../services/export'
import type { Transaction, Budget, SavingsGoal } from '../../models/types'

describe('financeFlow integration', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
  })

  it('add transaction -> list includes it -> delete it -> list is empty', async () => {
    const tx: Transaction = {
      id: 'tx-1',
      type: 'PRIHOD',
      amountRsd: 100000,
      date: '2024-06-15',
      category: 'Plata',
    }

    mockInvoke.mockResolvedValueOnce(undefined)
    await transactionsApi.save(tx)
    expect(mockInvoke).toHaveBeenCalledWith(
      'save_transaction',
      expect.objectContaining({
        tx: expect.objectContaining({ tx_type: 'PRIHOD' }),
      })
    )

    mockInvoke.mockResolvedValueOnce([{ ...tx, tx_type: tx.type }])
    const list = await transactionsApi.list()
    expect(list).toHaveLength(1)
    expect(list[0].id).toBe('tx-1')

    mockInvoke.mockResolvedValueOnce(undefined)
    await transactionsApi.remove('tx-1')
    expect(mockInvoke).toHaveBeenCalledWith('delete_transaction', { id: 'tx-1' })

    mockInvoke.mockResolvedValueOnce([])
    const emptyList = await transactionsApi.list()
    expect(emptyList).toEqual([])
  })

  it('add transaction -> computeDashboard reflects the new data', async () => {
    const tx: Transaction = {
      id: 'tx-2',
      type: 'PRIHOD',
      amountRsd: 50000,
      date: '2024-06-10',
      category: 'Plata',
    }

    mockInvoke.mockResolvedValueOnce(undefined)
    await transactionsApi.save(tx)

    const stats = computeDashboard([tx], [], [], 6, 2024)

    expect(stats.totalIncomeRsd).toBe(50000)
    expect(stats.totalExpenseRsd).toBe(0)
    expect(stats.balanceRsd).toBe(50000)
    expect(stats.savingsRsd).toBe(50000)
    expect(stats.healthScore).toBeGreaterThanOrEqual(50)
  })

  it('generate recurring -> verify transactions are saved', async () => {
    mockInvoke.mockImplementation((cmd: string) => {
      if (cmd === 'get_recurring') {
        return Promise.resolve([
          {
            id: 'rec-1',
            prototype_json: JSON.stringify({
              type: 'RASHOD',
              amountRsd: 1000,
              category: 'Hrana',
            }),
            recurrence: 'DAILY',
            nextRun: '2024-06-01T00:00:00.000Z',
            active: true,
          },
        ])
      }
      if (cmd === 'save_recurring') return Promise.resolve(undefined)
      if (cmd === 'save_transaction') return Promise.resolve(undefined)
      return Promise.resolve([])
    })

    await generateRecurring()

    const saveCalls = mockInvoke.mock.calls.filter(
      (c: any[]) => c[0] === 'save_transaction'
    )
    expect(saveCalls.length).toBeGreaterThan(0)
    saveCalls.forEach((call: any[]) => {
      expect(call[1].tx.amountRsd).toBe(1000)
      expect(call[1].tx.category).toBe('Hrana')
    })
  })

  it('export transactions -> verify CSV/XLSX blobs are created', () => {
    const txs: Transaction[] = [
      {
        id: '1',
        type: 'PRIHOD',
        amountRsd: 50000,
        date: '2024-06-15',
        category: 'Plata',
      },
      {
        id: '2',
        type: 'RASHOD',
        amountRsd: 2000,
        date: '2024-06-16',
        category: 'Hrana',
      },
    ]

    const csvBlob = exportCSV(txs)
    expect(csvBlob).toBeInstanceOf(Blob)
    expect(csvBlob.type).toContain('csv')

    const xlsxBytes = exportXLSX(txs, [], [])
    expect(xlsxBytes).toBeInstanceOf(Uint8Array)
    expect(xlsxBytes.length).toBeGreaterThan(0)
  })
})
