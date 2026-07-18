import type { Recurring, Transaction } from '../models/types'
import { tauriInvoke } from '../storage/tauri'
import { transactionsApi } from '../storage/transactions'
import { genId } from '../utils/format'
import { config } from '../utils/config'
import { logWarn } from '../utils/logger'

const MAX_GENERATIONS = config.maxRecurringGenerations

function addPeriod(date: Date, rec: Recurring['recurrence']): Date {
  const d = new Date(date)
  switch(rec) {
    case 'DAILY': d.setDate(d.getDate() + 1); break
    case 'WEEKLY': d.setDate(d.getDate() + 7); break
    case 'MONTHLY': d.setMonth(d.getMonth() + 1); break
    case 'QUARTERLY': d.setMonth(d.getMonth() + 3); break
    case 'YEARLY': d.setFullYear(d.getFullYear() + 1); break
  }
  return d
}

/**
 * Processes all active recurring rules and generates transactions up to the current date.
 * For each rule, iterates from nextRun to now, creating a transaction per period.
 * Respects the MAX_GENERATIONS limit from config to prevent infinite loops.
 * Updates the rule's nextRun after generation.
 *
 * @throws Logs a warning via console.warn if MAX_GENERATIONS is hit for a rule
 * @returns A promise that resolves when all recurring rules have been processed
 *
 * @example
 * await generateRecurring()
 * // Transactions are created and saved for all overdue recurring rules
 */
export async function generateRecurring(): Promise<void> {
  const list = await tauriInvoke<Recurring[]>('get_recurring')
  const now = new Date()
  for (const r of list) {
    if (!r.active) continue
    let next = new Date(r.nextRun)
    let count = 0
    while (next <= now && count < MAX_GENERATIONS) {
      const proto = JSON.parse(r.prototype_json)
      const t: Transaction = { id: genId(), ...proto, date: next.toISOString() }
      await transactionsApi.save(t)
      next = addPeriod(next, r.recurrence as any)
      count++
    }
    if (count >= MAX_GENERATIONS) {
      logWarn('Recurring::generate', `Prekoračen maksimalni broj generacija za ${r.id}`)
    }
    if (next.toISOString() !== r.nextRun) {
      await tauriInvoke<void>('save_recurring', { recurring: { ...r, nextRun: next.toISOString() } })
    }
  }
}
