import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { clearPendingEmail, clearResetEmail, endSession, fetchSession, loadSession } from '../features/auth/services/authService'
import { queryKeys } from '../services/api/queryKeys'
import { AuthContext } from './auth-context'

const REFRESH_MS = 14 * 60 * 1000

export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const sessionQuery = useQuery({
    queryKey: queryKeys.session,
    queryFn: loadSession,
    staleTime: REFRESH_MS,
    refetchInterval: (query) => (query.state.data ? REFRESH_MS : false),
  })

  const user = sessionQuery.data ?? null
  const ready = sessionQuery.isFetched

  const login = useCallback((nextUser) => {
    clearPendingEmail()
    clearResetEmail()
    queryClient.setQueryData(queryKeys.session, nextUser)
  }, [queryClient])

  const logout = useCallback(async () => {
    try {
      await endSession()
    } catch {
      // The local session still ends. The device cookie stays so a trusted browser can skip the code.
    }
    clearPendingEmail()
    clearResetEmail()
    queryClient.setQueryData(queryKeys.session, null)
    queryClient.removeQueries({ queryKey: queryKeys.trustedDevices })
  }, [queryClient])

  const refreshUser = useCallback(async () => {
    const nextUser = await fetchSession()
    queryClient.setQueryData(queryKeys.session, nextUser)
    return nextUser
  }, [queryClient])

  const value = useMemo(
    () => ({
      user,
      ready,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshUser,
    }),
    [user, ready, login, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
