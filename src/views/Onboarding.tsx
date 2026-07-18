import React from 'react'
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Typography } from '@mui/material'
import { useI18n } from '../modules/i18n/I18nProvider'
import { useSettings } from '../state/settings'
import { setupPIN } from '../security/auth'

const STORAGE_KEY = 'onboarding_done'

export const Onboarding: React.FC = () => {
  const { t } = useI18n()
  const { settings, setSettings } = useSettings()
  const [open, setOpen] = React.useState(false)
  const [pin, setPin] = React.useState('')
  const [error, setError] = React.useState('')
  const [step, setStep] = React.useState<'choose' | 'set-pin'>('choose')

  React.useEffect(() => {
    const done = localStorage.getItem(STORAGE_KEY)
    if (!done && !settings.pinHash) {
      setOpen(true)
    }
  }, [settings.pinHash])

  const finish = () => {
    localStorage.setItem(STORAGE_KEY, 'true')
    setOpen(false)
  }

  const handleSetPin = async () => {
    if (pin.trim().length < 4) {
      setError(t.onboarding.pinMinLength || 'PIN mora imati najmanje 4 cifre')
      return
    }
    try {
      await setupPIN(pin.trim())
      setPin('')
      setError('')
      finish()
    } catch {
      setError(t.onboarding.pinError || 'Greska pri cuvanju PIN-a')
    }
  }

  const handleSkip = () => {
    finish()
  }

  if (!open) return null

  return (
    <Dialog open={open} disableEscapeKeyDown>
      <DialogTitle>{t.onboarding.naslov}</DialogTitle>
      <DialogContent>
        {step === 'choose' && (
          <>
            <Typography sx={{ mb: 2 }}>{t.onboarding.opis}</Typography>
            <Typography variant="body2" color="text.secondary">
              {t.onboarding.sigurnostInfo}
            </Typography>
          </>
        )}
        {step === 'set-pin' && (
          <TextField
            label={t.onboarding.unesitePIN}
            type="password"
            value={pin}
            onChange={(e) => { setPin(e.target.value); setError('') }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSetPin() }}
            error={!!error}
            helperText={error}
            autoFocus
            fullWidth
            sx={{ mt: 1 }}
          />
        )}
      </DialogContent>
      <DialogActions>
        {step === 'choose' ? (
          <>
            <Button onClick={handleSkip}>{t.onboarding.preskoci}</Button>
            <Button onClick={() => setStep('set-pin')} variant="contained">{t.onboarding.postaviPIN}</Button>
          </>
        ) : (
          <>
            <Button onClick={() => { setStep('choose'); setPin(''); setError('') }}>{t.common.otkazi}</Button>
            <Button onClick={handleSetPin} variant="contained">{t.onboarding.sacuvaj}</Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  )
}
