import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table'
import type { Task } from '@/types/models'
import { TaskStatusCell } from './StatusSelect'
import { DueDate, PriorityBadge, TagList } from './TaskBadges'

interface TaskTableProps {
  tasks: Task[]
  /** "project": tasks of one project (shows assignee); "mine": my tasks across projects (shows project + owner). */
  variant: 'project' | 'mine'
  onDelete?: (task: Task) => void
}

/**
 * Task listing. Actions are driven by the per-task `can` flags returned by
 * the API (TaskPolicy), so users never see buttons they are not allowed to use.
 */
export function TaskTable({ tasks, variant, onDelete }: TaskTableProps) {
  const showActions = tasks.some((t) => t.can.update || t.can.delete)

  return (
    <Table>
      <THead>
        <tr>
          <TH>Task</TH>
          {variant === 'mine' && <TH>Project</TH>}
          <TH>Status</TH>
          <TH>Priority</TH>
          {variant === 'project' && <TH>Assignee</TH>}
          <TH>Tags</TH>
          <TH>Due date</TH>
          {showActions && <TH className="text-right">Actions</TH>}
        </tr>
      </THead>
      <TBody>
        {tasks.map((task) => (
          <TR key={task.id}>
            <TD className="max-w-[16rem]">
              <p className="truncate font-medium text-slate-900" title={task.title}>
                {task.title}
              </p>
              {task.description && (
                <p className="mt-0.5 truncate text-xs text-slate-500" title={task.description}>
                  {task.description}
                </p>
              )}
            </TD>
            {variant === 'mine' && (
              <TD className="whitespace-nowrap">
                <p className="font-medium text-slate-700">{task.project?.name}</p>
                <p className="text-xs text-slate-500">Owner: {task.project?.owner?.name ?? '—'}</p>
              </TD>
            )}
            <TD>
              <TaskStatusCell task={task} />
            </TD>
            <TD>
              <PriorityBadge priority={task.priority} />
            </TD>
            {variant === 'project' && (
              <TD>
                {task.assignee ? (
                  <span className="whitespace-nowrap">{task.assignee.name}</span>
                ) : (
                  <span className="text-slate-400 italic">Unassigned</span>
                )}
              </TD>
            )}
            <TD className="min-w-[9rem]">
              <TagList tags={task.tags} max={2} />
            </TD>
            <TD>
              <DueDate date={task.due_date} done={task.status === 'done'} />
            </TD>
            {showActions && (
              <TD className="text-right">
                <div className="flex justify-end gap-1">
                  {task.can.update && (
                    <Link
                      to={`/projects/${task.project_id}/tasks/${task.id}/edit`}
                      className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
                      aria-label={`Edit ${task.title}`}
                      title="Edit task"
                    >
                      <Pencil className="size-4" />
                    </Link>
                  )}
                  {task.can.delete && onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(task)}
                      className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete ${task.title}`}
                      title="Delete task"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              </TD>
            )}
          </TR>
        ))}
      </TBody>
    </Table>
  )
}
