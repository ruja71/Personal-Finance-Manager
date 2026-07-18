type AttemptEntry = {
  timestamps: number[]
  blockedUntil: number
}

const STORAGE_KEY = 'rate_limiter_state'

function loadState(): Map<string, AttemptEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return new Map()
    const parsed = JSON.parse(raw) as [string, AttemptEntry][]
    const now = Date.now()
    const map = new Map<string, AttemptEntry>()
    for (const [key, entry] of parsed) {
      const filtered = entry.timestamps.filter(t => now - t < 3600000)
      if (filtered.length > 0 || now < entry.blockedUntil) {
        map.set(key, { timestamps: filtered, blockedUntil: entry.blockedUntil })
      }
    }
    return map
  } catch {
    return new Map()
  }
}

function saveState(map: Map<string, AttemptEntry>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...map]))
  } catch { /* quota exceeded — ignore */ }
}

/**
 * Persistent rate limiter that survives page refreshes via localStorage.
 * Tracks attempts by key and blocks after exceeding a threshold.
 */
export class RateLimiter {
  private attempts: Map<string, AttemptEntry>

  constructor() {
    this.attempts = loadState()
  }

  isAllowed(key: string, maxAttempts: number, windowMs: number, blockDurationMs: number): boolean {
    const now = Date.now()
    const entry = this.attempts.get(key) || { timestamps: [], blockedUntil: 0 }

    if (now < entry.blockedUntil) {
      return false
    }

    const filtered = entry.timestamps.filter(t => now - t < windowMs)

    if (filtered.length >= maxAttempts) {
      this.attempts.set(key, { timestamps: filtered, blockedUntil: now + blockDurationMs })
      saveState(this.attempts)
      return false
    }

    filtered.push(now)
    this.attempts.set(key, { timestamps: filtered, blockedUntil: 0 })
    saveState(this.attempts)
    return true
  }

  getRemainingAttempts(key: string, maxAttempts: number, windowMs: number): number {
    const now = Date.now()
    const entry = this.attempts.get(key)
    if (!entry) return maxAttempts
    if (now < entry.blockedUntil) return 0
    const filtered = entry.timestamps.filter(t => now - t < windowMs)
    return Math.max(0, maxAttempts - filtered.length)
  }

  reset(key: string): void {
    this.attempts.delete(key)
    saveState(this.attempts)
  }

  clearExpired(): void {
    const now = Date.now()
    let changed = false
    for (const [key, entry] of this.attempts.entries()) {
      if (now > entry.blockedUntil && entry.timestamps.every(t => now - t > 3600000)) {
        this.attempts.delete(key)
        changed = true
      }
    }
    if (changed) saveState(this.attempts)
  }

  get size(): number {
    return this.attempts.size
  }
}

export const pinRateLimiter = new RateLimiter()
