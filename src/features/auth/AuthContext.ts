import { createContext, useContext } from 'react'
import type { User } from '@/types/models'

export interface AuthContextValue {
  user: User | null
  /** True until the initial GET /user has resolved. */
  isLoading: boolean
  isAuthenticated: boolean
  /** True after an explicit logout (until the next login): guards then skip "return to page". */
  signedOut: boolean
  isLoggingOut: boolean
  /** Ends the session on the server and clears every cached resource. */
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
