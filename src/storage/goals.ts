import type { SavingsGoal } from '../models/types'
import { tauriInvoke } from './tauri'

export const goalsApi = {
  /**
   * Retrieves all savings goals from the backend.
   *
   * @returns A promise resolving to an array of all savings goals
   *
   * @example
   * const goals = await goalsApi.list()
   */
  async list(): Promise<SavingsGoal[]> {
    return tauriInvoke<SavingsGoal[]>('get_goals')
  },

  /**
   * Saves a savings goal to the backend.
   *
   * @param g - The savings goal to save (must include id, name, targetAmountRsd, targetDate, currentAmountRsd)
   * @returns A promise that resolves when the goal has been saved
   *
   * @example
   * await goalsApi.save({ id: '1', name: 'Vacation', targetAmountRsd: 200000, targetDate: '2025-01-01', currentAmountRsd: 50000 })
   */
  async save(g: SavingsGoal): Promise<void> {
    return tauriInvoke<void>('save_goal', { goal: g })
  },

  /**
   * Deletes a savings goal by its id from the backend.
   *
   * @param id - The unique identifier of the savings goal to delete
   * @returns A promise that resolves when the goal has been removed
   *
   * @example
   * await goalsApi.remove('550e8400-e29b-41d4-a716-446655440000')
   */
  async remove(id: string): Promise<void> {
    return tauriInvoke<void>('delete_goal', { id })
  }
}
