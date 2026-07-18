import type { Transaction } from '../models/types'
import { tauriInvoke } from './tauri'

export const transactionsApi = {
  /**
   * Retrieves all transactions from the backend.
   * Maps the `tx_type` field from the Rust backend to the `type` field expected by the frontend.
   *
   * @returns A promise resolving to an array of all transactions
   *
   * @example
   * const txs = await transactionsApi.list()
   * console.log(txs.length) // e.g. 10
   */
  async list(): Promise<Transaction[]> {
    return tauriInvoke<Transaction[]>('get_transactions').then((list) =>
      list.map((t: any) => ({ ...t, type: t.tx_type || t.type }))
    )
  },
  /**
   * Saves a transaction to the backend.
   * Converts the frontend `type` field to `tx_type` for the Rust API.
   *
   * @param t - The transaction to save (must include at minimum id, type, amountRsd, date, category)
   * @returns A promise that resolves when the transaction has been saved
   *
   * @example
   * await transactionsApi.save({ id: '1', type: 'PRIHOD', amountRsd: 50000, date: '2024-06-15', category: 'Plata' })
   */
  async save(t: Transaction): Promise<void> {
    return tauriInvoke<void>('save_transaction', { tx: { ...t, tx_type: t.type } })
  },
  /**
   * Deletes a transaction by its id from the backend.
   *
   * @param id - The unique identifier of the transaction to delete
   * @returns A promise that resolves when the transaction has been removed
   *
   * @example
   * await transactionsApi.remove('550e8400-e29b-41d4-a716-446655440000')
   */
  async remove(id: string): Promise<void> {
    return tauriInvoke<void>('delete_transaction', { id })
  }
}
