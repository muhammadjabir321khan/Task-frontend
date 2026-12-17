import type { TaskFilters } from '@/api/taskApi'
import type { ListParams } from '@/types/api'

/**
 * Hierarchical query keys: invalidating a prefix (e.g. ['projects'])
 * refreshes every list, detail and nested task list underneath it.
 */
export const queryKeys = {
  authUser: ['auth', 'user'] as const,
  dashboard: ['dashboard'] as const,
  projects: {
    all: ['projects'] as const,
    list: (params: ListParams) => ['projects', 'list', params] as const,
    detail: (id: number) => ['projects', 'detail', id] as const,
    tasks: (id: number, filters: TaskFilters) => ['projects', 'detail', id, 'tasks', filters] as const,
  },
  tasks: {
    all: ['tasks'] as const,
    detail: (projectId: number, taskId: number) => ['tasks', projectId, taskId] as const,
  },
  myTasks: {
    all: ['my-tasks'] as const,
    list: (filters: TaskFilters) => ['my-tasks', filters] as const,
  },
  tags: {
    all: ['tags'] as const,
    list: (params: ListParams) => ['tags', 'list', params] as const,
    options: ['tags', 'options'] as const,
    detail: (id: number) => ['tags', 'detail', id] as const,
  },
  users: ['users'] as const,
}
