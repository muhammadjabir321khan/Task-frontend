/** Standard success envelope returned by the Laravel API. */
export interface ApiResponse<T> {
  success: true
  message: string | null
  data: T
}

export interface PaginationMeta {
  current_page: number
  per_page: number
  total: number
  last_page: number
  from: number | null
  to: number | null
}

export interface PaginatedResponse<T> {
  success: true
  message: string | null
  data: T[]
  meta: PaginationMeta
}

/** Laravel validation error body (HTTP 422). */
export interface ValidationErrorBody {
  message: string
  errors: Record<string, string[]>
}

export interface ListParams {
  page?: number
  search?: string
}
