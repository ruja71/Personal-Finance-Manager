import type { Transaction, Budget, SavingsGoal } from '../models/types'
import { formatNumber } from '../utils/format'

/**
 * Aggregated dashboard statistics for a given month/year.
 *
 * @property totalIncomeRsd - Sum of all income transactions in the period
 * @property totalExpenseRsd - Sum of all expense transactions in the period
 * @property balanceRsd - net balance (income - expense)
 * @property savingsRsd - positive portion of balance (max(0, balance))
 * @property savingsPct - savings as a percentage of total income
 * @property budgetStatus - budget utilization (usedPct, remainingRsd)
 * @property healthScore - financial health score 0-100
 * @property recent - last 8 transactions sorted by date descending
 * @property upcoming - placeholder for future recurring events
 */
export type DashboardStats = {
  totalIncomeRsd: number
  totalExpenseRsd: number
  balanceRsd: number
  savingsRsd: number
  savingsPct: number
  carriedOverRsd: number
  budgetCarryoverRsd: number
  totalSavingsRsd: number
  budgetStatus: { usedPct: number; remainingRsd: number }
  healthScore: number
  recent: Transaction[]
  upcoming: { title: string; date: string }[]
}

/**
 * Computes dashboard statistics for a given month/year.
 * Filters transactions by month, calculates income/expense totals, budget status, and health score.
 *
 * @param tx - All transactions (unfiltered)
 * @param budgets - Monthly budget limits
 * @param goals - Savings goals (currently unused in calculation)
 * @param month - Month to filter (1-12)
 * @param year - Year to filter
 * @returns Dashboard statistics including totals, savings, budget status, and health score
 *
 * @example
 * const stats = computeDashboard(txs, budgets, goals, 6, 2024)
 * console.log(stats.healthScore) // 75
 */
export function computeDashboard(
  tx: Transaction[],
  budgets: Budget[],
  goals: SavingsGoal[],
  month: number,
  year: number
): DashboardStats {
  const inMonth = tx.filter(t => {
    const d = new Date(t.date)
    return d.getMonth()+1 === month && d.getFullYear() === year
  })
  const totalIncomeRsd = inMonth.filter(t => t.type === 'PRIHOD').reduce((s, t) => s + t.amountRsd, 0)
  const totalExpenseRsd = inMonth.filter(t => t.type === 'RASHOD').reduce((s, t) => s + t.amountRsd, 0)
  const balanceRsd = totalIncomeRsd - totalExpenseRsd
  const savingsRsd = Math.max(0, balanceRsd)
  const savingsPct = totalIncomeRsd > 0 ? (savingsRsd / totalIncomeRsd) * 100 : 0

  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  const inPrev = tx.filter(t => {
    const d = new Date(t.date)
    return d.getMonth()+1 === prevMonth && d.getFullYear() === prevYear
  })
  const prevIncome = inPrev.filter(t => t.type === 'PRIHOD').reduce((s, t) => s + t.amountRsd, 0)
  const prevExpense = inPrev.filter(t => t.type === 'RASHOD').reduce((s, t) => s + t.amountRsd, 0)
  const carriedOverRsd = Math.max(0, prevIncome - prevExpense)

  const prevBudgets = budgets.filter(b => b.month === prevMonth && b.year === prevYear)
  const prevSpentByCat: Record<string, number> = {}
  inPrev.filter(t => t.type === 'RASHOD').forEach(t => { prevSpentByCat[t.category] = (prevSpentByCat[t.category] || 0) + t.amountRsd })
  let budgetCarryoverRsd = 0
  prevBudgets.forEach(b => {
    const spent = prevSpentByCat[b.category] || 0
    budgetCarryoverRsd += Math.max(0, b.limitRsd - spent)
  })

  const monthlyBalances: Record<string, number> = {}
  tx.forEach(t => {
    const d = new Date(t.date)
    const key = `${d.getFullYear()}-${d.getMonth()+1}`
    monthlyBalances[key] = (monthlyBalances[key] || 0) + (t.type === 'PRIHOD' ? t.amountRsd : -t.amountRsd)
  })
  const totalSavingsRsd = Object.values(monthlyBalances).reduce((s, b) => s + Math.max(0, b), 0)

  const monthBudgets = budgets.filter(b => b.month === month && b.year === year)
  const spentByCat: Record<string, number> = {}
  inMonth.filter(t => t.type === 'RASHOD').forEach(t => { spentByCat[t.category] = (spentByCat[t.category] || 0) + t.amountRsd })
  const totalLimit = monthBudgets.reduce((s, b) => s + b.limitRsd, 0)
  const totalSpent = Object.values(spentByCat).reduce((s, v) => s + v, 0)
  const usedPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0
  const remainingRsd = Math.max(0, totalLimit - totalSpent)

  let score = 50
  score += Math.min(40, (savingsPct / 2))
  score += Math.min(10, Math.max(0, 10 - Math.max(0, usedPct - 100)/10))
  const healthScore = Math.min(100, Math.max(0, Math.round(score)))

  return {
    totalIncomeRsd,
    totalExpenseRsd,
    balanceRsd,
    savingsRsd,
    savingsPct,
    carriedOverRsd,
    budgetCarryoverRsd,
    totalSavingsRsd,
    budgetStatus: { usedPct, remainingRsd },
    healthScore,
    recent: [...tx].sort((a,b)=> b.date.localeCompare(a.date)).slice(0, 8),
    upcoming: []
  }
}
