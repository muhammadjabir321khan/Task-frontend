import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { useAuth } from '@/features/auth/AuthContext'

interface ErrorPageProps {
  code: string
  title: string
  message: string
  icon: LucideIcon
}

export function ErrorPage({ code, title, message, icon: Icon }: ErrorPageProps) {
  const { isAuthenticated } = useAuth()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="size-8" aria-hidden />
      </span>
      <p className="mt-6 text-sm font-semibold tracking-widest text-brand-600">{code}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-3 max-w-md text-slate-500">{message}</p>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={() => window.history.back()} className={buttonVariants({ variant: 'outline' })}>
          Go back
        </button>
        <Link to={isAuthenticated ? '/dashboard' : '/login'} className={buttonVariants()}>
          {isAuthenticated ? 'Go to dashboard' : 'Go to login'}
        </Link>
      </div>
    </main>
  )
}
