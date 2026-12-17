import { z } from 'zod'
import { TASK_PRIORITIES, TASK_STATUSES } from '@/types/models'

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(255, 'Title may not be greater than 255 characters.'),
  description: z.string().max(5000, 'Description may not be greater than 5000 characters.'),
  /** Select value: "" (unassigned) or a user id. */
  assigned_to: z.string(),
  status: z.enum(TASK_STATUSES, 'Please select a valid status.'),
  priority: z.enum(TASK_PRIORITIES, 'Please select a valid priority.'),
  due_date: z.string().refine((v) => v === '' || !Number.isNaN(Date.parse(v)), 'Please enter a valid date.'),
  tags: z.array(z.number().int()),
})
export type TaskFormValues = z.infer<typeof taskSchema>
