import { describe, it, expect, vi } from 'vitest'
import { exportCSV, exportXLSX, exportPDF, downloadBlob } from '../../services/export'
import type { Transaction, Budget, SavingsGoal } from '../../models/types'

function makeTx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    type: 'PRIHOD',
    amountRsd: 50000,
    date: '2024-06-15',
    category: 'Plata',
    description: '',
    note: '',
    tags: [],
    ...overrides,
  }
}

describe('exportCSV', () => {
  it('creates a Blob with CSV content', () => {
    const txs = [makeTx(), makeTx({ type: 'RASHOD', amountRsd: 30000, category: 'Hrana' })]
    const blob = exportCSV(txs)
    expect(blob).toBeInstanceOf(Blob)
    expect(blob.type).toBe('text/csv;charset=utf-8;')
  })

  it('includes headers in CSV', async () => {
    const txs = [makeTx()]
    const blob = exportCSV(txs)
    const text = await blob.text()
    expect(text).toContain('id')
    expect(text).toContain('type')
    expect(text).toContain('amountRsd')
  })

  it('handles empty transaction list', () => {
    const blob = exportCSV([])
    expect(blob).toBeInstanceOf(Blob)
  })
})

describe('exportXLSX', () => {
  it('creates a Uint8Array with XLSX content', () => {
    const txs = [makeTx()]
    const budgets: Budget[] = [{ id: '1', month: 6, year: 2024, category: 'Hrana', limitRsd: 30000 }]
    const goals: SavingsGoal[] = [{ id: '1', name: 'Odmor', targetAmountRsd: 100000, targetDate: '2024-12-31', currentAmountRsd: 0 }]
    const bytes = exportXLSX(txs, budgets, goals)
    expect(bytes).toBeInstanceOf(Uint8Array)
    expect(bytes.length).toBeGreaterThan(0)
  })

  it('handles empty data', () => {
    const bytes = exportXLSX([], [], [])
    expect(bytes).toBeInstanceOf(Uint8Array)
    expect(bytes.length).toBeGreaterThan(0)
  })
})

describe('exportPDF', () => {
  it('creates a Uint8Array with PDF content', () => {
    const txs = [makeTx(), makeTx({ type: 'RASHOD', amountRsd: 30000, category: 'Hrana' })]
    const bytes = exportPDF(txs)
    expect(bytes).toBeInstanceOf(Uint8Array)
    expect(bytes.length).toBeGreaterThan(0)
  })

  it('contains PDF header magic bytes', () => {
    const bytes = exportPDF([makeTx()])
    const header = String.fromCharCode(...bytes.slice(0, 5))
    expect(header).toBe('%PDF-')
  })

  it('handles empty transaction list', () => {
    const bytes = exportPDF([])
    expect(bytes).toBeInstanceOf(Uint8Array)
    expect(bytes.length).toBeGreaterThan(0)
  })
})

describe('downloadBlob', () => {
  it('creates a URL and triggers download without throwing', () => {
    const blob = new Blob(['test'], { type: 'text/plain' })
    expect(() => downloadBlob(blob, 'test.txt')).not.toThrow()
  })
})
