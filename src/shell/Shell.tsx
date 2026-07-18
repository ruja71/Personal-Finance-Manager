import React from 'react'
import { AppBar, Toolbar, Typography, IconButton, Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Divider, Button } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import DashboardIcon from '@mui/icons-material/Dashboard'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import SavingsIcon from '@mui/icons-material/Savings'
import AssessmentIcon from '@mui/icons-material/Assessment'
import SettingsIcon from '@mui/icons-material/Settings'
import BackupIcon from '@mui/icons-material/Backup'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import LockIcon from '@mui/icons-material/Lock'
import LockOpenIcon from '@mui/icons-material/LockOpen'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useI18n } from '../modules/i18n/I18nProvider'
import { useAppTheme } from '../theme'
import { useLockStore } from '../security/auth'
import { LockScreen } from '../views/LockScreen'
import { Onboarding } from '../views/Onboarding'

export const Shell: React.FC = () => {
  const [open, setOpen] = React.useState(false)
  const nav = useNavigate()
  const { t } = useI18n()
  const { mode, toggle } = useAppTheme()
  const { locked, lock } = useLockStore()
  const loc = useLocation()

  const items = [
    { to: '/', icon: <DashboardIcon />, label: t.nav.dashboard },
    { to: '/transakcije', icon: <ReceiptLongIcon />, label: t.nav.transakcije },
    { to: '/budzeti', icon: <AccountBalanceWalletIcon />, label: t.nav.budzeti },
    { to: '/stednja', icon: <SavingsIcon />, label: t.nav.stednja },
    { to: '/izvestaji', icon: <AssessmentIcon />, label: t.nav.izvestaji },
    { to: '/zakazano', icon: <EventRepeatIcon />, label: t.nav.zakazano },
    { to: '/backup', icon: <BackupIcon />, label: t.nav.backup },
    { to: '/podesavanja', icon: <SettingsIcon />, label: t.nav.podesavanja },
  ]

  React.useEffect(() => {
    setOpen(false)
  }, [loc])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <IconButton edge="start" color="inherit" aria-label="menu" onClick={() => setOpen(true)}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {t.app.title}
          </Typography>
          <Button color="inherit" onClick={toggle} aria-label={mode === 'dark' ? 'Svetli režim' : 'Tamni režim'} aria-pressed={mode === 'dark'}>
            {mode === 'dark' ? '☀️' : '🌙'}
          </Button>
          <IconButton color="inherit" onClick={lock} aria-label={locked ? t.auth.zakljucano : t.auth.otkljucaj}>
            {locked ? <LockIcon /> : <LockOpenIcon />}
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={open} onClose={() => setOpen(false)}>
        <Box sx={{ width: 280 }} role="navigation" aria-label="Navigacioni meni">
          <List>
            {items.map((it) => (
              <ListItemButton key={it.to} onClick={() => nav(it.to)}>
                <ListItemIcon>{it.icon}</ListItemIcon>
                <ListItemText primary={it.label} />
              </ListItemButton>
            ))}
          </List>
          <Divider />
        </Box>
      </Drawer>

      <Box component="main" sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', p: { xs: 1, sm: 2 }, maxWidth: 1400, width: '100%', mx: 'auto' }}>
        <Outlet />
      </Box>

      <LockScreen />
      <Onboarding />
    </Box>
  )
}
