import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/utils'
import { GuestRoute, ProtectedRoute } from './guards'

const routes = [
  { element: <GuestRoute />, children: [{ path: '/login', element: <p>Login page</p> }] },
  { element: <ProtectedRoute />, children: [{ path: '/dashboard', element: <p>Dashboard page</p> }] },
]

describe('route guards', () => {
  it('redirects guests from protected routes to /login', async () => {
    const { router } = renderWithProviders(<></>, { routes, path: '/dashboard', auth: { user: null, isAuthenticated: false } })

    expect(await screen.findByText('Login page')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('remembers the requested page when the session expired, but not after an explicit logout', async () => {
    const expired = renderWithProviders(<></>, { routes, path: '/dashboard', auth: { user: null, isAuthenticated: false } })
    await screen.findByText('Login page')
    expect(expired.router.state.location.state).toMatchObject({ from: { pathname: '/dashboard' } })
    expired.unmount()

    const loggedOut = renderWithProviders(<></>, { routes, path: '/dashboard', auth: { user: null, isAuthenticated: false, signedOut: true } })
    await screen.findByText('Login page')
    expect(loggedOut.router.state.location.state).toBeNull()
  })

  it('renders protected routes for authenticated users', async () => {
    renderWithProviders(<></>, { routes, path: '/dashboard' })

    expect(await screen.findByText('Dashboard page')).toBeInTheDocument()
  })

  it('redirects authenticated users away from /login', async () => {
    const { router } = renderWithProviders(<></>, { routes, path: '/login' })

    expect(await screen.findByText('Dashboard page')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/dashboard')
  })

  it('shows a loader while the session is being resolved', () => {
    renderWithProviders(<></>, { routes, path: '/dashboard', auth: { user: null, isAuthenticated: false, isLoading: true } })

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument()
  })
})
