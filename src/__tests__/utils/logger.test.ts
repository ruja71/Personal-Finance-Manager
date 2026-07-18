import { describe, it, expect } from 'vitest'
import { logError, logWarn, logInfo } from '../../utils/logger'

describe('logger', () => {
  it('logError does not throw', () => {
    expect(() => logError('test', new Error('test error'))).not.toThrow()
    expect(() => logError('test', 'string error')).not.toThrow()
  })

  it('logWarn does not throw', () => {
    expect(() => logWarn('test', 'warning message')).not.toThrow()
  })

  it('logInfo does not throw', () => {
    expect(() => logInfo('test', 'info message')).not.toThrow()
  })
})
