import React from 'react'
import { Card, CardContent, Typography, Grid, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, LinearProgress, IconButton, Box } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import { useI18n } from '../modules/i18n/I18nProvider'
import { goalsApi } from '../storage/goals'
import type { SavingsGoal } from '../models/types'
import { genId } from '../utils/format'
import { NumberField } from '../components/NumberField'

const Stednja: React.FC = () => {
  const { t } = useI18n()
  const [list, setList] = React.useState<SavingsGoal[]>([])
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState<SavingsGoal>({ id: '', name: '', targetAmountRsd: 0, targetDate: new Date().toISOString(), currentAmountRsd: 0 })

  const load = async () => { setList(await goalsApi.list()) }
  React.useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm(t.transakcije.potvrditeBrisanje)) return
    await goalsApi.remove(id)
    await load()
  }

  const handleSave = async () => {
    const g = { ...form, id: form.id || genId() }
    await goalsApi.save(g)
    setOpen(false)
    await load()
  }

  const totalCurrent = list.reduce((s, g) => s + g.currentAmountRsd, 0)
  const totalTarget = list.reduce((s, g) => s + g.targetAmountRsd, 0)
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalCurrent / totalTarget) * 100)) : 0

  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">{t.stednja.naslov}</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={()=> { setForm({ id: '', name: '', targetAmountRsd: 0, targetDate: new Date().toISOString(), currentAmountRsd: 0 }); setOpen(true) }}>
            {t.common.dodaj}
          </Button>
        </Grid>

        {list.length > 0 && (
          <Grid item xs={12}>
            <Card sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
              <CardContent sx={{ py: '15px !important' }}>
                <Typography variant="subtitle1">{t.stednja.naslov}</Typography>
                <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap', mt: 1 }}>
                  <Box>
                    <Typography variant="body2">{t.common.ukupno}</Typography>
                    <Typography variant="h6">{new Intl.NumberFormat('sr-RS').format(totalCurrent)} RSD</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2">{t.stednja.ciljniIznos}</Typography>
                    <Typography variant="h6">{new Intl.NumberFormat('sr-RS').format(totalTarget)} RSD</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2">{t.stednja.napredak}</Typography>
                    <Typography variant="h6">{overallPct}%</Typography>
                  </Box>
                </Box>
                <LinearProgress value={overallPct} variant="determinate" sx={{ mt: 1, height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.3)', '& .MuiLinearProgress-bar': { bgcolor: 'white' } }} />
              </CardContent>
            </Card>
          </Grid>
        )}

        {list.map(g => {
          const pct = Math.min(100, Math.round((g.currentAmountRsd/g.targetAmountRsd)*100 || 0))
          return (
            <Grid key={g.id} item xs={12} md={6}>
              <Card>
                <CardContent sx={{ py: '15px !important' }}>
                  <Typography variant="h6">{g.name}</Typography>
                  <Typography variant="body2">{t.stednja.ciljniIznos}: {new Intl.NumberFormat('sr-RS').format(g.targetAmountRsd)} RSD</Typography>
                  <Typography variant="body2">Do: {g.targetDate.substring(0,10)}</Typography>
                  <LinearProgress value={pct} variant="determinate" sx={{ my: 1 }} />
                  <Typography variant="body2">{t.stednja.napredak}: {pct}% — {t.stednja.preostalo}: {new Intl.NumberFormat('sr-RS').format(Math.max(0, g.targetAmountRsd - g.currentAmountRsd))} RSD</Typography>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <IconButton onClick={()=> { setForm(g); setOpen(true) }} aria-label={t.common.izmeni}><EditIcon/></IconButton>
                    <IconButton onClick={()=> handleDelete(g.id)} aria-label={t.common.obrisi}><DeleteIcon/></IconButton>
                  </div>
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      <Dialog open={open} onClose={()=> setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{t.stednja.naslov}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 2 }}>
          <TextField label={t.stednja.cilj} value={form.name} onChange={(e)=> setForm({ ...form, name: e.target.value })} />
          <NumberField label={t.stednja.ciljniIznos} value={form.targetAmountRsd} onChange={(v)=> setForm({ ...form, targetAmountRsd: v })} />
          <TextField type="date" label={t.stednja.ciljniDatum} value={(form.targetDate || '').substring(0,10)} onChange={(e)=> setForm({ ...form, targetDate: new Date(e.target.value).toISOString() })} InputLabelProps={{ shrink: true }} />
          <NumberField label="Trenutno" value={form.currentAmountRsd} onChange={(v)=> setForm({ ...form, currentAmountRsd: v })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={()=> setOpen(false)}>{t.common.otkazi}</Button>
          <Button variant="contained" onClick={handleSave}>{t.common.sacuvaj}</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default Stednja
