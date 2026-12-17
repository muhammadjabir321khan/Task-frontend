import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { FormAlert } from '@/components/forms/FormAlert'
import { AuthLayout } from '@/components/layouts/AuthLayout'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { fieldAria } from '@/components/ui/fieldAria'
import { Input } from '@/components/ui/Input'
import { useRegister } from '@/features/auth/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'
import { applyServerErrors, getErrorMessage } from '@/lib/errors'
import { registerSchema, type RegisterFormValues } from '@/schemas/auth'

const FIELDS = ['name', 'email', 'phone', 'password', 'password_confirmation'] as const

export function RegisterPage() {
  usePageTitle('Create account')
  const registerUser = useRegister()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string>()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', password_confirmation: '' },
  })

  const submit = handleSubmit(async (values) => {
    setFormError(undefined)
    try {
      const response = await registerUser.mutateAsync({ ...values, phone: values.phone || null })
      toast.success(response.message ?? 'Account created successfully.')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      if (!applyServerErrors(error, setError, FIELDS)) setFormError(getErrorMessage(error))
    }
  })

  return (
    <AuthLayout
      title="Create your account"
      subtitle={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormAlert message={formError} />

        <FormField label="Full name" htmlFor="name" error={errors.name?.message} required>
          <Input autoComplete="name" autoFocus maxLength={100} {...fieldAria('name', errors.name?.message)} {...register('name')} />
        </FormField>

        <FormField label="Email address" htmlFor="email" error={errors.email?.message} required>
          <Input type="email" autoComplete="email" {...fieldAria('email', errors.email?.message)} {...register('email')} />
        </FormField>

        <FormField label="Phone number" htmlFor="phone" error={errors.phone?.message} hint="Optional. UAE mobile format: 05XXXXXXXX">
          <Input
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="05XXXXXXXX"
            maxLength={10}
            {...fieldAria('phone', errors.phone?.message)}
            {...register('phone')}
          />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters." required>
            <Input type="password" autoComplete="new-password" {...fieldAria('password', errors.password?.message)} {...register('password')} />
          </FormField>

          <FormField label="Confirm password" htmlFor="password_confirmation" error={errors.password_confirmation?.message} required>
            <Input
              type="password"
              autoComplete="new-password"
              {...fieldAria('password_confirmation', errors.password_confirmation?.message)}
              {...register('password_confirmation')}
            />
          </FormField>
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  )
}
