import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { useI18n } from '../modules/i18n/I18nProvider'

const Zakazano: React.FC = () => {
  const { t } = useI18n()
  return (
    <Card>
      <CardContent>
        <Typography variant="h5">{t.zakazano.naslov}</Typography>
        <Typography variant="body2">Planiranje i automatsko generisanje ponavljajućih transakcija je aktivno u pozadini.</Typography>
      </CardContent>
    </Card>
  )
}

export default Zakazano
