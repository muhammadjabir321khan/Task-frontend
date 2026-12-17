import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { AuthContext, type AuthContextValue } from '@/features/auth/AuthContext'
import type { User } from '@/types/models'

export const testUser: User = { id: 1, name: 'Test User', email: 'test@example.com', phone: null, created_at: '2026-01-01T00:00:00Z' }

export function createTestQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
}

interface Options {
  path?: string
  routes?: RouteObject[]
  auth?: Partial<AuthContextValue>
  queryClient?: QueryClient
}

/** Render inside QueryClient + Auth context + a memory router. */
export function renderWithProviders(ui: ReactElement, { path = '/', routes, auth, queryClient = createTestQueryClient() }: Options = {}) {
  const authValue: AuthContextValue = {
    user: testUser,
    isLoading: false,
    isAuthenticated: true,
    signedOut: false,
    isLoggingOut: false,
    logout: async () => {},
    ...auth,
  }
  const router = createMemoryRouter(routes ?? [{ path, element: ui }], { initialEntries: [path] })

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>
    </QueryClientProvider>
  )

  return { router, queryClient, ...render(<RouterProvider router={router} />, { wrapper: Wrapper }) }
}
