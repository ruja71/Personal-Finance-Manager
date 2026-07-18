import { z } from 'zod'

/**
 * Zod schema for transaction type: income ('PRIHOD') or expense ('RASHOD').
 */
export const TransTypeSchema = z.enum(['PRIHOD', 'RASHOD'])

/**
 * Zod schema for recurring transaction frequency.
 */
export const RecurrenceSchema = z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'])

/**
 * Zod schema for supported currencies.
 */
export const CurrencySchema = z.enum(['RSD', 'EUR', 'USD'])

/**
 * Zod schema for supported interface languages.
 */
export const LangSchema = z.enum(['sr', 'en', 'de', 'ru', 'es', 'fr', 'it', 'pt', 'zh', 'ja', 'ko', 'ar', 'tr', 'pl'])

/**
 * Zod schema for available theme options.
 */
export const ThemeSchema = z.enum(['light', 'dark'])

/**
 * Zod schema for validating a Transaction object.
 * - id must be a valid UUID
 * - amountRsd must be positive
 * - date must be ISO format (YYYY-MM-DD)
 * - category is required
 */
export const TransactionSchema = z.object({
  id: z.string().uuid(),
  type: TransTypeSchema,
  amountRsd: z.number().positive('Iznos mora biti pozitivan'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Datum mora biti u ISO formatu'),
  category: z.string().min(1, 'Kategorija je obavezna'),
  description: z.string().optional(),
  note: z.string().optional(),
  tags: z.array(z.string()).optional(),
  archived: z.boolean().optional(),
})

/**
 * Zod schema for validating a Budget object.
 * - month must be 1-12, year 2000-2100
 * - category is required
 * - limitRsd must be positive
 */
export const BudgetSchema = z.object({
  id: z.string().uuid(),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(2100),
  category: z.string().min(1, 'Kategorija je obavezna'),
  limitRsd: z.number().positive('Limit mora biti pozitivan'),
})

/**
 * Zod schema for validating a SavingsGoal object.
 * - name is required
 * - targetAmountRsd must be positive
 * - targetDate must be ISO format
 * - currentAmountRsd must be >= 0
 */
export const SavingsGoalSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Naziv je obavezan'),
  targetAmountRsd: z.number().positive('Ciljani iznos mora biti pozitivan'),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Datum mora biti u ISO formatu'),
  currentAmountRsd: z.number().min(0),
})

/**
 * Zod schema for validating a Recurring rule object.
 */
export const RecurringSchema = z.object({
  id: z.string().uuid(),
  prototype_json: z.string(),
  recurrence: RecurrenceSchema,
  nextRun: z.string(),
  active: z.boolean().optional(),
})

/**
 * Zod schema for validating application Settings.
 * Includes optional fields for PIN/password hashes and integrity hash.
 */
export const SettingsSchema = z.object({
  lang: LangSchema,
  currency: CurrencySchema,
  ratesEur: z.number().min(0),
  ratesUsd: z.number().min(0),
  theme: ThemeSchema,
  encryption: z.boolean(),
  sessionTimeoutMin: z.number().int().min(5).max(1440),
  pinHash: z.string().optional(),
  pinSalt: z.string().optional(),
  passwordHash: z.string().optional(),
  passwordSalt: z.string().optional(),
  integrityHash: z.string().optional(),
})

/**
 * Validates unknown data against a Zod schema and throws on failure.
 *
 * @param schema - The Zod schema to validate against
 * @param data - The data to validate
 * @returns The validated and typed data
 * @throws If validation fails, with a semicolon-separated list of errors
 *
 * @example
 * const tx = validateOrThrow(TransactionSchema, inputData)
 * console.log(tx.category) // typed as Transaction
 */
export function validateOrThrow<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    const errors = result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')
    throw new Error(`Validacija neuspešna: ${errors}`)
  }
  return result.data
}
