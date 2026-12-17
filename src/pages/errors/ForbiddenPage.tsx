import { ShieldX } from 'lucide-react'
import { usePageTitle } from '@/hooks/usePageTitle'
import { ErrorPage } from './ErrorPage'

export function ForbiddenPage() {
  usePageTitle('Access denied')
  return <ErrorPage code="403" title="Access denied" message="You do not have permission to access this page." icon={ShieldX} />
}
