export type Currency = 'RSD' | 'EUR' | 'USD'

/**
 * Generates a unique identifier (UUID v4).
 * Uses crypto.randomUUID when available, falls back to Math.random.
 *
 * @returns A UUID v4 string
 *
 * @example
 * const id = genId() // '550e8400-e29b-41d4-a716-446655440000'
 */
export function genId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

/**
 * Formats a date as a Serbian locale string (dd.mm.yyyy).
 *
 * @param d - Date object or ISO date string to format
 * @returns Formatted date string in dd.mm.yyyy format
 *
 * @example
 * formatDate('2024-06-15') // '15.06.2024'
 * formatDate(new Date(2024, 5, 15)) // '15.06.2024'
 */
export function formatDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yyyy = date.getFullYear()
  return `${dd}.${mm}.${yyyy}`
}

/**
 * Parses a Serbian-format date string (dd.mm.yyyy) into a Date object.
 *
 * @param s - Date string in dd.mm.yyyy format
 * @returns The parsed Date object
 *
 * @example
 * const date = parseDate('15.06.2024') // Date(2024, 5, 15)
 */
export function parseDate(s: string): Date {
  const [dd, mm, yyyy] = s.split('.').map((x) => parseInt(x, 10))
  return new Date(yyyy, (mm || 1) - 1, dd || 1)
}

/**
 * Parses a locale-formatted number string (e.g. "1.234,56") to a JavaScript number.
 * Removes thousand separators (.) and converts decimal comma (,) to dot.
 *
 * @param s - Locale-formatted number string
 * @returns Parsed number, or 0 if the input is not a valid number
 *
 * @example
 * parseLocaleNumber('1.234,56') // 1234.56
 * parseLocaleNumber('100') // 100
 */
export function parseLocaleNumber(s: string): number {
  const normalized = s.replace(/\./g, '').replace(',', '.')
  const n = parseFloat(normalized)
  return isNaN(n) ? 0 : n
}

/**
 * Formats a number with thousand separators (.) and decimal comma (,).
 * E.g. 1234.56 becomes "1.234,56".
 *
 * @param n - The number to format
 * @param fractionDigits - Number of decimal places (default 2)
 * @returns Locale-formatted number string
 *
 * @example
 * formatNumber(1234.56) // '1.234,56'
 * formatNumber(1000, 0) // '1.000'
 */
export function formatNumber(n: number, fractionDigits = 2): string {
  const parts = n.toFixed(fractionDigits).split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return parts.join(',')
}

/**
 * Formats a number as a currency string with a suffix (e.g. "1.234,56 RSD").
 *
 * @param n - The amount to format
 * @param currency - Currency code (default 'RSD')
 * @returns Formatted currency string
 *
 * @example
 * formatCurrency(1234.56) // '1.234,56 RSD'
 * formatCurrency(100, 'EUR') // '100,00 EUR'
 */
export function formatCurrency(n: number, currency: Currency = 'RSD'): string {
  let suffix = ` ${currency}`
  return `${formatNumber(n)}${suffix}`
}

/**
 * Converts an amount from RSD to the target currency using provided exchange rates.
 *
 * @param amountRsd - Amount in RSD to convert
 * @param currency - Target currency ('RSD', 'EUR', or 'USD')
 * @param rates - Object containing ratesEur and ratesUsd
 * @returns The converted amount (returns input unchanged if currency is 'RSD')
 *
 * @example
 * convertCurrency(1170, 'EUR', { ratesEur: 117, ratesUsd: 108 }) // 10
 * convertCurrency(500, 'RSD', { ratesEur: 117, ratesUsd: 108 }) // 500
 */
export function convertCurrency(amountRsd: number, currency: Currency, rates: { ratesEur: number; ratesUsd: number }): number {
  if (currency === 'RSD') return amountRsd
  if (currency === 'EUR') return amountRsd / (rates.ratesEur || 1)
  if (currency === 'USD') return amountRsd / (rates.ratesUsd || 1)
  return amountRsd
}

/**
 * Clamps a number between a minimum and maximum value.
 *
 * @param n - The number to clamp
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value
 * @returns The clamped value
 *
 * @example
 * clamp(150, 0, 100) // 100
 * clamp(-10, 0, 100) // 0
 * clamp(50, 0, 100) // 50
 */
export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}
