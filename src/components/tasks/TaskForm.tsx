import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import type { TaskPayload } from '@/api/taskApi'
import { FormActions } from '@/components/forms/FormActions'
import { FormField } from '@/components/ui/FormField'
import { fieldAria } from '@/components/ui/fieldAria'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useTagOptions } from '@/features/tags/hooks'
import { useUsers } from '@/features/users/hooks'
import { applyServerErrors } from '@/lib/errors'
import { taskSchema, type TaskFormValues } from '@/schemas/task'
import { PRIORITY_LABELS, STATUS_LABELS, TASK_PRIORITIES, TASK_STATUSES, type Task } from '@/types/models'
import { TagPicker } from './TagPicker'

const FIELDS = ['title', 'description', 'assigned_to', 'status', 'priority', 'due_date', 'tags'] as const

interface TaskFormProps {
  task?: Task
  submitLabel: string
  cancelTo: string
  onSubmit: (payload: TaskPayload) => Promise<unknown>
}

export function TaskForm({ task, submitLabel, cancelTo, onSubmit }: TaskFormProps) {
  const users = useUsers()
  const tags = useTagOptions()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      assigned_to: task?.assigned_to ? String(task.assigned_to) : '',
      status: task?.status ?? 'todo',
      priority: task?.priority ?? 'medium',
      due_date: task?.due_date ?? '',
      tags: task?.tags?.map((t) => t.id) ?? [],
    },
  })

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim() || null,
        assigned_to: values.assigned_to ? Number(values.assigned_to) : null,
        status: values.status,
        priority: values.priority,
        due_date: values.due_date || null,
        tags: values.tags,
      })
    } catch (error) {
      applyServerErrors(error, setError, FIELDS)
    }
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormField label="Title" htmlFor="title" error={errors.title?.message} required>
        <Input {...fieldAria('title', errors.title?.message)} {...register('title')} placeholder="What needs to be done?" autoFocus maxLength={255} />
      </FormField>

      <FormField label="Description" htmlFor="description" error={errors.description?.message} hint="Optional.">
        <Textarea {...fieldAria('description', errors.description?.message)} {...register('description')} rows={4} placeholder="Details, acceptance criteria…" />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Status" htmlFor="status" error={errors.status?.message} required>
          <Select {...fieldAria('status', errors.status?.message)} {...register('status')}>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Priority" htmlFor="priority" error={errors.priority?.message} required>
          <Select {...fieldAria('priority', errors.priority?.message)} {...register('priority')}>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Assignee" htmlFor="assigned_to" error={errors.assigned_to?.message} hint="Any registered user can be assigned.">
          <Select {...fieldAria('assigned_to', errors.assigned_to?.message)} {...register('assigned_to')} disabled={users.isPending}>
            <option value="">{users.isPending ? 'Loading users…' : 'Unassigned'}</option>
            {users.data?.map((u) => (
              <option key={u.id} value={String(u.id)}>
                {u.name} ({u.email})
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Due date" htmlFor="due_date" error={errors.due_date?.message} hint="Optional.">
          <Input type="date" {...fieldAria('due_date', errors.due_date?.message)} {...register('due_date')} />
        </FormField>
      </div>

      <FormField label="Tags" htmlFor="tags" error={errors.tags?.message}>
        <Controller
          control={control}
          name="tags"
          render={({ field }) => (
            <TagPicker tags={tags.data} loading={tags.isPending} value={field.value} onChange={field.onChange} invalid={!!errors.tags} />
          )}
        />
      </FormField>

      <FormActions submitLabel={submitLabel} cancelTo={cancelTo} submitting={isSubmitting} />
    </form>
  )
}
