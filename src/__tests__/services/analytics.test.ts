import { describe, it, expect } from 'vitest'
import { computeDashboard } from '../../services/analytics'
import type { Transaction, Budget, SavingsGoal } from '../../models/types'

function makeTx(overrides: Partial<Transaction> & { type: 'PRIHOD' | 'RASHOD' }): Transaction {
  return {
    id: crypto.randomUUID(),
    amountRsd: 1000,
    date: '2024-06-15',
    category: 'Test',
    ...overrides,
  }
}

describe('computeDashboard', () => {
  const month = 6
  const year = 2024

  it('computes income and expense totals', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: 100000, date: '2024-06-01' }),
      makeTx({ type: 'RASHOD', amountRsd: 30000, date: '2024-06-05' }),
      makeTx({ type: 'RASHOD', amountRsd: 20000, date: '2024-06-10' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(result.totalIncomeRsd).toBe(100000)
    expect(result.totalExpenseRsd).toBe(50000)
    expect(result.balanceRsd).toBe(50000)
  })

  it('filters transactions by month and year', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: 50000, date: '2024-06-01' }),
      makeTx({ type: 'PRIHOD', amountRsd: 30000, date: '2024-07-01' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(result.totalIncomeRsd).toBe(50000)
  })

  it('calculates savings percentage', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: 100000, date: '2024-06-01' }),
      makeTx({ type: 'RASHOD', amountRsd: 40000, date: '2024-06-05' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(result.savingsRsd).toBe(60000)
    expect(result.savingsPct).toBeCloseTo(60, 1)
  })

  it('calculates budget status', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'RASHOD', amountRsd: 20000, category: 'Hrana', date: '2024-06-01' }),
      makeTx({ type: 'RASHOD', amountRsd: 10000, category: 'Prevoz', date: '2024-06-05' }),
    ]
    const budgets: Budget[] = [
      { id: '1', month: 6, year: 2024, category: 'Hrana', limitRsd: 30000 },
      { id: '2', month: 6, year: 2024, category: 'Prevoz', limitRsd: 15000 },
    ]
    const result = computeDashboard(txs, budgets, [], month, year)
    expect(result.budgetStatus.usedPct).toBeCloseTo(66.67, 1)
    expect(result.budgetStatus.remainingRsd).toBe(15000)
  })

  it('returns all zeros for empty transactions', () => {
    const result = computeDashboard([], [], [], month, year)
    expect(result.totalIncomeRsd).toBe(0)
    expect(result.totalExpenseRsd).toBe(0)
    expect(result.balanceRsd).toBe(0)
    expect(result.savingsRsd).toBe(0)
    expect(result.savingsPct).toBe(0)
  })

  it('computes health score at max for perfect savings', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: 100000, date: '2024-06-01' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(result.healthScore).toBeGreaterThanOrEqual(80)
  })

  it('returns recent transactions sorted by date', () => {
    const txs: Transaction[] = [
      makeTx({ type: 'PRIHOD', amountRsd: 1000, date: '2024-06-01' }),
      makeTx({ type: 'PRIHOD', amountRsd: 2000, date: '2024-06-15' }),
      makeTx({ type: 'PRIHOD', amountRsd: 3000, date: '2024-06-10' }),
    ]
    const result = computeDashboard(txs, [], [], month, year)
    expect(result.recent.length).toBe(3)
    expect(result.recent[0].date).toBe('2024-06-15')
    expect(result.recent[1].date).toBe('2024-06-10')
    expect(result.recent[2].date).toBe('2024-06-01')
  })
})
