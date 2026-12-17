import { CircleDot, FolderKanban, ListChecks, Plus, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { QueryError } from '@/components/QueryError'
import { DueDate, PriorityBadge, TagList } from '@/components/tasks/TaskBadges'
import { TaskStatusCell } from '@/components/tasks/StatusSelect'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton, TableSkeleton } from '@/components/ui/Skeleton'
import { useAuth } from '@/features/auth/AuthContext'
import { useDashboard } from '@/features/dashboard/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'

export function DashboardPage() {
  usePageTitle('Dashboard')
  const { user } = useAuth()
  const { data, isPending, isError, error, refetch } = useDashboard()

  const firstName = user?.name.split(' ')[0] ?? ''

  return (
    <>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Here is what's happening with your projects and tasks."
        actions={
          <Link to="/projects/new" className={buttonVariants()}>
            <Plus /> New project
          </Link>
        }
      />

      {isError ? (
        <Card>
          <QueryError error={error} onRetry={() => refetch()} />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="My Projects" value={data?.stats.my_projects} icon={FolderKanban} to="/projects" tone="bg-brand-50 text-brand-600" loading={isPending} />
            <StatCard label="Tasks Assigned to Me" value={data?.stats.assigned_tasks} icon={ListChecks} to="/my-tasks" tone="bg-sky-50 text-sky-600" loading={isPending} />
            <StatCard label="My Open Tasks" value={data?.stats.open_tasks} icon={CircleDot} to="/my-tasks" tone="bg-amber-50 text-amber-600" loading={isPending} hint="To do + in progress" />
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Upcoming open tasks</CardTitle>
              <Link to="/my-tasks" className="text-sm font-medium text-brand-600 hover:text-brand-700">
                View all
              </Link>
            </CardHeader>
            {isPending ? (
              <TableSkeleton rows={4} />
            ) : data.upcoming_tasks.length === 0 ? (
              <EmptyState icon={ListChecks} title="You're all caught up" description="No open tasks are assigned to you right now." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.upcoming_tasks.map((task) => (
                  <li key={task.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{task.title}</p>
                      <p className="mt-0.5 truncate text-sm text-slate-500">
                        {task.project?.name}
                        {task.project?.owner && <> · owned by {task.project.owner.name}</>}
                      </p>
                      <div className="mt-2 sm:hidden">
                        <TagList tags={task.tags} />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                      <div className="hidden sm:block">
                        <TagList tags={task.tags} max={2} />
                      </div>
                      <PriorityBadge priority={task.priority} />
                      <DueDate date={task.due_date} done={task.status === 'done'} />
                      <TaskStatusCell task={task} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </>
  )
}

interface StatCardProps {
  label: string
  value?: number
  icon: LucideIcon
  to: string
  tone: string
  loading: boolean
  hint?: string
}

function StatCard({ label, value, icon: Icon, to, tone, loading, hint }: StatCardProps) {
  return (
    <Link to={to} className="group block h-full rounded-xl focus-visible:ring-2 focus-visible:ring-brand-500">
      <Card className="h-full transition-shadow group-hover:shadow-md">
        <CardBody className="flex h-full items-center gap-4 py-5">
          <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>
            <Icon className="size-6" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-500">{label}</p>
            {loading ? (
              <Skeleton className="mt-1.5 h-7 w-12" />
            ) : (
              <p className="text-3xl font-semibold tracking-tight text-slate-900" data-testid={`stat-${label}`}>
                {value ?? 0}
              </p>
            )}
            {hint && <p className="text-xs text-slate-400">{hint}</p>}
          </div>
        </CardBody>
      </Card>
    </Link>
  )
}
