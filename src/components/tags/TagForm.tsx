import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { TagPayload } from '@/api/tagApi'
import { FormActions } from '@/components/forms/FormActions'
import { FormField } from '@/components/ui/FormField'
import { fieldAria } from '@/components/ui/fieldAria'
import { Input } from '@/components/ui/Input'
import { applyServerErrors } from '@/lib/errors'
import { tagSchema, type TagFormValues } from '@/schemas/tag'
import type { Tag } from '@/types/models'

interface TagFormProps {
  tag?: Tag
  submitLabel: string
  onSubmit: (payload: TagPayload) => Promise<unknown>
}

export function TagForm({ tag, submitLabel, onSubmit }: TagFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TagFormValues>({
    resolver: zodResolver(tagSchema),
    defaultValues: { name: tag?.name ?? '' },
  })

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({ name: values.name.trim() })
    } catch (error) {
      applyServerErrors(error, setError, ['name'])
    }
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormField label="Tag name" htmlFor="name" error={errors.name?.message} hint="Must be unique. Up to 50 characters." required>
        <Input {...fieldAria('name', errors.name?.message)} {...register('name')} placeholder="e.g. Frontend" autoFocus maxLength={50} />
      </FormField>
      <FormActions submitLabel={submitLabel} cancelTo="/tags" submitting={isSubmitting} />
    </form>
  )
}
