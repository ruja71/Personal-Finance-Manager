import React from 'react'
import { TextField } from '@mui/material'
import { formatNumber, parseLocaleNumber } from '../utils/format'

type Props = {
  value: number
  onChange: (v: number) => void
  label: string
}

export const NumberField: React.FC<Props> = React.memo(({ value, onChange, label }) => {
  const [text, setText] = React.useState(() => formatNumber(value, 2))
  const [focused, setFocused] = React.useState(false)

  React.useEffect(() => {
    if (!focused) setText(formatNumber(value, 2))
  }, [value, focused])

  const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    setText(raw)
    onChange(parseLocaleNumber(raw))
  }, [onChange])

  const handleFocus = React.useCallback(() => setFocused(true), [])

  const handleBlur = React.useCallback(() => {
    setFocused(false)
    const n = parseLocaleNumber(text)
    onChange(n)
    setText(formatNumber(n, 2))
  }, [text, onChange])

  return (
    <TextField
      type="text"
      label={label}
      value={text}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      inputProps={{ inputMode: 'decimal' }}
    />
  )
})
