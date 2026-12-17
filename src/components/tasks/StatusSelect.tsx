import { Loader2 } from 'lucide-react'
import { StatusBadge } from './TaskBadges'
import { useUpdateTaskStatus } from '@/features/tasks/hooks'
import { cn } from '@/lib/utils'
import { STATUS_LABELS, TASK_STATUSES, type Task, type TaskStatus } from '@/types/models'
import { toast } from 'sonner'

const tone: Record<TaskStatus, string> = {
  todo: 'border-slate-200 bg-slate-50 text-slate-700',
  in_progress: 'border-blue-200 bg-blue-50 text-blue-700',
  done: 'border-emerald-200 bg-emerald-50 text-emerald-700',
}

/**
 * Inline status changer using PATCH /tasks/{id}/status.
 * Rendered only when the API says the user may update the status
 * (project owner or assignee); the server enforces it again.
 */
export function StatusSelect({ task }: { task: Task }) {
  const mutation = useUpdateTaskStatus()

  const onChange = (status: TaskStatus) => {
    mutation.mutate(
      { taskId: task.id, status },
      { onSuccess: (response) => toast.success(response.message ?? 'Status updated.') },
    )
  }

  return (
    <div className="relative inline-flex items-center">
      <select
        aria-label={`Change status of ${task.title}`}
        value={mutation.isPending ? mutation.variables.status : task.status}
        disabled={mutation.isPending}
        onChange={(e) => onChange(e.target.value as TaskStatus)}
        className={cn(
          'h-7 cursor-pointer appearance-none rounded-full border py-0 pr-7 pl-2.5 text-xs font-medium focus:ring-2 focus:ring-brand-500/30 focus:outline-none disabled:cursor-wait',
          tone[mutation.isPending ? mutation.variables.status : task.status],
        )}
      >
        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>
      {mutation.isPending ? (
        <Loader2 className="pointer-events-none absolute right-2 size-3 animate-spin" aria-hidden />
      ) : (
        <svg className="pointer-events-none absolute right-2 size-3 opacity-60" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" />
        </svg>
      )}
    </div>
  )
}

/** Status badge or inline select depending on permissions. */
export function TaskStatusCell({ task }: { task: Task }) {
  return task.can.update_status ? <StatusSelect task={task} /> : <StatusBadge status={task.status} />
}
