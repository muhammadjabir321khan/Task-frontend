import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { authApi } from '@/api'
import { setUnauthorizedHandler } from '@/lib/axios'
import { queryKeys } from '@/lib/queryKeys'
import { AuthContext, type AuthContextValue } from './AuthContext'

/**
 * Holds the authenticated user (server state, via TanStack Query).
 * Credentials never touch localStorage: Sanctum keeps the session in an
 * HttpOnly cookie and GET /user tells us who is logged in.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [signedOut, setSignedOut] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const { data: user, isPending } = useQuery({
    queryKey: queryKeys.authUser,
    queryFn: authApi.me,
    staleTime: Infinity,
    retry: false,
  })

  // A new login after an explicit logout: back to normal redirect behaviour.
  if (user && signedOut) setSignedOut(false)

  /** Drop the user and every cached resource of theirs (keeps the auth query itself). */
  const clearSession = useCallback(() => {
    queryClient.setQueryData(queryKeys.authUser, null)
    queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== queryKeys.authUser[0] })
  }, [queryClient])

  useEffect(() => {
    // Any 401 (expired session) drops the user; protected routes then redirect to /login
    // and remember the page so the user returns there after logging in again.
    setUnauthorizedHandler(() => {
      if (queryClient.getQueryData(queryKeys.authUser)) clearSession()
    })
    return () => setUnauthorizedHandler(null)
  }, [queryClient, clearSession])

  const logout = useCallback(async () => {
    setIsLoggingOut(true)
    let message = 'You have been logged out.'
    try {
      message = (await authApi.logout()).message ?? message
    } catch {
      // Even if the request fails (e.g. session already expired) the local session is cleared.
    }
    setSignedOut(true)
    clearSession()
    setIsLoggingOut(false)
    toast.success(message)
  }, [clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({ user: user ?? null, isLoading: isPending, isAuthenticated: !!user, signedOut, isLoggingOut, logout }),
    [user, isPending, signedOut, isLoggingOut, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
