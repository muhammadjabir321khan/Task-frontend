import { z } from 'zod'

export const tagSchema = z.object({
  name: z.string().trim().min(1, 'Tag name is required.').max(50, 'Tag name may not be greater than 50 characters.'),
})
export type TagFormValues = z.infer<typeof tagSchema>
