import { http } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { DashboardData } from '@/types/models'

export const dashboardApi = {
  async get(): Promise<DashboardData> {
    const { data } = await http.get<ApiResponse<DashboardData>>('/dashboard')
    return data.data
  },
}
