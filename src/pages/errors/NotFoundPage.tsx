import { FileQuestion } from 'lucide-react'
import { usePageTitle } from '@/hooks/usePageTitle'
import { ErrorPage } from './ErrorPage'

export function NotFoundPage() {
  usePageTitle('Page not found')
  return <ErrorPage code="404" title="Page not found" message="The page you are looking for does not exist or has been moved." icon={FileQuestion} />
}
