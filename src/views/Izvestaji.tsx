import React from 'react'
import { Card, CardContent, Typography, Grid, Button, Snackbar, Alert } from '@mui/material'
import { useI18n } from '../modules/i18n/I18nProvider'
import { transactionsApi } from '../storage/transactions'
import { exportCSV, exportXLSX, exportPDF } from '../services/export'

const Izvestaji: React.FC = () => {
  const { t } = useI18n()
  const [loading, setLoading] = React.useState(false)
  const [snack, setSnack] = React.useState<{ open: boolean; msg: string; ok: boolean }>({ open: false, msg: '', ok: true })

  const doExport = async (kind: 'csv'|'xlsx'|'pdf') => {
    setLoading(true)
    try {
      const tx = await transactionsApi.list()
      const { save } = await import('@tauri-apps/plugin-dialog')
      const { writeFile, writeTextFile } = await import('@tauri-apps/plugin-fs')

      if (kind === 'csv') {
        const blob = exportCSV(tx)
        const path = await save({ defaultPath: 'izvestaj-transakcije.csv', filters: [{ name: 'CSV', extensions: ['csv'] }] })
        if (path) await writeTextFile(path, await blob.text())
      }
      if (kind === 'xlsx') {
        const xlsxBytes = exportXLSX(tx, [], [])
        const path = await save({ defaultPath: 'izvestaj-transakcije.xlsx', filters: [{ name: 'XLSX', extensions: ['xlsx'] }] })
        if (path) await writeFile(path, xlsxBytes)
      }
      if (kind === 'pdf') {
        const pdfBytes = exportPDF(tx)
        const path = await save({ defaultPath: 'izvestaj-transakcije.pdf', filters: [{ name: 'PDF', extensions: ['pdf'] }] })
        if (path) await writeFile(path, pdfBytes)
      }
      setSnack({ open: true, msg: `${kind.toUpperCase()} ${t.izvestaji.uspesno}`, ok: true })
    } catch (e) {
      const { logError } = await import('../utils/logger')
      logError('Izvestaji::doExport', e)
      setSnack({ open: true, msg: `${e}`, ok: false })
    }
    setLoading(false)
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Typography variant="h5">{t.izvestaji.naslov}</Typography>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card><CardContent>
          <Typography variant="subtitle1">{t.izvestaji.stampaj}</Typography>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button disabled={loading} variant="outlined" onClick={()=> doExport('csv')}>CSV</Button>
            <Button disabled={loading} variant="outlined" onClick={()=> doExport('xlsx')}>XLSX</Button>
            <Button disabled={loading} variant="outlined" onClick={()=> doExport('pdf')}>PDF</Button>
          </div>
        </CardContent></Card>
      </Grid>
      <Snackbar open={snack.open} autoHideDuration={4000} onClose={()=> setSnack(s=>({...s, open:false}))}>
        <Alert severity={snack.ok ? 'success' : 'error'} onClose={()=> setSnack(s=>({...s, open:false}))}>{snack.msg}</Alert>
      </Snackbar>
    </Grid>
  )
}

export default Izvestaji
