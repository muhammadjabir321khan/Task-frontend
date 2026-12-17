import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { PRIORITY_LABELS, STATUS_LABELS, type Tag, type TaskPriority, type TaskStatus } from '@/types/models'
import { formatDate, isOverdue } from '@/utils/format'
import { cn } from '@/lib/utils'
import { ArrowDown, ArrowRight, ArrowUp, CalendarDays } from 'lucide-react'

const statusTone: Record<TaskStatus, BadgeTone> = {
  todo: 'slate',
  in_progress: 'blue',
  done: 'green',
}

const priorityTone: Record<TaskPriority, BadgeTone> = {
  low: 'slate',
  medium: 'amber',
  high: 'red',
}

const priorityIcon = { low: ArrowDown, medium: ArrowRight, high: ArrowUp } as const

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge tone={statusTone[status]} dot>
      {STATUS_LABELS[status]}
    </Badge>
  )
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const Icon = priorityIcon[priority]
  return (
    <Badge tone={priorityTone[priority]}>
      <Icon className="size-3" aria-hidden />
      {PRIORITY_LABELS[priority]}
    </Badge>
  )
}

export function TagList({ tags, max = 3 }: { tags?: Tag[]; max?: number }) {
  if (!tags?.length) return <span className="text-xs text-slate-400">—</span>

  const visible = tags.slice(0, max)
  const hidden = tags.length - visible.length

  return (
    <div className="flex flex-wrap gap-1">
      {visible.map((tag) => (
        <Badge key={tag.id} tone="violet">
          #{tag.name}
        </Badge>
      ))}
      {hidden > 0 && (
        <Badge tone="slate" title={tags.slice(max).map((t) => t.name).join(', ')}>
          +{hidden}
        </Badge>
      )}
    </div>
  )
}

export function DueDate({ date, done }: { date: string | null; done?: boolean }) {
  if (!date) return <span className="text-slate-400">—</span>
  const overdue = isOverdue(date, done)

  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap', overdue ? 'font-medium text-red-600' : 'text-slate-600')}>
      <CalendarDays className="size-3.5" aria-hidden />
      {formatDate(date)}
      {overdue && <span className="sr-only">(overdue)</span>}
    </span>
  )
}
