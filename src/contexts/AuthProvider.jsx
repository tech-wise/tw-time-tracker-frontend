import { useMemo, useState } from 'react'
import { clearPendingEmail, clearResetEmail } from '../features/auth/services/authService'
import { clearSession, getSession, setSession } from '../services/storage'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession())

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login(nextUser) {
        clearPendingEmail()
        clearResetEmail()
        setSession(nextUser)
        setUser(nextUser)
      },
      logout() {
        clearPendingEmail()
        clearResetEmail()
        clearSession()
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
