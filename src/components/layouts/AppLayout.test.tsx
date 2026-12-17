import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/utils'
import { AppLayout } from './AppLayout'

const layoutRoutes = [
  {
    element: <AppLayout />,
    children: [{ path: '/dashboard', element: <p>Dashboard content</p> }],
  },
  { path: '/login', element: <p>Login page</p> },
]

const desktopSidebar = () => document.querySelector('aside[data-collapsed]') as HTMLElement

describe('AppLayout sidebar', () => {
  beforeEach(() => window.localStorage.clear())

  it('collapses to an icon rail, keeps accessible names and remembers the choice', async () => {
    renderWithProviders(<></>, { routes: layoutRoutes, path: '/dashboard' })
    await screen.findByText('Dashboard content')

    expect(desktopSidebar()).toHaveAttribute('data-collapsed', 'false')
    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))

    expect(desktopSidebar()).toHaveAttribute('data-collapsed', 'true')
    expect(window.localStorage.getItem('tm.sidebar.collapsed')).toBe('true')
    // Labels are hidden visually but links stay reachable by name, with tooltips.
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects')
    expect(screen.getByRole('tooltip', { name: 'Projects' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(desktopSidebar()).toHaveAttribute('data-collapsed', 'false')
  })

  it('restores the collapsed state and toggles with Ctrl+B', async () => {
    window.localStorage.setItem('tm.sidebar.collapsed', 'true')
    renderWithProviders(<></>, { routes: layoutRoutes, path: '/dashboard' })
    await screen.findByText('Dashboard content')

    expect(desktopSidebar()).toHaveAttribute('data-collapsed', 'true')
    await userEvent.keyboard('{Control>}b{/Control}')
    expect(desktopSidebar()).toHaveAttribute('data-collapsed', 'false')
  })

  it('logs out and redirects to the login page', async () => {
    const logout = vi.fn().mockResolvedValue(undefined)
    const { router } = renderWithProviders(<></>, { routes: layoutRoutes, path: '/dashboard', auth: { logout } })
    await screen.findByText('Dashboard content')

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(logout).toHaveBeenCalledOnce()
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.state).toBeNull()
  })
})
