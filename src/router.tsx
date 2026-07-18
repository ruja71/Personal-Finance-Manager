import React, { Suspense, lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import { Shell } from './shell/Shell'

const Dashboard = lazy(() => import('./views/Dashboard'))
const Transakcije = lazy(() => import('./views/Transakcije'))
const Budzeti = lazy(() => import('./views/Budzeti'))
const Stednja = lazy(() => import('./views/Stednja'))
const Izvestaji = lazy(() => import('./views/Izvestaji'))
const Podesavanja = lazy(() => import('./views/Podesavanja'))
const Zakazano = lazy(() => import('./views/Zakazano'))
const Backup = lazy(() => import('./views/Backup'))

const Loading = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
    <CircularProgress />
  </Box>
)

const SuspenseWrapper = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<Loading />}>{children}</Suspense>
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Shell />,
    children: [
      { index: true, element: <SuspenseWrapper><Dashboard /></SuspenseWrapper> },
      { path: 'transakcije', element: <SuspenseWrapper><Transakcije /></SuspenseWrapper> },
      { path: 'budzeti', element: <SuspenseWrapper><Budzeti /></SuspenseWrapper> },
      { path: 'stednja', element: <SuspenseWrapper><Stednja /></SuspenseWrapper> },
      { path: 'izvestaji', element: <SuspenseWrapper><Izvestaji /></SuspenseWrapper> },
      { path: 'zakazano', element: <SuspenseWrapper><Zakazano /></SuspenseWrapper> },
      { path: 'backup', element: <SuspenseWrapper><Backup /></SuspenseWrapper> },
      { path: 'podesavanja', element: <SuspenseWrapper><Podesavanja /></SuspenseWrapper> },
    ],
  },
])
