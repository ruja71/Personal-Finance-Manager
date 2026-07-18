import { vi } from 'vitest'

export function mockTauriInvoke(impl?: (cmd: string, args?: Record<string, unknown>) => unknown) {
  const mock = vi.fn().mockImplementation(
    impl || ((cmd: string) => {
      switch (cmd) {
        case 'get_transactions': return []
        case 'get_budgets': return []
        case 'get_goals': return []
        case 'get_settings': return null
        case 'get_recurring': return []
        default: return undefined
      }
    })
  )

  vi.mock('@tauri-apps/api/core', () => ({
    invoke: mock,
  }))

  return mock
}

export function resetMocks() {
  vi.resetAllMocks()
  vi.unmock('@tauri-apps/api/core')
}
