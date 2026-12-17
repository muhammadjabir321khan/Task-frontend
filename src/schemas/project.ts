import { z } from 'zod'
import { todayIso } from '@/utils/format'

/**
 * @param currentDeadline When editing, an unchanged (possibly past) deadline is accepted,
 * mirroring the API rule; a new deadline must be today or later.
 */
export function projectSchema(currentDeadline: string | null = null) {
  return z.object({
    name: z.string().trim().min(1, 'Project name is required.').max(150, 'Project name may not be greater than 150 characters.'),
    description: z.string().max(5000, 'Description may not be greater than 5000 characters.'),
    deadline: z
      .string()
      .refine((v) => v === '' || v === currentDeadline || v >= todayIso(), 'The deadline must be today or a future date.'),
  })
}
export type ProjectFormValues = z.infer<ReturnType<typeof projectSchema>>
