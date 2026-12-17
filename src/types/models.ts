export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

/** The authenticated user's own profile. */
export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  created_at: string
}

/** Public summary of another user (assignee, owner, picker option). */
export interface UserSummary {
  id: number
  name: string
  email: string
}

export interface Project {
  id: number
  name: string
  description: string | null
  deadline: string | null
  tasks_count?: number
  completed_tasks_count?: number
  owner?: UserSummary
  created_at: string
  updated_at: string
}

export interface Tag {
  id: number
  name: string
  tasks_count?: number
  created_at: string
}

export interface TaskPermissions {
  update: boolean
  delete: boolean
  update_status: boolean
}

export interface Task {
  id: number
  project_id: number
  project?: {
    id: number
    name: string
    owner: UserSummary | null
  }
  title: string
  description: string | null
  status: TaskStatus
  status_label: string
  priority: TaskPriority
  priority_label: string
  due_date: string | null
  assigned_to: number | null
  assignee?: UserSummary | null
  tags?: Tag[]
  can: TaskPermissions
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  my_projects: number
  assigned_tasks: number
  open_tasks: number
}

export interface DashboardData {
  stats: DashboardStats
  upcoming_tasks: Task[]
}
