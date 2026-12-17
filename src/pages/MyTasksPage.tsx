import { ListChecks } from 'lucide-react'
import { QueryError } from '@/components/QueryError'
import { PriorityFilter, StatusFilter } from '@/components/tasks/TaskFilters'
import { TaskTable } from '@/components/tasks/TaskTable'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { useMyTasks } from '@/features/tasks/hooks'
import { useListParams } from '@/hooks/useListParams'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/lib/utils'
import { TASK_PRIORITIES, TASK_STATUSES, type TaskPriority, type TaskStatus } from '@/types/models'

const FILTER_KEYS = ['status', 'priority'] as const

export function MyTasksPage() {
  usePageTitle('My Tasks')
  const { page, search, filters, update } = useListParams(FILTER_KEYS)
  const status = (TASK_STATUSES as readonly string[]).includes(filters.status) ? (filters.status as TaskStatus) : undefined
  const priority = (TASK_PRIORITIES as readonly string[]).includes(filters.priority) ? (filters.priority as TaskPriority) : undefined

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useMyTasks({ page, status, priority, search: search || undefined })
  const hasFilters = !!(status || priority || search)

  return (
    <>
      <PageHeader title="My Tasks" description="Tasks assigned to you across all projects. You can update the status of each task." />

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput value={search} onChange={(value) => update({ search: value })} placeholder="Search by title…" label="Search tasks by title" />
          <div className="flex flex-col gap-3 sm:flex-row">
            <StatusFilter value={status ?? ''} onChange={(value) => update({ status: value })} />
            <PriorityFilter value={priority ?? ''} onChange={(value) => update({ priority: value })} />
            {hasFilters && (
              <Button variant="ghost" onClick={() => update({ status: null, priority: null, search: null })}>
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {isPending ? (
          <TableSkeleton rows={6} columns={6} />
        ) : isError ? (
          <QueryError error={error} onRetry={() => refetch()} />
        ) : data.data.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title={hasFilters ? 'No tasks match your filters' : 'No tasks assigned to you'}
            description={hasFilters ? 'Try different filters or clear them.' : 'When someone assigns you a task it will show up here.'}
          />
        ) : (
          <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
            <TaskTable tasks={data.data} variant="mine" />
            <Pagination meta={data.meta} onPageChange={(n) => update({ page: n })} disabled={isPlaceholderData} />
          </div>
        )}
      </Card>
    </>
  )
}
