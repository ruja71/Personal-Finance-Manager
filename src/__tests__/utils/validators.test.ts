import { describe, it, expect } from 'vitest'
import { TransactionSchema, BudgetSchema, SavingsGoalSchema, SettingsSchema, validateOrThrow } from '../../utils/validators'

describe('TransactionSchema', () => {
  it('validates a correct transaction', () => {
    const tx = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      type: 'PRIHOD' as const,
      amountRsd: 50000,
      date: '2024-06-15',
      category: 'Plata',
    }
    expect(TransactionSchema.safeParse(tx).success).toBe(true)
  })

  it('rejects negative amount', () => {
    const tx = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      type: 'RASHOD' as const,
      amountRsd: -100,
      date: '2024-06-15',
      category: 'Hrana',
    }
    expect(TransactionSchema.safeParse(tx).success).toBe(false)
  })

  it('rejects invalid type', () => {
    const tx = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      type: 'INVALID',
      amountRsd: 100,
      date: '2024-06-15',
      category: 'Test',
    }
    expect(TransactionSchema.safeParse(tx).success).toBe(false)
  })

  it('rejects empty category', () => {
    const tx = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      type: 'PRIHOD' as const,
      amountRsd: 100,
      date: '2024-06-15',
      category: '',
    }
    expect(TransactionSchema.safeParse(tx).success).toBe(false)
  })
})

describe('BudgetSchema', () => {
  it('validates a correct budget', () => {
    const b = { id: '550e8400-e29b-41d4-a716-446655440000', month: 6, year: 2024, category: 'Hrana', limitRsd: 30000 }
    expect(BudgetSchema.safeParse(b).success).toBe(true)
  })

  it('rejects invalid month', () => {
    const b = { id: '550e8400-e29b-41d4-a716-446655440000', month: 13, year: 2024, category: 'Hrana', limitRsd: 30000 }
    expect(BudgetSchema.safeParse(b).success).toBe(false)
  })
})

describe('SavingsGoalSchema', () => {
  it('validates a correct goal', () => {
    const g = { id: '550e8400-e29b-41d4-a716-446655440000', name: 'Odmor', targetAmountRsd: 100000, targetDate: '2024-12-31', currentAmountRsd: 0 }
    expect(SavingsGoalSchema.safeParse(g).success).toBe(true)
  })
})

describe('SettingsSchema', () => {
  it('validates correct settings', () => {
    const s = { lang: 'sr', currency: 'RSD', ratesEur: 117, ratesUsd: 108, theme: 'light', encryption: true, sessionTimeoutMin: 15 }
    expect(SettingsSchema.safeParse(s).success).toBe(true)
  })

  it('rejects invalid timeout', () => {
    const s = { lang: 'sr', currency: 'RSD', ratesEur: 117, ratesUsd: 108, theme: 'light', encryption: true, sessionTimeoutMin: 0 }
    expect(SettingsSchema.safeParse(s).success).toBe(false)
  })
})

describe('validateOrThrow', () => {
  it('throws on invalid data', () => {
    expect(() => validateOrThrow(TransactionSchema, {})).toThrow('Validacija neuspešna')
  })

  it('returns valid data', () => {
    const tx = { id: '550e8400-e29b-41d4-a716-446655440000', type: 'PRIHOD' as const, amountRsd: 100, date: '2024-06-15', category: 'Test' }
    expect(validateOrThrow(TransactionSchema, tx)).toEqual(tx)
  })
})
