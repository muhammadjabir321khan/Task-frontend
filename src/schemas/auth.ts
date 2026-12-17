import { z } from 'zod'

const email = z.string().trim().min(1, 'Email is required.').pipe(z.email('Please enter a valid email address.'))

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required.'),
})
export type LoginFormValues = z.infer<typeof loginSchema>

export const UAE_MOBILE = /^05\d{8}$/

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required.').max(100, 'Name may not be greater than 100 characters.'),
    email: email.pipe(z.string().max(255, 'Email may not be greater than 255 characters.')),
    phone: z
      .string()
      .trim()
      .refine((v) => v === '' || UAE_MOBILE.test(v), 'Phone must be a UAE mobile number in the format 05XXXXXXXX.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    password_confirmation: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Passwords do not match.',
  })
export type RegisterFormValues = z.infer<typeof registerSchema>
