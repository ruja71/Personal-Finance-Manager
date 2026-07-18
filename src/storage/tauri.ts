import { invoke } from '@tauri-apps/api/core'

export function tauriInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  return invoke<T>(cmd, args)
}

export function typeToRust(tx_type: string): string {
  return tx_type === 'PRIHOD' ? 'PRIHOD' : 'RASHOD'
}

export function rustToType(rust_type: string): string {
  return rust_type === 'PRIHOD' ? 'PRIHOD' : 'RASHOD'
}
