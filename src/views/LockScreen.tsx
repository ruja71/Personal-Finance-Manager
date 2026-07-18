import React from 'react'
import { Dialog, DialogTitle, DialogContent, TextField, DialogActions, Button, Typography, DialogContentText } from '@mui/material'
import { useI18n } from '../modules/i18n/I18nProvider'
import { useLockStore } from '../security/auth'
import { pinRateLimiter } from '../security/RateLimiter'

const MAX_ATTEMPTS = 5
const WINDOW_MS = 60_000
const BLOCK_MS = 300_000

export const LockScreen: React.FC = () => {
  const { t } = useI18n()
  const { locked, unlockWithPIN } = useLockStore()
  const [pin, setPin] = React.useState('')
  const [error, setError] = React.useState(false)
  const [errMsg, setErrMsg] = React.useState('')
  const [blocked, setBlocked] = React.useState(false)
  const [blockedSec, setBlockedSec] = React.useState(0)
  const [resetOpen, setResetOpen] = React.useState(false)
  const [hasPin, setHasPin] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    const check = async () => {
      try {
        const { settingsApi } = await import('../storage/settings')
        const s = await settingsApi.getSettings()
        setHasPin(!!s?.pinHash)
      } catch {
        setHasPin(false)
      }
    }
    check()
  }, [])

  React.useEffect(() => {
    if (!blocked) return
    const id = setInterval(() => {
      const rem = pinRateLimiter.getRemainingAttempts('pin', MAX_ATTEMPTS, WINDOW_MS)
      if (rem > 0) {
        setBlocked(false)
        setBlockedSec(0)
        clearInterval(id)
      } else {
        setBlockedSec(Math.ceil(BLOCK_MS / 1000))
      }
    }, 1000)
    return () => clearInterval(id)
  }, [blocked])

  const submit = async () => {
    if (!pinRateLimiter.isAllowed('pin', MAX_ATTEMPTS, WINDOW_MS, BLOCK_MS)) {
      setBlocked(true)
      setBlockedSec(Math.ceil(BLOCK_MS / 1000))
      setErrMsg(t.auth.pokusajiIstopirani || 'Previse pokusaja. Pokusajte kasnije.')
      setError(true)
      setPin('')
      return
    }

    try {
      const ok = await unlockWithPIN(pin)
      if (!ok) {
        const remaining = pinRateLimiter.getRemainingAttempts('pin', MAX_ATTEMPTS, WINDOW_MS)
        setError(true)
        setErrMsg(remaining > 0
          ? `${t.auth.pogresanPIN} (${remaining})`
          : t.auth.pokusajiIstopirani || 'Previse pokusaja. Pokusajte kasnije.')
        if (remaining <= 0) setBlocked(true)
        setPin('')
      } else {
        pinRateLimiter.reset('pin')
        setError(false)
        setPin('')
      }
    } catch (e: any) {
      setErrMsg(e?.toString() || 'Nepoznata greska')
      setError(true)
      setPin('')
    }
  }

  const handleSkip = () => {
    unlockWithPIN('')
  }

  const handleReset = () => {
    localStorage.removeItem('rate_limiter_state')
    localStorage.removeItem('onboarding_done')
    localStorage.removeItem('lang')
    window.location.reload()
  }

  return (
    <>
      <Dialog open={locked} disableEscapeKeyDown>
        <DialogTitle>{t.auth.zakljucano}</DialogTitle>
        <DialogContent>
          {hasPin === false ? (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {t.onboarding.opis}
            </Typography>
          ) : (
            <TextField
              label={t.auth.unesitePIN}
              type="password"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value)
                setError(false)
              }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !blocked) submit() }}
              error={error}
              helperText={error ? errMsg : ''}
              autoFocus
              fullWidth
              disabled={blocked}
              sx={{ mt: 1 }}
            />
          )}
          {blocked && (
            <Typography variant="body2" color="warning.main" sx={{ mt: 1 }}>
              {blockedSec > 0 ? `Blokirano jos ${blockedSec}s` : ''}
            </Typography>
          )}
          <Button size="small" color="warning" sx={{ mt: 2, textTransform: 'none' }} onClick={() => setResetOpen(true)}>
            {t.auth.zaboraviliPIN}
          </Button>
        </DialogContent>
        <DialogActions>
          {hasPin === false && (
            <Button onClick={handleSkip} sx={{ textTransform: 'none' }}>
              {t.onboarding.preskoci}
            </Button>
          )}
          <Button onClick={submit} variant="contained" disabled={blocked}>{t.auth.otkljucaj}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={resetOpen} onClose={() => setResetOpen(false)}>
        <DialogTitle>{t.auth.zaboraviliPIN}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t.auth.resetUpozorenje}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetOpen(false)}>{t.auth.neOtkazi}</Button>
          <Button color="error" variant="contained" onClick={handleReset}>{t.auth.daObrisi}</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
