import { describe, it, expect } from 'vitest'
import { computeDashboard } from '../../services/analytics'
import type { Transaction, Budget } from '../../models/types'

function makeTx(overrides: Partial<Transaction> & { type: 'PRIHOD' | 'RASHOD' }): Transaction {
  return {
    id: crypto.randomUUID(),
    amountRsd: 1000,
    date: '2024-06-15',
    category: 'Test',
    ...overrides,
  }
}

describe('analyticsEdgeCases', () => {
  const month = 6
  const year = 2024

  it('income with zero expense = 100% savings rate', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: 50000, date: '2024-06-01' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(result.savingsPct).toBe(100)
    expect(result.healthScore).toBe(100)
  })

  it('only expenses with budget exceeded = 0% savings and reduced health score', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'RASHOD', amountRsd: 30000, category: 'Hrana', date: '2024-06-01' }),
    ]
    const budgets: Budget[] = [
      { id: '1', month: 6, year: 2024, category: 'Hrana', limitRsd: 10000 },
    ]
    const result = computeDashboard(txs, budgets, [], month, year)
    expect(result.savingsPct).toBe(0)
    expect(result.healthScore).toBe(50)
    expect(result.budgetStatus.usedPct).toBe(300)
  })

  it('budget exceeded = usedPct > 100', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'RASHOD', amountRsd: 50000, category: 'Hrana', date: '2024-06-01' }),
    ]
    const budgets: Budget[] = [
      { id: '1', month: 6, year: 2024, category: 'Hrana', limitRsd: 30000 },
    ]
    const result = computeDashboard(txs, budgets, [], month, year)
    expect(result.budgetStatus.usedPct).toBeGreaterThan(100)
    expect(result.budgetStatus.remainingRsd).toBe(0)
  })

  it('multiple months filtered correctly', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: 50000, date: '2024-06-01' }),
      makeTx({ type: 'PRIHOD', amountRsd: 30000, date: '2024-07-01' }),
      makeTx({ type: 'RASHOD', amountRsd: 10000, date: '2024-06-15' }),
      makeTx({ type: 'RASHOD', amountRsd: 20000, date: '2024-07-10' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(result.totalIncomeRsd).toBe(50000)
    expect(result.totalExpenseRsd).toBe(10000)
  })

  it('large numbers (millions) do not overflow', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: 5_000_000, date: '2024-06-01' }),
      makeTx({ type: 'RASHOD', amountRsd: 2_500_000, date: '2024-06-05' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(result.totalIncomeRsd).toBe(5_000_000)
    expect(result.totalExpenseRsd).toBe(2_500_000)
    expect(result.savingsRsd).toBe(2_500_000)
    expect(result.savingsPct).toBe(50)
  })

  it('negative values handled gracefully', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: -100, date: '2024-06-01' }),
      makeTx({ type: 'RASHOD', amountRsd: -50, date: '2024-06-05' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(typeof result.totalIncomeRsd).toBe('number')
    expect(typeof result.totalExpenseRsd).toBe('number')
    expect(typeof result.savingsPct).toBe('number')
    expect(typeof result.healthScore).toBe('number')
    expect(Number.isFinite(result.totalIncomeRsd)).toBe(true)
    expect(Number.isFinite(result.savingsPct)).toBe(true)
  })
})
