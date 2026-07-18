import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

const { mockUnlockWithPIN, mockUseI18n, mockLockStoreFn } = vi.hoisted(() => {
  const d = {
    auth: {
      zakljucano: 'Aplikacija je zaključana',
      unesitePIN: 'Unesite PIN za otključavanje',
      pogresanPIN: 'Pogrešan PIN',
      otkljucaj: 'Otključaj',
    },
  }
  const unlock = vi.fn()
  return {
    mockUnlockWithPIN: unlock,
    mockUseI18n: vi.fn(() => ({ t: d })),
    mockLockStoreFn: vi.fn(() => ({ locked: true, unlockWithPIN: unlock })),
  }
})

vi.mock('../../security/auth', () => ({
  useLockStore: mockLockStoreFn,
}))

vi.mock('../../modules/i18n/I18nProvider', () => ({
  useI18n: mockUseI18n,
}))

import { LockScreen } from '../../views/LockScreen'

describe('LockScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders when locked=true', () => {
    mockLockStoreFn.mockReturnValue({ locked: true, unlockWithPIN: mockUnlockWithPIN })
    render(<LockScreen />)
    expect(screen.getByText('Aplikacija je zaključana')).toBeDefined()
  })

  it('does not render when locked=false', () => {
    mockLockStoreFn.mockReturnValue({ locked: false, unlockWithPIN: mockUnlockWithPIN })
    render(<LockScreen />)
    expect(screen.queryByText('Aplikacija je zaključana')).toBeNull()
  })

  it('calls unlockWithPIN on button click', () => {
    mockLockStoreFn.mockReturnValue({ locked: true, unlockWithPIN: mockUnlockWithPIN })
    mockUnlockWithPIN.mockResolvedValue(true)
    render(<LockScreen />)
    fireEvent.change(screen.getByLabelText('Unesite PIN za otključavanje'), { target: { value: '1234' } })
    fireEvent.click(screen.getByText('Otključaj'))
    expect(mockUnlockWithPIN).toHaveBeenCalledWith('1234')
  })

  it('shows error state when PIN wrong', async () => {
    mockLockStoreFn.mockReturnValue({ locked: true, unlockWithPIN: mockUnlockWithPIN })
    mockUnlockWithPIN.mockResolvedValue(false)
    render(<LockScreen />)
    fireEvent.change(screen.getByLabelText('Unesite PIN za otključavanje'), { target: { value: '0000' } })
    fireEvent.click(screen.getByText('Otključaj'))
    await waitFor(() => {
      expect(screen.getByText((content) => content.includes('Pogrešan PIN'))).toBeDefined()
    })
  })

  it('allows typing PIN and pressing Enter', () => {
    mockLockStoreFn.mockReturnValue({ locked: true, unlockWithPIN: mockUnlockWithPIN })
    mockUnlockWithPIN.mockResolvedValue(true)
    render(<LockScreen />)
    const input = screen.getByLabelText('Unesite PIN za otključavanje')
    fireEvent.change(input, { target: { value: '1234' } })
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })
    expect(mockUnlockWithPIN).toHaveBeenCalledWith('1234')
  })
})
