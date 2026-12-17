import { http } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { UserSummary } from '@/types/models'

export const userApi = {
  /** Registered users, for the task assignee picker. */
  async list(): Promise<UserSummary[]> {
    const { data } = await http.get<ApiResponse<UserSummary[]>>('/users')
    return data.data
  },
}
