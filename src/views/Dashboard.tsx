import React from 'react'
import { Card, CardContent, Typography, Box, CircularProgress } from '@mui/material'
import { useI18n } from '../modules/i18n/I18nProvider'
import { transactionsApi } from '../storage/transactions'
import { budgetsApi } from '../storage/budgets'
import { goalsApi } from '../storage/goals'
import { computeDashboard, DashboardStats } from '../services/analytics'
import { useSettings } from '../state/settings'
import { convertCurrency, formatCurrency } from '../utils/format'
import { Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, ArcElement, DoughnutController, Tooltip, Legend } from 'chart.js'
import { Line, Doughnut } from 'react-chartjs-2'
import type { Transaction } from '../models/types'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, ArcElement, DoughnutController, Tooltip, Legend)

const CATEGORY_COLORS = ['#e53935','#fb8c00','#fdd835','#43a047','#00acc1','#1e88e5','#8e24aa','#d81b60','#6d4c41','#546e7a','#ff7043','#7cb342','#039be5','#c0ca33','#f4511e']

const Dashboard: React.FC = () => {
  const { t } = useI18n()
  const { settings } = useSettings()
  const [stats, setStats] = React.useState<DashboardStats | null>(null)
  const [allTx, setAllTx] = React.useState<Transaction[]>([])

  React.useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [tx, bd, sg] = await Promise.all([transactionsApi.list(), budgetsApi.list(), goalsApi.list()])
        if (cancelled) return
        const now = new Date()
        const s = computeDashboard(tx, bd, sg, now.getMonth() + 1, now.getFullYear())
        setStats(s)
        setAllTx(tx)
      } catch (err) {
        const { logError } = await import('../utils/logger')
        logError('Dashboard', err)
      }
    }
    load()
    return () => { cancelled = true }
  }, [settings.currency, settings.ratesEur, settings.ratesUsd])

  const toSel = (n: number) => convertCurrency(n, settings.currency, settings)
  const val = (n: number) => formatCurrency(toSel(n), settings.currency)

  const lineData = React.useMemo(() => {
    if (!stats) return { labels: [], datasets: [] }
    return {
      labels: ['1', '2', '3', '4', '5', '6'],
      datasets: [
        { label: t.dashboard.ukupniPrihodi, data: [1,2,3,4,5,6].map(i => toSel(stats.totalIncomeRsd)/6), borderColor: '#00bfa6' },
        { label: t.dashboard.ukupniRashodi, data: [1,2,3,4,5,6].map(i => toSel(stats.totalExpenseRsd)/6), borderColor: '#e53935' }
      ]
    }
  }, [stats?.totalIncomeRsd, stats?.totalExpenseRsd, t.dashboard.ukupniPrihodi, t.dashboard.ukupniRashodi, settings.currency, settings.ratesEur, settings.ratesUsd])

  const doughnutData = React.useMemo(() => {
    if (!stats) return { labels: [], datasets: [] }
    const now = new Date()
    const month = now.getMonth() + 1
    const year = now.getFullYear()
    const catMap: Record<string, number> = {}
    allTx
      .filter(t => {
        const d = new Date(t.date)
        return d.getMonth() + 1 === month && d.getFullYear() === year && t.type === 'RASHOD'
      })
      .forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amountRsd })
    const entries = Object.entries(catMap).sort((a, b) => b[1] - a[1])
    if (entries.length === 0) return { labels: [], datasets: [] }
    return {
      labels: entries.map(([cat]) => cat),
      datasets: [{ data: entries.map(([, v]) => toSel(v)), backgroundColor: CATEGORY_COLORS.slice(0, entries.length) }]
    }
  }, [allTx, settings.currency, settings.ratesEur, settings.ratesUsd])

  if (!stats) return null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, gap: 2 }}>
      <Typography variant="h5">{t.dashboard.naslov}</Typography>

      <Box sx={{ display: 'flex', gap: 2, flex: 1, minHeight: 0 }}>
        {/* Levo: grafikoni */}
        <Box sx={{ flex: 7, display: 'flex', flexDirection: 'column', gap: 2, minHeight: 0 }}>
          <Card sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', pt: 1, '&:last-child': { pb: 1 } }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>{t.izvestaji.grafikoni.raspodelaRashoda}</Typography>
              <Box sx={{ flex: 1, minHeight: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {doughnutData.labels.length > 0 ? (
                  <Doughnut
                    data={doughnutData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      cutout: '50%',
                      plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 8, font: { size: 11 } } } }
                    }}
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">{t.dashboard.nemaPodataka || 'Nema podataka za tekući mesec'}</Typography>
                )}
              </Box>
            </CardContent>
          </Card>
          <Card sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', pt: 1, '&:last-child': { pb: 1 } }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>{t.izvestaji.grafikoni.mesecniPrihodiRashodi}</Typography>
              <Box sx={{ flex: 1, minHeight: 0 }}>
                <Line data={lineData} />
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Desno: kartice */}
        <Box sx={{ flex: 5, display: 'flex', flexDirection: 'column', gap: 2, minHeight: 0 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, flex: '0 0 auto' }}>
            {[
              { label: t.dashboard.ukupniPrihodi, value: val(stats.totalIncomeRsd) },
              { label: t.dashboard.ukupniRashodi, value: val(stats.totalExpenseRsd) },
              { label: t.dashboard.trenutniBilans, value: val(stats.balanceRsd) },
              { label: t.dashboard.mesecnaUsteda, value: val(stats.savingsRsd), sub: `${t.dashboard.procenatUstede}: ${Math.round(stats.savingsPct)}%` },
              { label: t.dashboard.preneto, value: val(stats.carriedOverRsd) },
              { label: t.budzeti.prenetoIzPrethodnog, value: val(stats.budgetCarryoverRsd) },
              { label: t.dashboard.ukupnaUsteda, value: val(stats.totalSavingsRsd) },
              { label: t.dashboard.zdravljeFinansija, value: String(stats.healthScore) },
            ].map((item, i) => (
              <Card key={i} sx={{ height: 96 }}>
                <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
                  <Typography variant="body2" color="text.secondary" noWrap>{item.label}</Typography>
                  <Typography variant="h6">{item.value}</Typography>
                  {item.sub && <Typography variant="caption" color="text.secondary">{item.sub}</Typography>}
                </CardContent>
              </Card>
            ))}
          </Box>

          {/* Budget status */}
          <Card sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', py: 0.5, '&:last-child': { pb: 0.5 } }}>
              <Typography variant="subtitle1" sx={{ mb: 0.5 }}>{t.dashboard.statusBudzeta}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                  <CircularProgress
                    variant="determinate"
                    value={100}
                    size={52}
                    thickness={6}
                    sx={{ color: (theme) => theme.palette.mode === 'dark' ? 'grey.700' : 'grey.300' }}
                  />
                  <CircularProgress
                    variant="determinate"
                    value={Math.min(100, stats.budgetStatus.usedPct)}
                    size={52}
                    thickness={6}
                    sx={{ position: 'absolute', top: 0, left: 0, color: stats.budgetStatus.usedPct > 90 ? '#e53935' : stats.budgetStatus.usedPct > 70 ? '#fb8c00' : '#4caf50' }}
                  />
                </Box>
                <Box>
                  <Typography variant="h6">{Math.round(stats.budgetStatus.usedPct)}%</Typography>
                  <Typography variant="caption">{t.dashboard.iskorisceno}</Typography>
                </Box>
                <Box sx={{ ml: 'auto' }}>
                  <Typography variant="caption" color="text.secondary">{t.dashboard.preostalo}</Typography>
                  <Typography variant="h6">{val(stats.budgetStatus.remainingRsd)}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  )
}

export default Dashboard
