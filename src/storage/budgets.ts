import type { Budget } from '../models/types'
import { tauriInvoke } from './tauri'

export const budgetsApi = {
  /**
   * Retrieves all budgets from the backend.
   *
   * @returns A promise resolving to an array of all budgets
   *
   * @example
   * const budgets = await budgetsApi.list()
   */
  async list(): Promise<Budget[]> {
    return tauriInvoke<Budget[]>('get_budgets')
  },

  /**
   * Saves a budget to the backend.
   *
   * @param b - The budget to save (must include id, month, year, category, limitRsd)
   * @returns A promise that resolves when the budget has been saved
   *
   * @example
   * await budgetsApi.save({ id: '1', month: 6, year: 2024, category: 'Hrana', limitRsd: 30000 })
   */
  async save(b: Budget): Promise<void> {
    return tauriInvoke<void>('save_budget', { budget: b })
  },

  /**
   * Deletes a budget by its id from the backend.
   *
   * @param id - The unique identifier of the budget to delete
   * @returns A promise that resolves when the budget has been removed
   *
   * @example
   * await budgetsApi.remove('550e8400-e29b-41d4-a716-446655440000')
   */
  async remove(id: string): Promise<void> {
    return tauriInvoke<void>('delete_budget', { id })
  }
}
