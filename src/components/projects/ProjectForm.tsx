import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import type { ProjectPayload } from '@/api/projectApi'
import { FormActions } from '@/components/forms/FormActions'
import { FormField } from '@/components/ui/FormField'
import { fieldAria } from '@/components/ui/fieldAria'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { applyServerErrors } from '@/lib/errors'
import { projectSchema, type ProjectFormValues } from '@/schemas/project'
import type { Project } from '@/types/models'
import { todayIso } from '@/utils/format'

const FIELDS = ['name', 'description', 'deadline'] as const

interface ProjectFormProps {
  project?: Project
  submitLabel: string
  cancelTo: string
  onSubmit: (payload: ProjectPayload) => Promise<unknown>
}

export function ProjectForm({ project, submitLabel, cancelTo, onSubmit }: ProjectFormProps) {
  const schema = useMemo(() => projectSchema(project?.deadline ?? null), [project?.deadline])

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: project?.name ?? '',
      description: project?.description ?? '',
      deadline: project?.deadline ?? '',
    },
  })

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({
        name: values.name.trim(),
        description: values.description.trim() || null,
        deadline: values.deadline || null,
      })
    } catch (error) {
      // 422 → messages under fields; values stay in the form (old input preserved).
      applyServerErrors(error, setError, FIELDS)
    }
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormField label="Project name" htmlFor="name" error={errors.name?.message} required>
        <Input {...fieldAria('name', errors.name?.message)} {...register('name')} placeholder="e.g. Website redesign" autoFocus maxLength={150} />
      </FormField>

      <FormField label="Description" htmlFor="description" error={errors.description?.message} hint="Optional. What is this project about?">
        <Textarea {...fieldAria('description', errors.description?.message)} {...register('description')} rows={5} placeholder="Goals, scope, links…" />
      </FormField>

      <FormField label="Deadline" htmlFor="deadline" error={errors.deadline?.message} hint="Optional. Must be today or later." className="sm:max-w-xs">
        <Input type="date" {...fieldAria('deadline', errors.deadline?.message)} {...register('deadline')} min={todayIso()} />
      </FormField>

      <FormActions submitLabel={submitLabel} cancelTo={cancelTo} submitting={isSubmitting} />
    </form>
  )
}
