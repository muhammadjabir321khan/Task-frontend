import { http } from '@/lib/axios'
import type { ApiResponse, ListParams, PaginatedResponse } from '@/types/api'
import type { Tag } from '@/types/models'

export interface TagPayload {
  name: string
}

export const tagApi = {
  async list(params: ListParams): Promise<PaginatedResponse<Tag>> {
    const { data } = await http.get<PaginatedResponse<Tag>>('/tags', { params })
    return data
  },

  /** Every tag (unpaginated) for pickers. */
  async options(): Promise<Tag[]> {
    const { data } = await http.get<ApiResponse<Tag[]>>('/tags/options')
    return data.data
  },

  async get(id: number): Promise<Tag> {
    const { data } = await http.get<ApiResponse<Tag>>(`/tags/${id}`)
    return data.data
  },

  async create(payload: TagPayload): Promise<ApiResponse<Tag>> {
    const { data } = await http.post<ApiResponse<Tag>>('/tags', payload)
    return data
  },

  async update(id: number, payload: TagPayload): Promise<ApiResponse<Tag>> {
    const { data } = await http.put<ApiResponse<Tag>>(`/tags/${id}`, payload)
    return data
  },

  async remove(id: number): Promise<ApiResponse<null>> {
    const { data } = await http.delete<ApiResponse<null>>(`/tags/${id}`)
    return data
  },
}
