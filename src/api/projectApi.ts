import { http } from '@/lib/axios'
import type { ApiResponse, ListParams, PaginatedResponse } from '@/types/api'
import type { Project } from '@/types/models'

export interface ProjectPayload {
  name: string
  description: string | null
  deadline: string | null
}

export const projectApi = {
  async list(params: ListParams): Promise<PaginatedResponse<Project>> {
    const { data } = await http.get<PaginatedResponse<Project>>('/projects', { params })
    return data
  },

  async get(id: number): Promise<Project> {
    const { data } = await http.get<ApiResponse<Project>>(`/projects/${id}`)
    return data.data
  },

  async create(payload: ProjectPayload): Promise<ApiResponse<Project>> {
    const { data } = await http.post<ApiResponse<Project>>('/projects', payload)
    return data
  },

  async update(id: number, payload: ProjectPayload): Promise<ApiResponse<Project>> {
    const { data } = await http.put<ApiResponse<Project>>(`/projects/${id}`, payload)
    return data
  },

  async remove(id: number): Promise<ApiResponse<null>> {
    const { data } = await http.delete<ApiResponse<null>>(`/projects/${id}`)
    return data
  },
}
