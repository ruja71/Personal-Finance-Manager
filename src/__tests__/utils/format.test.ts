import { describe, it, expect } from 'vitest'
import { formatNumber, formatCurrency, parseLocaleNumber, formatDate, parseDate, genId, clamp, convertCurrency } from '../../utils/format'

describe('formatNumber', () => {
  it('formats whole number with Serbian locale', () => {
    expect(formatNumber(1000)).toBe('1.000,00')
  })

  it('formats with custom fraction digits', () => {
    expect(formatNumber(1234.5, 1)).toBe('1.234,5')
  })

  it('formats zero', () => {
    expect(formatNumber(0)).toBe('0,00')
  })

  it('formats large number', () => {
    expect(formatNumber(1234567.89)).toBe('1.234.567,89')
  })

  it('formats small decimal', () => {
    expect(formatNumber(0.05)).toBe('0,05')
  })
})

describe('parseLocaleNumber', () => {
  it('parses Serbian format with dots and comma', () => {
    expect(parseLocaleNumber('1.234,56')).toBe(1234.56)
  })

  it('parses simple number', () => {
    expect(parseLocaleNumber('1234')).toBe(1234)
  })

  it('parses decimal with comma', () => {
    expect(parseLocaleNumber('0,05')).toBe(0.05)
  })

  it('returns 0 for invalid input', () => {
    expect(parseLocaleNumber('abc')).toBe(0)
  })

  it('parses empty string as 0', () => {
    expect(parseLocaleNumber('')).toBe(0)
  })
})

describe('formatCurrency', () => {
  it('formats with RSD suffix by default', () => {
    expect(formatCurrency(1500)).toBe('1.500,00 RSD')
  })

  it('formats with custom currency', () => {
    expect(formatCurrency(100, 'EUR')).toBe('100,00 EUR')
  })
})

describe('formatDate', () => {
  it('formats date string to Serbian format', () => {
    expect(formatDate('2024-03-15')).toBe('15.03.2024')
  })

  it('formats Date object', () => {
    expect(formatDate(new Date(2024, 0, 1))).toBe('01.01.2024')
  })
})

describe('parseDate', () => {
  it('parses Serbian date format', () => {
    const d = parseDate('15.03.2024')
    expect(d.getFullYear()).toBe(2024)
    expect(d.getMonth()).toBe(2)
    expect(d.getDate()).toBe(15)
  })
})

describe('genId', () => {
  it('generates a UUID-like string', () => {
    const id = genId()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => genId()))
    expect(ids.size).toBe(100)
  })
})

describe('clamp', () => {
  it('clamps value below min', () => {
    expect(clamp(-5, 0, 100)).toBe(0)
  })

  it('clamps value above max', () => {
    expect(clamp(150, 0, 100)).toBe(100)
  })

  it('returns value within range', () => {
    expect(clamp(50, 0, 100)).toBe(50)
  })
})

describe('convertCurrency', () => {
  const rates = { ratesEur: 117, ratesUsd: 108 }

  it('returns same amount for RSD', () => {
    expect(convertCurrency(1000, 'RSD', rates)).toBe(1000)
  })

  it('converts to EUR', () => {
    const result = convertCurrency(117, 'EUR', rates)
    expect(result).toBeCloseTo(1, 5)
  })

  it('converts to USD', () => {
    const result = convertCurrency(108, 'USD', rates)
    expect(result).toBeCloseTo(1, 5)
  })

  it('handles zero rates gracefully (defaults to 1)', () => {
    expect(convertCurrency(100, 'EUR', { ratesEur: 0, ratesUsd: 0 })).toBe(100)
  })
})
