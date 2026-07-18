import React from 'react'
import { Card, CardContent, Typography, Button, Snackbar, Alert } from '@mui/material'
import { useI18n } from '../modules/i18n/I18nProvider'
import { tauriInvoke } from '../storage/tauri'
import { logError } from '../utils/logger'

const Backup: React.FC = () => {
  const { t } = useI18n()
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; msg: string; severity: 'success' | 'error' }>({ open: false, msg: '', severity: 'success' })

  const createBackup = async () => {
    try {
      const json = await tauriInvoke<string>('export_backup')
      const { save } = await import('@tauri-apps/plugin-dialog')
      const { writeTextFile } = await import('@tauri-apps/plugin-fs')
      const path = await save({
        defaultPath: 'rezervna-kopija-finansije.json',
        filters: [{ name: 'JSON', extensions: ['json'] }]
      })
      if (path) {
        await writeTextFile(path, json)
        setSnackbar({ open: true, msg: t.backup.uspesno, severity: 'success' })
      }
    } catch (e) {
      logError('Backup::createBackup', e)
      setSnackbar({ open: true, msg: t.backup.greska, severity: 'error' })
    }
  }

  const restore = async (file: File) => {
    try {
      const text = await file.text()
      await tauriInvoke<void>('import_backup', { json: text })
      setSnackbar({ open: true, msg: t.backup.uspesno, severity: 'success' })
    } catch (e) {
      logError('Backup::restore', e)
      setSnackbar({ open: true, msg: t.backup.greska, severity: 'error' })
    }
  }

  const onFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) restore(f)
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h5">{t.backup.naslov}</Typography>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <Button variant="contained" onClick={createBackup}>{t.backup.napravi}</Button>
          <Button variant="outlined" component="label">
            {t.backup.obnovi}
            <input type="file" accept=".json" hidden onChange={onFilePick} />
          </Button>
        </div>
      </CardContent>
      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} variant="filled">{snackbar.msg}</Alert>
      </Snackbar>
    </Card>
  )
}

export default Backup
