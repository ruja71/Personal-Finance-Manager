const isDebug = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).has('debug')
  : false

const level: 'debug' | 'info' | 'warn' | 'error' =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_LOG_LEVEL) ||
  (isDebug ? 'debug' : 'warn')

function shouldLog(lvl: 'debug' | 'info' | 'warn' | 'error'): boolean {
  const order: Record<string, number> = { debug: 0, info: 1, warn: 2, error: 3 }
  return order[lvl] >= (order[level] ?? 2)
}

export function logError(context: string, error: unknown): void {
  if (!shouldLog('error')) return
  const msg = error instanceof Error ? error.message : String(error)
  const stack = error instanceof Error ? error.stack : undefined
  console.error(`[${context}] ${msg}`)
  if (stack) console.error(stack)
}

export function logWarn(context: string, message: string): void {
  if (!shouldLog('warn')) return
  console.warn(`[${context}] ${message}`)
}

export function logInfo(context: string, message: string): void {
  if (!shouldLog('info')) return
  console.info(`[${context}] ${message}`)
}
