import { Suspense } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { FullPageSpinner } from '@/components/ui/Spinner'
import { useAuth } from '@/features/auth/AuthContext'

/**
 * Only for authenticated users. Guests are redirected to /login; when the session
 * expired (not an explicit logout) the page is remembered so login returns there.
 */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading, signedOut } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullPageSpinner />
  if (!isAuthenticated) return <Navigate to="/login" replace state={signedOut ? undefined : { from: location }} />

  return <Outlet />
}

/** Only for guests (login/register); authenticated users go to the dashboard. */
export function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullPageSpinner />
  if (isAuthenticated) {
    const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
    return <Navigate to={from && from !== '/login' ? from : '/dashboard'} replace />
  }

  return <Outlet />
}

/** Suspense boundary for lazily loaded pages. */
export function RootSuspense() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Outlet />
    </Suspense>
  )
}
