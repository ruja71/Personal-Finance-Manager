export async function seedFromPublic(): Promise<void> {
  try {
    const res = await fetch('/test-podaci.json')
    if (!res.ok) return
    const data = await res.json()
    const { transactionsApi } = await import('./storage/transactions')
    const { budgetsApi } = await import('./storage/budgets')
    const { goalsApi } = await import('./storage/goals')
    const tx = await transactionsApi.list()
    if (tx.length > 0) return
    const { genId } = await import('./utils/format')
    for (const t of data.transactions || []) await transactionsApi.save({ ...t, id: genId() })
    for (const b of data.budgets || []) await budgetsApi.save({ ...b, id: genId() })
    for (const g of data.goals || []) await goalsApi.save({ ...g, id: genId() })
  } catch {
    // ignoriši ako nema test podataka
  }
}
