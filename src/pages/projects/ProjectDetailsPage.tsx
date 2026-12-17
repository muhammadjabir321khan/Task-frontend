import { CalendarDays, CheckCircle2, Clock, ListTodo, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ProjectProgress } from '@/components/projects/ProjectProgress'
import { QueryError } from '@/components/QueryError'
import { PriorityFilter } from '@/components/tasks/TaskFilters'
import { TaskTable } from '@/components/tasks/TaskTable'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Button } from '@/components/ui/Button'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { Card, CardBody } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { Skeleton, TableSkeleton } from '@/components/ui/Skeleton'
import { useDeleteProject, useProject } from '@/features/projects/hooks'
import { useDeleteTask, useProjectTasks } from '@/features/tasks/hooks'
import { useListParams } from '@/hooks/useListParams'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/lib/utils'
import { STATUS_LABELS, TASK_STATUSES, type Task, type TaskPriority, type TaskStatus } from '@/types/models'
import { formatDate, isOverdue } from '@/utils/format'

const FILTER_KEYS = ['status', 'priority'] as const

export function ProjectDetailsPage() {
  const projectId = Number(useParams().projectId)
  const navigate = useNavigate()
  const project = useProject(projectId)
  usePageTitle(project.data?.name ?? 'Project')

  const { page, search, filters, update } = useListParams(FILTER_KEYS)
  const status = (TASK_STATUSES as readonly string[]).includes(filters.status) ? (filters.status as TaskStatus) : undefined
  const priority = (filters.priority || undefined) as TaskPriority | undefined

  const tasks = useProjectTasks(projectId, { page, status, priority, search: search || undefined }, project.isSuccess)
  const deleteProject = useDeleteProject()
  const deleteTask = useDeleteTask(projectId)

  const [confirmProjectDelete, setConfirmProjectDelete] = useState(false)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)

  if (project.isPending) return <DetailsSkeleton />
  if (project.isError) {
    return (
      <Card>
        <QueryError error={project.error} onRetry={() => project.refetch()} backTo="/projects" backLabel="Back to projects" />
      </Card>
    )
  }

  const p = project.data

  const handleDeleteProject = async () => {
    try {
      const response = await deleteProject.mutateAsync(p.id)
      toast.success(response.message ?? 'Project deleted successfully.')
      navigate('/projects', { replace: true })
    } catch {
      // Error toast handled globally.
    }
  }

  const handleDeleteTask = async () => {
    if (!taskToDelete) return
    try {
      const response = await deleteTask.mutateAsync(taskToDelete.id)
      toast.success(response.message ?? 'Task deleted successfully.')
      setTaskToDelete(null)
      if (tasks.data && tasks.data.data.length === 1 && page > 1) update({ page: page - 1 })
    } catch {
      // Error toast handled globally.
    }
  }

  const statusTabs: { value: TaskStatus | ''; label: string }[] = [{ value: '', label: 'All' }, ...TASK_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))]
  const hasFilters = !!(status || priority || search)

  return (
    <>
      <PageHeader
        breadcrumb={<Breadcrumb items={[{ label: 'Projects', to: '/projects' }, { label: p.name }]} />}
        title={p.name}
        actions={
          <>
            <Link to={`/projects/${p.id}/edit`} className={buttonVariants({ variant: 'outline' })}>
              <Pencil /> Edit
            </Link>
            <Button variant="outline" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setConfirmProjectDelete(true)}>
              <Trash2 /> Delete
            </Button>
            <Link to={`/projects/${p.id}/tasks/new`} className={buttonVariants()}>
              <Plus /> Add task
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardBody className="p-5">
            <h2 className="text-sm font-semibold text-slate-900">Description</h2>
            <p className="mt-2 text-sm whitespace-pre-line text-slate-600">{p.description || <span className="text-slate-400 italic">No description provided.</span>}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-4 p-5">
            <InfoRow icon={CalendarDays} label="Deadline">
              <span className={cn(isOverdue(p.deadline) && 'font-medium text-red-600')}>{formatDate(p.deadline, 'No deadline')}</span>
            </InfoRow>
            <InfoRow icon={Clock} label="Created">
              {formatDate(p.created_at)}
            </InfoRow>
            <InfoRow icon={CheckCircle2} label="Progress">
              <ProjectProgress completed={p.completed_tasks_count} total={p.tasks_count} />
            </InfoRow>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1" role="tablist" aria-label="Filter tasks by status">
            {statusTabs.map((tab) => (
              <button
                key={tab.value || 'all'}
                type="button"
                role="tab"
                aria-selected={(status ?? '') === tab.value}
                onClick={() => update({ status: tab.value })}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
                  (status ?? '') === tab.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <PriorityFilter value={priority ?? ''} onChange={(value) => update({ priority: value })} />
            <SearchInput value={search} onChange={(value) => update({ search: value })} placeholder="Search tasks…" label="Search tasks" />
          </div>
        </div>

        {tasks.isPending ? (
          <TableSkeleton rows={5} columns={6} />
        ) : tasks.isError ? (
          <QueryError error={tasks.error} onRetry={() => tasks.refetch()} />
        ) : tasks.data.data.length === 0 ? (
          hasFilters ? (
            <EmptyState icon={ListTodo} title="No tasks match your filters" description="Try a different status, priority or search term." />
          ) : (
            <EmptyState
              icon={ListTodo}
              title="No tasks yet"
              description="Break this project down into tasks and assign them to your team."
              action={
                <Link to={`/projects/${p.id}/tasks/new`} className={buttonVariants()}>
                  <Plus /> Add task
                </Link>
              }
            />
          )
        ) : (
          <div className={cn('transition-opacity', tasks.isPlaceholderData && 'opacity-60')}>
            <TaskTable tasks={tasks.data.data} variant="project" onDelete={setTaskToDelete} />
            <Pagination meta={tasks.data.meta} onPageChange={(n) => update({ page: n })} disabled={tasks.isPlaceholderData} />
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmProjectDelete}
        title="Delete project?"
        description={
          <>
            <strong className="font-semibold text-slate-900">{p.name}</strong> and all of its {p.tasks_count ?? 0} task(s) will be permanently deleted. This
            cannot be undone.
          </>
        }
        confirmLabel="Delete project"
        loading={deleteProject.isPending}
        onConfirm={handleDeleteProject}
        onCancel={() => setConfirmProjectDelete(false)}
      />

      <ConfirmDialog
        open={!!taskToDelete}
        title="Delete task?"
        description={
          <>
            <strong className="font-semibold text-slate-900">{taskToDelete?.title}</strong> will be removed from this project.
          </>
        }
        confirmLabel="Delete task"
        loading={deleteTask.isPending}
        onConfirm={handleDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />
    </>
  )
}

function InfoRow({ icon: Icon, label, children }: { icon: typeof Clock; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
        <div className="mt-0.5 text-sm text-slate-700">{children}</div>
      </div>
    </div>
  )
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading project">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-8 w-72" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-32 lg:col-span-2" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-64" />
    </div>
  )
}
