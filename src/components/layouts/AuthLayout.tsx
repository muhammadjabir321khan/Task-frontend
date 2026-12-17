import { CheckCircle2, CheckSquare } from 'lucide-react'
import type { ReactNode } from 'react'

interface AuthLayoutProps {
  title: string
  subtitle: ReactNode
  children: ReactNode
}

const YEAR = new Date().getFullYear()

const highlights = ['Plan projects with deadlines', 'Assign tasks across your team', 'Track progress at a glance']

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-500 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-indigo-300/20 blur-3xl" aria-hidden />
        <div className="relative flex items-center gap-2.5 text-lg font-semibold">
          <span className="flex size-9 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25">
            <CheckSquare className="size-5" />
          </span>
          Task Manager
        </div>
        <div className="relative">
          <h2 className="text-3xl leading-tight font-semibold">Ship projects on time,<br />together.</h2>
          <ul className="mt-8 space-y-3 text-brand-100">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-3">
                <CheckCircle2 className="size-5 text-white" aria-hidden /> {h}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-200">© {YEAR} Task Manager</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 text-lg font-semibold text-slate-900 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-600 text-white">
              <CheckSquare className="size-5" />
            </span>
            Task Manager
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
