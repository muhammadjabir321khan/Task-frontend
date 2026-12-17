import { ensureCsrfCookie, http } from '@/lib/axios'
import { isApiError } from '@/lib/errors'
import type { ApiResponse } from '@/types/api'
import type { User } from '@/types/models'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  password_confirmation: string
  phone: string | null
}

export const authApi = {
  /** Returns the current user, or null when the visitor is a guest. */
  async me(): Promise<User | null> {
    try {
      const { data } = await http.get<ApiResponse<User>>('/user', { silent: true })
      return data.data
    } catch (error) {
      if (isApiError(error) && error.isUnauthenticated) return null
      throw error
    }
  },

  async login(payload: LoginPayload): Promise<ApiResponse<User>> {
    await ensureCsrfCookie(true)
    const { data } = await http.post<ApiResponse<User>>('/login', payload)
    return data
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<User>> {
    await ensureCsrfCookie(true)
    const { data } = await http.post<ApiResponse<User>>('/register', payload)
    return data
  },

  async logout(): Promise<ApiResponse<null>> {
    const { data } = await http.post<ApiResponse<null>>('/logout')
    return data
  },
}
