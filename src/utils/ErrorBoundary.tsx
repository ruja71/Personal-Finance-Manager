import React from 'react'
import { Box, Typography, Button } from '@mui/material'
import { logError } from './logger'

type Props = { children: React.ReactNode }
type State = { hasError: boolean; error?: Error }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logError('ErrorBoundary', error)
    logError('ErrorBoundary::componentStack', info.componentStack || '')
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>Došlo je do greške</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {this.state.error?.message || 'Nepoznata greška'}
        </Typography>
        <Button variant="contained" onClick={() => this.setState({ hasError: false })}>
          Pokušaj ponovo
        </Button>
      </Box>
    )
  }
}
