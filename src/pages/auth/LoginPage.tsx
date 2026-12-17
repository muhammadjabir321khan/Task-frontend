import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { FormAlert } from '@/components/forms/FormAlert'
import { AuthLayout } from '@/components/layouts/AuthLayout'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { fieldAria } from '@/components/ui/fieldAria'
import { Input } from '@/components/ui/Input'
import { useLogin } from '@/features/auth/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'
import { applyServerErrors, getErrorMessage, isApiError } from '@/lib/errors'
import { loginSchema, type LoginFormValues } from '@/schemas/auth'

export function LoginPage() {
  usePageTitle('Log in')
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string>()

  const {
    register,
    handleSubmit,
    setError,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const submit = handleSubmit(async (values) => {
    setFormError(undefined)
    try {
      const response = await login.mutateAsync(values)
      toast.success(`Welcome back, ${response.data.name}!`)
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
      navigate(from && from !== '/login' ? from : '/dashboard', { replace: true })
    } catch (error) {
      // Keep the email, clear only the password.
      resetField('password')
      if (isApiError(error) && (error.isValidation || error.status === 429)) {
        applyServerErrors(error, setError, ['email', 'password'])
        if (error.status === 429) setFormError(error.errors.email?.[0] ?? error.message)
      } else {
        setFormError(getErrorMessage(error))
      }
    }
  })

  return (
    <AuthLayout
      title="Log in to your account"
      subtitle={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormAlert message={formError} />

        <FormField label="Email address" htmlFor="email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" autoFocus {...fieldAria('email', errors.email?.message)} {...register('email')} />
        </FormField>

        <FormField label="Password" htmlFor="password" error={errors.password?.message}>
          <Input type="password" autoComplete="current-password" {...fieldAria('password', errors.password?.message)} {...register('password')} />
        </FormField>

        <Button type="submit" className="w-full" loading={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthLayout>
  )
}
