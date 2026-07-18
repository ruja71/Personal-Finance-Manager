import React, { createContext, useContext, useEffect } from 'react'
import { useLockStore } from '../security/auth'

const LockCtx = createContext(true)

/**
 * React context provider that wraps the app with lock/session monitoring.
 * Sets up global click and keydown listeners to track user activity,
 * and runs ensureUnlocked every 30 seconds to auto-lock on session expiry.
 *
 * @param children - Child components to render within the locked context
 *
 * @example
 * <AppLockProvider>
 *   <App />
 * </AppLockProvider>
 */
export const AppLockProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { ensureUnlocked, updateActivity } = useLockStore()
  useEffect(() => {
    const onAny = () => updateActivity()
    window.addEventListener('click', onAny)
    window.addEventListener('keydown', onAny)
    const id = setInterval(() => ensureUnlocked(), 30_000)
    return () => { window.removeEventListener('click', onAny); window.removeEventListener('keydown', onAny); clearInterval(id) }
  }, [ensureUnlocked, updateActivity])

  return <LockCtx.Provider value={true}>{children}</LockCtx.Provider>
}

/**
 * Hook that returns whether the app is currently locked.
 * Must be used within an AppLockProvider.
 *
 * @returns true if the app is unlocked (always true in current implementation)
 *
 * @example
 * const isUnlocked = useAppLock()
 */
export const useAppLock = () => useContext(LockCtx)
