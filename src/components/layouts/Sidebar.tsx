import { CheckSquare, ChevronLeft, FolderKanban, LayoutDashboard, ListTodo, Loader2, LogOut, Tags, type LucideIcon } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/AuthContext'
import { cn } from '@/lib/utils'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const navigation: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/my-tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/tags', label: 'Tags', icon: Tags },
]

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

interface SidebarProps {
  /** Icon-only rail (desktop). */
  collapsed?: boolean
  /** Shows the collapse toggle when provided (desktop only). */
  onToggleCollapsed?: () => void
  /** Called after a navigation link is used (closes the mobile drawer). */
  onNavigate?: () => void
}

/** Tooltip shown next to an item while the sidebar is collapsed. */
function RailTooltip({ label, show }: { label: string; show: boolean }) {
  if (!show) return null
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {label}
    </span>
  )
}

export function Sidebar({ collapsed = false, onToggleCollapsed, onNavigate }: SidebarProps) {
  const { user, logout, isLoggingOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    // Always land on a clean login page (no "return to previous page").
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Brand + collapse toggle */}
      <div className={cn('relative flex h-16 shrink-0 items-center border-b border-slate-100', collapsed ? 'justify-center px-0' : 'px-5')}>
        <NavLink to="/dashboard" onClick={onNavigate} className="flex items-center gap-2.5 rounded-lg font-semibold text-slate-900" aria-label="Task Manager home">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm shadow-brand-600/30">
            <CheckSquare className="size-5" />
          </span>
          <span className={cn('whitespace-nowrap transition-opacity duration-150', collapsed && 'sr-only')}>Task Manager</span>
        </NavLink>

        {onToggleCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="absolute top-1/2 -right-3 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-brand-300 hover:text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            title={`${collapsed ? 'Expand' : 'Collapse'} sidebar (Ctrl+B)`}
          >
            <ChevronLeft className={cn('size-3.5 transition-transform duration-200', collapsed && 'rotate-180')} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className={cn('flex-1 py-5', collapsed ? 'px-3' : 'px-3')} aria-label="Main">
        <p className={cn('mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase', collapsed && 'sr-only')}>Menu</p>
        <ul className="space-y-1">
          {navigation.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                aria-label={collapsed ? label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center rounded-lg text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-500',
                    collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5',
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && <span className="absolute top-1.5 bottom-1.5 -left-3 w-1 rounded-r-full bg-brand-600" aria-hidden />}
                    <Icon className={cn('size-5 shrink-0', isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600')} aria-hidden />
                    {!collapsed && <span className="truncate">{label}</span>}
                    <RailTooltip label={label} show={collapsed} />
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User + logout */}
      <div className="shrink-0 border-t border-slate-100 p-3">
        <div className={cn('flex items-center rounded-xl', collapsed ? 'flex-col gap-2 py-1' : 'gap-3 bg-slate-50 px-2.5 py-2.5')}>
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 ring-2 ring-white"
            title={collapsed ? `${user?.name} (${user?.email})` : undefined}
            aria-hidden
          >
            {user ? initials(user.name) : '?'}
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="group relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-60"
            aria-label="Log out"
            title={collapsed ? undefined : 'Log out'}
          >
            {isLoggingOut ? <Loader2 className="size-4.5 animate-spin" /> : <LogOut className="size-4.5" />}
            <RailTooltip label="Log out" show={collapsed} />
          </button>
        </div>
      </div>
    </div>
  )
}
