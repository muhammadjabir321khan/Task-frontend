import { http } from '@/lib/axios'
import type { ApiResponse, ListParams, PaginatedResponse } from '@/types/api'
import type { Task, TaskPriority, TaskStatus } from '@/types/models'

export interface TaskFilters extends ListParams {
  status?: TaskStatus
  priority?: TaskPriority
}

export interface TaskPayload {
  title: string
  description: string | null
  assigned_to: number | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  tags: number[]
}

export const taskApi = {
  async listForProject(projectId: number, params: TaskFilters): Promise<PaginatedResponse<Task>> {
    const { data } = await http.get<PaginatedResponse<Task>>(`/projects/${projectId}/tasks`, { params })
    return data
  },

  async get(projectId: number, taskId: number): Promise<Task> {
    const { data } = await http.get<ApiResponse<Task>>(`/projects/${projectId}/tasks/${taskId}`)
    return data.data
  },

  async create(projectId: number, payload: TaskPayload): Promise<ApiResponse<Task>> {
    const { data } = await http.post<ApiResponse<Task>>(`/projects/${projectId}/tasks`, payload)
    return data
  },

  async update(projectId: number, taskId: number, payload: TaskPayload): Promise<ApiResponse<Task>> {
    const { data } = await http.put<ApiResponse<Task>>(`/projects/${projectId}/tasks/${taskId}`, payload)
    return data
  },

  async remove(projectId: number, taskId: number): Promise<ApiResponse<null>> {
    const { data } = await http.delete<ApiResponse<null>>(`/projects/${projectId}/tasks/${taskId}`)
    return data
  },

  /** Status-only update; the only change an assignee is allowed to make. */
  async updateStatus(taskId: number, status: TaskStatus): Promise<ApiResponse<Task>> {
    const { data } = await http.patch<ApiResponse<Task>>(`/tasks/${taskId}/status`, { status })
    return data
  },

  async myTasks(params: TaskFilters): Promise<PaginatedResponse<Task>> {
    const { data } = await http.get<PaginatedResponse<Task>>('/my-tasks', { params })
    return data
  },
}
