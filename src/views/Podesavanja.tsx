import React from 'react'
import { Card, CardContent, Typography, Grid, TextField, MenuItem, FormControlLabel, Switch, Button, Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert } from '@mui/material'
import { useI18n } from '../modules/i18n/I18nProvider'
import { useSettings } from '../state/settings'
import { settingsApi } from '../storage/settings'
import { setupPIN } from '../security/auth'
import { NumberField } from '../components/NumberField'

const Podesavanja: React.FC = () => {
  const { t, lang, setLang } = useI18n()
  const { settings, setSettings } = useSettings()
  const [model, setModel] = React.useState(settings)
  React.useEffect(() => { setModel(settings) }, [settings])

  const [pinDialogOpen, setPinDialogOpen] = React.useState(false)
  const [newPin, setNewPin] = React.useState('')
  const [pinError, setPinError] = React.useState('')
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; msg: string; severity: 'success' | 'error' }>({ open: false, msg: '', severity: 'success' })

  const save = React.useCallback(async () => {
    try {
      await settingsApi.saveSettings(model)
      await setSettings(model)
      setSnackbar({ open: true, msg: t.podesavanja.podesavanjaSacuvana, severity: 'success' })
    } catch (err) {
      const { logError } = await import('../utils/logger')
      logError('Podesavanja::save', err)
      setSnackbar({ open: true, msg: t.podesavanja.podesavanjaSacuvana, severity: 'error' })
    }
  }, [model, setSettings, t.podesavanja.podesavanjaSacuvana])

  const applyPIN = React.useCallback(() => {
    setNewPin('')
    setPinError('')
    setPinDialogOpen(true)
  }, [])

  const confirmPIN = React.useCallback(async () => {
    if (newPin.trim().length < 4) {
      setPinError(t.onboarding.pinMinLength)
      return
    }
    try {
      await setupPIN(newPin.trim())
      setPinDialogOpen(false)
      setSnackbar({ open: true, msg: t.podesavanja.podesavanjaSacuvana, severity: 'success' })
    } catch (err) {
      const { logError } = await import('../utils/logger')
      logError('Podesavanja::applyPIN', err)
      setSnackbar({ open: true, msg: t.onboarding.pinError, severity: 'error' })
    }
  }, [newPin])

  const removePIN = React.useCallback(async () => {
    try {
      const updated = { ...model, pinHash: undefined, pinSalt: undefined }
      await settingsApi.saveSettings(updated)
      await setSettings(updated)
      setSnackbar({ open: true, msg: t.podesavanja.pinUklonjen || 'PIN uklonjen', severity: 'success' })
    } catch (err) {
      const { logError } = await import('../utils/logger')
      logError('Podesavanja::removePIN', err)
      setSnackbar({ open: true, msg: t.podesavanja.podesavanjaSacuvana, severity: 'error' })
    }
  }, [model, setSettings, t.podesavanja.pinUklonjen])

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Typography variant="h5">{t.podesavanja.naslov}</Typography>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card><CardContent>
          <Typography variant="subtitle1">{t.podesavanja.jezik}</Typography>
          <TextField
            select
            fullWidth
            label={t.podesavanja.jezik}
            value={lang}
            onChange={(e)=> setLang(e.target.value as any)}
            sx={{ mt: 1 }}
          >
            <MenuItem value="sr">{t.podesavanja.srpski}</MenuItem>
            <MenuItem value="en">{t.podesavanja.engleski}</MenuItem>
            <MenuItem value="de">{t.podesavanja.nemacki}</MenuItem>
            <MenuItem value="ru">{t.podesavanja.ruski}</MenuItem>
            <MenuItem value="es">{t.podesavanja.spanjolski}</MenuItem>
            <MenuItem value="fr">{t.podesavanja.francuski}</MenuItem>
            <MenuItem value="it">{t.podesavanja.italijanski}</MenuItem>
            <MenuItem value="pt">{t.podesavanja.portugalski}</MenuItem>
            <MenuItem value="zh">{t.podesavanja.kineski}</MenuItem>
            <MenuItem value="ja">{t.podesavanja.japanski}</MenuItem>
            <MenuItem value="ko">{t.podesavanja.korejski}</MenuItem>
            <MenuItem value="ar">{t.podesavanja.arapski}</MenuItem>
            <MenuItem value="tr">{t.podesavanja.turski}</MenuItem>
            <MenuItem value="pl">{t.podesavanja.poljski}</MenuItem>
          </TextField>
        </CardContent></Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card><CardContent>
          <Typography variant="subtitle1">{t.podesavanja.valuta}</Typography>
          <TextField
            select
            fullWidth
            label={t.common.valuta}
            value={model.currency}
            onChange={(e)=> setModel({ ...model, currency: e.target.value as any })}
            sx={{ mt: 1 }}
          >
            <MenuItem value="RSD">RSD</MenuItem>
            <MenuItem value="EUR">EUR</MenuItem>
            <MenuItem value="USD">USD</MenuItem>
          </TextField>
          <Typography variant="body2" sx={{ mt: 2 }}>{t.podesavanja.kursRucniUnos}</Typography>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <NumberField label="EUR" value={model.ratesEur} onChange={(v)=> setModel({ ...model, ratesEur: v })} />
            <NumberField label="USD" value={model.ratesUsd} onChange={(v)=> setModel({ ...model, ratesUsd: v })} />
          </div>
        </CardContent></Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card><CardContent>
          <Typography variant="subtitle1">{t.podesavanja.sigurnost}</Typography>
          <FormControlLabel
            control={<Switch checked={model.encryption} onChange={(e)=> setModel({ ...model, encryption: e.target.checked })} />}
            label={t.podesavanja.enkripcija}
          />
          <TextField
            type="number"
            label={t.podesavanja.tajmautSesije}
            value={model.sessionTimeoutMin}
            onChange={(e)=> setModel({ ...model, sessionTimeoutMin: Number(e.target.value) })}
            sx={{ display: 'block', mt: 1 }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <Button variant="outlined" onClick={applyPIN}>{t.podesavanja.kreirajPIN}</Button>
            {model.pinHash && (
              <Button variant="outlined" color="warning" onClick={removePIN}>{t.podesavanja.ukloniPIN}</Button>
            )}
          </div>
        </CardContent></Card>
      </Grid>

      <Grid item xs={12}>
        <Button variant="contained" onClick={save}>{t.common.sacuvaj}</Button>
      </Grid>

      <Dialog open={pinDialogOpen} onClose={() => setPinDialogOpen(false)}>
        <DialogTitle>{t.podesavanja.kreirajPIN || 'Kreiraj PIN'}</DialogTitle>
        <DialogContent>
          <TextField
            label={t.onboarding.unesitePIN}
            type="password"
            value={newPin}
            onChange={(e) => { setNewPin(e.target.value); setPinError('') }}
            onKeyDown={(e) => { if (e.key === 'Enter') confirmPIN() }}
            error={!!pinError}
            helperText={pinError}
            autoFocus
            fullWidth
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPinDialogOpen(false)}>Otkazi</Button>
          <Button onClick={confirmPIN} variant="contained">Sacuvaj</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} variant="filled">{snackbar.msg}</Alert>
      </Snackbar>
    </Grid>
  )
}

export default Podesavanja
