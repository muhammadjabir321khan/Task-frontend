import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'

/**
 * Normalized API error. Every request made through the shared Axios instance
 * rejects with an ApiError, so components never deal with raw Axios errors.
 */
export class ApiError extends Error {
  /** HTTP status code, or 0 for network failures. */
  readonly status: number
  /** Laravel validation errors (422), keyed by field. */
  readonly errors: Record<string, string[]>

  constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }

  get isValidation(): boolean {
    return this.status === 422
  }

  get isUnauthenticated(): boolean {
    return this.status === 401
  }

  get isForbidden(): boolean {
    return this.status === 403
  }

  get isNotFound(): boolean {
    return this.status === 404
  }

  get isServerError(): boolean {
    return this.status >= 500 || this.status === 0
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (isApiError(error) || error instanceof Error) {
    return error.message || fallback
  }
  return fallback
}

/**
 * Copy Laravel 422 errors onto React Hook Form fields so they render under
 * each input. Nested keys such as "tags.0" are mapped to their root field.
 * Returns true when at least one error was applied.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly string[],
): boolean {
  if (!isApiError(error) || !error.isValidation) return false

  let applied = false
  for (const [key, messages] of Object.entries(error.errors)) {
    const root = key.split('.')[0]
    const field = fields.includes(key) ? key : fields.includes(root) ? root : null
    if (!field || !messages.length) continue

    setError(field as Path<T>, { type: 'server', message: messages[0] }, { shouldFocus: !applied })
    applied = true
  }
  return applied
}
