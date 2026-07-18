import { describe, it, expect, vi, beforeEach } from 'vitest'
import { RateLimiter } from '../../security/RateLimiter'

describe('RateLimiter', () => {
  let limiter: RateLimiter

  beforeEach(() => {
    localStorage.clear()
    limiter = new RateLimiter()
  })

  it('allows first attempt', () => {
    expect(limiter.isAllowed('test', 3, 60000, 300000)).toBe(true)
  })

  it('allows up to max attempts', () => {
    expect(limiter.isAllowed('test', 3, 60000, 300000)).toBe(true)
    expect(limiter.isAllowed('test', 3, 60000, 300000)).toBe(true)
    expect(limiter.isAllowed('test', 3, 60000, 300000)).toBe(true)
  })

  it('blocks after max attempts', () => {
    limiter.isAllowed('test', 3, 60000, 300000)
    limiter.isAllowed('test', 3, 60000, 300000)
    limiter.isAllowed('test', 3, 60000, 300000)
    expect(limiter.isAllowed('test', 3, 60000, 300000)).toBe(false)
  })

  it('different keys are independent', () => {
    limiter.isAllowed('key1', 1, 60000, 300000)
    expect(limiter.isAllowed('key1', 1, 60000, 300000)).toBe(false)
    expect(limiter.isAllowed('key2', 1, 60000, 300000)).toBe(true)
  })

  it('returnRemaining counts correctly', () => {
    expect(limiter.getRemainingAttempts('test', 5, 60000)).toBe(5)
    limiter.isAllowed('test', 5, 60000, 300000)
    expect(limiter.getRemainingAttempts('test', 5, 60000)).toBe(4)
    limiter.isAllowed('test', 5, 60000, 300000)
    expect(limiter.getRemainingAttempts('test', 5, 60000)).toBe(3)
  })

  it('reset clears attempts', () => {
    limiter.isAllowed('test', 1, 60000, 300000)
    expect(limiter.isAllowed('test', 1, 60000, 300000)).toBe(false)
    limiter.reset('test')
    expect(limiter.isAllowed('test', 1, 60000, 300000)).toBe(true)
  })

  it('returns 0 remaining when blocked', () => {
    limiter.isAllowed('test', 1, 60000, 300000)
    limiter.isAllowed('test', 1, 60000, 300000) // blocked
    expect(limiter.getRemainingAttempts('test', 1, 60000)).toBe(0)
  })
})
