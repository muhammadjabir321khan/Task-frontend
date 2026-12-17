import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authApi } from '@/api/authApi'
import { ApiError } from '@/lib/errors'
import { renderWithProviders, testUser } from '@/test/utils'
import { LoginPage } from './LoginPage'

vi.mock('@/api/authApi', () => ({ authApi: { login: vi.fn() } }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const guest = { user: null, isAuthenticated: false }

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows client-side validation errors without calling the API', async () => {
    renderWithProviders(<LoginPage />, { path: '/login', auth: guest })

    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByText('Email is required.')).toBeInTheDocument()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('shows the invalid credentials error under the email field and preserves the email', async () => {
    vi.mocked(authApi.login).mockImplementation(async () => {
      throw new ApiError('These credentials do not match our records.', 422, { email: ['These credentials do not match our records.'] })
    })
    renderWithProviders(<LoginPage />, { path: '/login', auth: guest })

    await userEvent.type(screen.getByLabelText('Email address'), 'test@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByText('These credentials do not match our records.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email address')).toHaveValue('test@example.com')
    expect(screen.getByLabelText('Email address')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Password')).toHaveValue('')
  })

  it('disables the submit button while the request is in flight and navigates on success', async () => {
    let resolve!: (value: Awaited<ReturnType<typeof authApi.login>>) => void
    vi.mocked(authApi.login).mockReturnValue(new Promise((r) => (resolve = r)))

    const { router } = renderWithProviders(<LoginPage />, {
      auth: guest,
      path: '/login',
      routes: [
        { path: '/login', element: <LoginPage /> },
        { path: '/dashboard', element: <p>Dashboard</p> },
      ],
    })

    await userEvent.type(screen.getByLabelText('Email address'), 'test@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    const button = await screen.findByRole('button', { name: /logging in/i })
    expect(button).toBeDisabled()

    resolve({ success: true, message: 'Logged in successfully.', data: testUser })

    await waitFor(() => expect(router.state.location.pathname).toBe('/dashboard'))
    expect(authApi.login).toHaveBeenCalledTimes(1)
  })
})
