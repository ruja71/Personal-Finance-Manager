import React, { useMemo, useCallback } from 'react'
import { Typography, Grid, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, ToggleButton, ToggleButtonGroup, IconButton, Card, CardContent, Box, Snackbar, Alert } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import { useI18n } from '../modules/i18n/I18nProvider'
import { transactionsApi } from '../storage/transactions'
import type { Transaction, TransType } from '../models/types'
import { formatDate, genId } from '../utils/format'
import { NumberField } from '../components/NumberField'

const emptyTx = (): Transaction => ({
  id: genId(),
  type: 'PRIHOD',
  amountRsd: 0,
  date: new Date().toISOString(),
  category: 'Ostalo',
  description: '',
  note: ''
})

const Transakcije: React.FC = () => {
  const { t } = useI18n()
  const [list, setList] = React.useState<Transaction[]>([])
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState<Transaction>(emptyTx())
  const [filterType, setFilterType] = React.useState<TransType | 'SVE'>('SVE')
  const [snack, setSnack] = React.useState<{ open: boolean; msg: string; ok: boolean }>({ open: false, msg: '', ok: true })

  const kategorijePrihoda = t.transakcije.kategorijePrihoda as string[]
  const kategorijeRashoda = t.transakcije.kategorijeRashoda as string[]

  const load = React.useCallback(async () => {
    try {
      const l = await transactionsApi.list()
      setList(l.sort((a,b)=> b.date.localeCompare(a.date)))
    } catch (err) {
      const { logError } = await import('../utils/logger')
      logError('Transakcije::load', err)
    }
  }, [])
  React.useEffect(() => { load() }, [load])

  const handleSave = React.useCallback(async () => {
    try {
      await transactionsApi.save(form)
      setOpen(false)
      setForm(emptyTx())
      await load()
    } catch (err) {
      const { logError } = await import('../utils/logger')
      logError('Transakcije::save', err)
      setSnack({ open: true, msg: t.common.greska, ok: false })
    }
  }, [form, load])

  const handleDelete = React.useCallback(async (id: string) => {
    if (!confirm(t.transakcije.potvrditeBrisanje)) return
    try {
      await transactionsApi.remove(id)
      await load()
    } catch (err) {
      const { logError } = await import('../utils/logger')
      logError('Transakcije::delete', err)
    }
  }, [load, t.transakcije.potvrditeBrisanje])

  const filtered = useMemo(() =>
    list.filter(tx => filterType === 'SVE' ? true : tx.type === filterType),
    [list, filterType]
  )

  const numFormat = useMemo(() => new Intl.NumberFormat('sr-RS'), [])

  const handleEdit = useCallback((tx: Transaction) => {
    setForm(tx)
    setOpen(true)
  }, [])

  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={1}>
          <Typography variant="h5">{t.nav.transakcije}</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
            <ToggleButtonGroup exclusive value={filterType} onChange={(_, v)=> setFilterType(v || 'SVE')} size="small">
              <ToggleButton value="SVE">Sve</ToggleButton>
              <ToggleButton value="PRIHOD">{t.common.prihodi}</ToggleButton>
              <ToggleButton value="RASHOD">{t.common.rashodi}</ToggleButton>
            </ToggleButtonGroup>
            <Button variant="contained" startIcon={<AddIcon />} onClick={()=> { setForm(emptyTx()); setOpen(true) }}>
              {t.common.dodaj}
            </Button>
          </Box>
        </Grid>

        <Grid item xs={12}>
          {filtered.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <Typography>Nema podataka</Typography>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {filtered.map((row) => (
                <Grid item xs={12} sm={6} md={3} key={row.id}>
                  <Card sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderLeft: `4px solid ${row.type === 'PRIHOD' ? '#4caf50' : '#f44336'}`,
                    '&:hover': { boxShadow: 3 }
                  }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                        <Box>
                          <Typography color="textSecondary" variant="caption">
                            {formatDate(row.date)}
                          </Typography>
                          <Typography sx={{ color: row.type === 'PRIHOD' ? 'success.main' : 'error.main', fontWeight: 600, mt: 0.5 }}>
                            {row.type === 'PRIHOD' ? t.common.prihodi : t.common.rashodi}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <IconButton size="small" onClick={() => handleEdit(row)} aria-label={t.common.izmeni}><EditIcon fontSize="small"/></IconButton>
                          <IconButton size="small" onClick={() => handleDelete(row.id)} aria-label={t.common.obrisi}><DeleteIcon fontSize="small"/></IconButton>
                        </Box>
                      </Box>

                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        <strong>Kategorija:</strong> {row.category}
                      </Typography>

                      <Typography variant="body2" sx={{ mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <strong>Opis:</strong> {row.description || '-'}
                      </Typography>

                      <Box sx={{ pt: 1, borderTop: '1px solid #eee', mt: 1 }}>
                        <Typography variant="h6" sx={{ color: row.type === 'PRIHOD' ? 'success.main' : 'error.main', fontWeight: 700 }}>
                          {numFormat.format(row.amountRsd)} RSD
                        </Typography>
                      </Box>

                      {row.note && (
                        <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 1, fontStyle: 'italic' }}>
                          Napomena: {row.note}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Grid>
      </Grid>

      <Dialog open={open} onClose={()=> setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{form.type === 'PRIHOD' ? t.common.prihodi : t.common.rashodi}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 2 }}>
          <TextField
            select
            label={t.common.tip}
            value={form.type}
            onChange={(e)=> setForm({...form, type: e.target.value as TransType})}
          >
            <MenuItem value="PRIHOD">{t.common.prihodi}</MenuItem>
            <MenuItem value="RASHOD">{t.common.rashodi}</MenuItem>
          </TextField>

          <TextField
            select
            label={t.common.kategorija}
            value={form.category}
            onChange={(e)=> setForm({...form, category: e.target.value})}
          >
            {(form.type === 'PRIHOD' ? kategorijePrihoda : kategorijeRashoda).map(k => <MenuItem key={k} value={k}>{k}</MenuItem>)}
          </TextField>

          <NumberField label={t.common.iznos} value={form.amountRsd} onChange={(v)=> setForm({...form, amountRsd: v})} />

          <TextField
            type="date"
            label={t.common.datum}
            value={(form.date || '').substring(0,10)}
            onChange={(e)=> setForm({...form, date: new Date(e.target.value).toISOString()})}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            label={t.common.opis}
            value={form.description}
            onChange={(e)=> setForm({...form, description: e.target.value})}
          />

          <TextField
            label={t.common.napomena}
            value={form.note}
            onChange={(e)=> setForm({...form, note: e.target.value})}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={()=> setOpen(false)}>{t.common.otkazi}</Button>
          <Button variant="contained" onClick={handleSave}>{t.common.sacuvaj}</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={snack.open} autoHideDuration={4000} onClose={()=> setSnack(s=>({...s, open:false}))}>
        <Alert severity={snack.ok ? 'success' : 'error'} onClose={()=> setSnack(s=>({...s, open:false}))}>{snack.msg}</Alert>
      </Snackbar>
    </>
  )
}

export default Transakcije
