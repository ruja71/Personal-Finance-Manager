/**
 * Application configuration loaded from environment variables at build time.
 * All values have sensible defaults when env vars are not set.
 */
export const config = {
  /** API timeout in milliseconds (default: 5000) */
  apiTimeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '5000', 10),
  /** Session auto-lock timeout in minutes (default: 15) */
  sessionTimeoutMin: parseInt(import.meta.env.VITE_SESSION_TIMEOUT_MIN || '15', 10),
  /** Whether logging is enabled (default: false) */
  enableLogging: import.meta.env.VITE_ENABLE_LOGGING === 'true',
  /** Minimum log level (default: 'warn') */
  logLevel: import.meta.env.VITE_LOG_LEVEL || 'warn',
  /** Default currency for display (default: 'RSD') */
  defaultCurrency: (import.meta.env.VITE_DEFAULT_CURRENCY || 'RSD') as 'RSD' | 'EUR' | 'USD',
  /** Default interface language (default: 'sr') */
  defaultLang: (import.meta.env.VITE_DEFAULT_LANG || 'sr') as 'sr' | 'en',
  /** Maximum number of recurring transaction generations per rule (default: 365) */
  maxRecurringGenerations: parseInt(import.meta.env.VITE_MAX_RECURRING_GENERATIONS || '365', 10),
}
