import React from 'react'
import { Card, CardContent, Typography, Grid, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, CircularProgress, Box, IconButton } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { useI18n } from '../modules/i18n/I18nProvider'
import { budgetsApi } from '../storage/budgets'
import { transactionsApi } from '../storage/transactions'
import type { Budget } from '../models/types'
import { genId } from '../utils/format'
import { NumberField } from '../components/NumberField'

const Budzeti: React.FC = () => {
  const { t } = useI18n()
  const [list, setList] = React.useState<Budget[]>([])
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState<Budget>({ id: '', month: (new Date().getMonth()+1), year: new Date().getFullYear(), category: 'Ostalo', limitRsd: 0 })
  const [spentMap, setSpentMap] = React.useState<Record<string, number>>({})
  const [carryoverMap, setCarryoverMap] = React.useState<Record<string, number>>({})

  const load = async () => {
    const [l, tx] = await Promise.all([budgetsApi.list(), transactionsApi.list()])
    setList(l)
    const m = new Date().getMonth()+1
    const y = new Date().getFullYear()
    const inMonth = tx.filter(t => {
      const d = new Date(t.date)
      return t.type === 'RASHOD' && d.getMonth()+1===m && d.getFullYear()===y
    })
    const map: Record<string, number> = {}
    inMonth.forEach(t=> { map[t.category] = (map[t.category] || 0) + t.amountRsd })
    setSpentMap(map)

    const prevMonth = m === 1 ? 12 : m - 1
    const prevYear = m === 1 ? y - 1 : y
    const prevBudgets = l.filter(b => b.month === prevMonth && b.year === prevYear)
    const inPrevMonth = tx.filter(t => {
      const d = new Date(t.date)
      return t.type === 'RASHOD' && d.getMonth()+1===prevMonth && d.getFullYear()===prevYear
    })
    const prevSpent: Record<string, number> = {}
    inPrevMonth.forEach(t => { prevSpent[t.category] = (prevSpent[t.category] || 0) + t.amountRsd })
    const carry: Record<string, number> = {}
    prevBudgets.forEach(b => {
      const spent = prevSpent[b.category] || 0
      const remaining = Math.max(0, b.limitRsd - spent)
      carry[b.category] = (carry[b.category] || 0) + remaining
    })
    setCarryoverMap(carry)
  }
  React.useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm(t.transakcije.potvrditeBrisanje)) return
    await budgetsApi.remove(id)
    await load()
  }

  const handleSave = async () => {
    const b = { ...form, id: form.id || genId() }
    await budgetsApi.save(b)
    setOpen(false)
    await load()
  }

  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">{t.budzeti.naslov}</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={()=> { setForm({ id: '', month: (new Date().getMonth()+1), year: new Date().getFullYear(), category: 'Ostalo', limitRsd: 0 }); setOpen(true) }}>
            {t.budzeti.novi}
          </Button>
        </Grid>

        {list.map(b => {
          const spent = spentMap[b.category] || 0
          const carryover = carryoverMap[b.category] || 0
          const effectiveLimit = b.limitRsd + carryover
          const used = Math.min(100, Math.round((spent/effectiveLimit)*100 || 0))
          return (
            <Grid key={b.id} item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2">{b.category} — {b.month}.{b.year}</Typography>
                  <Typography variant="h6">Limit: {new Intl.NumberFormat('sr-RS').format(b.limitRsd)} RSD</Typography>
                  {carryover > 0 && <Typography variant="body2" color="success.main">{t.budzeti.prenetoIzPrethodnog}: {new Intl.NumberFormat('sr-RS').format(carryover)} RSD</Typography>}
                  {carryover > 0 && <Typography variant="body2">{t.budzeti.efektivniLimit}: {new Intl.NumberFormat('sr-RS').format(effectiveLimit)} RSD</Typography>}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 1 }}>
                    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                      <CircularProgress
                        variant="determinate"
                        value={100}
                        size={64}
                        thickness={5}
                        sx={{ color: (theme) => theme.palette.mode === 'dark' ? 'grey.700' : 'grey.300' }}
                      />
                      <CircularProgress
                        variant="determinate"
                        value={used}
                        size={64}
                        thickness={5}
                        sx={{ position: 'absolute', top: 0, left: 0, color: used > 90 ? '#e53935' : used > 70 ? '#fb8c00' : '#4caf50' }}
                      />
                    </Box>
                    <Box>
                      <Typography variant="body2">Potrošeno: {new Intl.NumberFormat('sr-RS').format(spent)} RSD</Typography>
                      <Typography variant="body2">{t.budzeti.preostalo}: {new Intl.NumberFormat('sr-RS').format(Math.max(0, effectiveLimit - spent))} RSD</Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{used}%</Typography>
                  {spent > effectiveLimit && <Typography color="error">{t.budzeti.prekoracenje}</Typography>}
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <IconButton onClick={()=> handleDelete(b.id)} aria-label={t.common.obrisi}><DeleteIcon/></IconButton>
                  </div>
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      <Dialog open={open} onClose={()=> setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{t.budzeti.planiranje}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 2 }}>
          <TextField type="number" label={t.common.mesec} value={form.month} onChange={(e)=> setForm({ ...form, month: Number(e.target.value) })} />
          <TextField type="number" label={t.common.godina} value={form.year} onChange={(e)=> setForm({ ...form, year: Number(e.target.value) })} />
          <TextField select label={t.common.kategorija} value={form.category} onChange={(e)=> setForm({ ...form, category: e.target.value })}>
            {t.transakcije.kategorijeRashoda.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <NumberField label={t.budzeti.limit} value={form.limitRsd} onChange={(v)=> setForm({ ...form, limitRsd: v })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={()=> setOpen(false)}>{t.common.otkazi}</Button>
          <Button variant="contained" onClick={handleSave}>{t.common.sacuvaj}</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default Budzeti
