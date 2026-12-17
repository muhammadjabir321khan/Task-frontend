import { FileQuestion, ShieldX } from 'lucide-react'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { getErrorMessage, isApiError } from '@/lib/errors'

interface QueryErrorProps {
  error: unknown
  onRetry?: () => void
  /** Where the "back" button of 403/404 states should go. */
  backTo?: string
  backLabel?: string
}

/**
 * Renders the right state for a failed query: 403 → unauthorized,
 * 404 → not found, anything else → retryable error.
 */
export function QueryError({ error, onRetry, backTo = '/dashboard', backLabel = 'Back to dashboard' }: QueryErrorProps) {
  const back = (
    <Link to={backTo} className={buttonVariants({ variant: 'outline' })}>
      {backLabel}
    </Link>
  )

  if (isApiError(error) && error.isForbidden) {
    return <EmptyState icon={ShieldX} title="Access denied" description="You do not have permission to view this resource." action={back} />
  }

  if (isApiError(error) && error.isNotFound) {
    return <EmptyState icon={FileQuestion} title="Not found" description="This resource does not exist or has been deleted." action={back} />
  }

  return <ErrorState message={getErrorMessage(error)} onRetry={onRetry} />
}
