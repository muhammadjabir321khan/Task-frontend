import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { toast } from 'sonner'
import { ApiError } from './errors'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Internal: set once a request has been retried after a CSRF refresh. */
    _csrfRetried?: boolean
    /** Do not show the global toast for 5xx / network errors. */
    silent?: boolean
  }
}

/**
 * Origin/path prefix for the Laravel API.
 * Defaults to the deployed API when no environment override is configured.
 */
export const API_ORIGIN = (import.meta.env.VITE_API_URL ?? 'https://task.eleasing.pro').replace(/\/+$/, '')

axios.defaults.baseURL = `${API_ORIGIN}/api/v1`
axios.defaults.withCredentials = true

/**
 * The single Axios instance used by every API module.
 * Sanctum SPA authentication relies on the session cookie (withCredentials)
 * and the XSRF-TOKEN cookie echoed back as the X-XSRF-TOKEN header.
 * Direct cross-origin Sanctum requires compatible CORS, cookie-domain, and
 * third-party-cookie configuration.
 */
export const http = axios.create({
  baseURL: `${API_ORIGIN}/api/v1`,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

const SAFE_METHODS = ['get', 'head', 'options']

function hasXsrfCookie(): boolean {
  return document.cookie.split(';').some((c) => c.trim().startsWith('XSRF-TOKEN='))
}

let csrfRequest: Promise<void> | null = null

/** Initialize (or refresh) the Sanctum CSRF cookie. Concurrent calls share one request. */
export function ensureCsrfCookie(force = false): Promise<void> {
  if (!force && hasXsrfCookie()) return Promise.resolve()

  csrfRequest ??= axios
    .get(`${API_ORIGIN}/sanctum/csrf-cookie`, { withCredentials: true })
    .then(() => undefined)
    .finally(() => {
      csrfRequest = null
    })

  return csrfRequest
}

let unauthorizedHandler: (() => void) | null = null

/** Registered by the AuthProvider: clears the user when the session expires. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler
}

http.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (!SAFE_METHODS.includes((config.method ?? 'get').toLowerCase())) {
    await ensureCsrfCookie()
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string; errors?: Record<string, string[]> }>) => {
    const config = error.config
    const status = error.response?.status ?? 0
    const body = error.response?.data

    // CSRF token expired/mismatched: refresh it once and replay the request.
    if (status === 419 && config && !config._csrfRetried) {
      config._csrfRetried = true
      await ensureCsrfCookie(true)
      return http.request(config)
    }

    if (status === 401) {
      unauthorizedHandler?.()
    }

    if ((status === 0 || status >= 500) && !config?.silent) {
      toast.error(
        status === 0
          ? 'Cannot reach the server. Check your connection and try again.'
          : 'A server error occurred. Please try again later.',
        { id: 'server-error' },
      )
    }

    return Promise.reject(toApiError(status, body))
  },
)

function toApiError(status: number, body?: { message?: string; errors?: Record<string, string[]> }): ApiError {
  const defaults: Record<number, string> = {
    0: 'Network error. Please check your connection.',
    401: 'Your session has expired. Please log in again.',
    403: 'You are not authorized to perform this action.',
    404: 'The requested resource was not found.',
    419: 'Your session has expired. Please refresh the page.',
    422: 'Please correct the highlighted fields.',
    429: 'Too many requests. Please wait a moment and try again.',
  }

  const message =
    status >= 500 ? 'A server error occurred. Please try again later.' : body?.message || defaults[status] || 'Request failed.'

  return new ApiError(message, status, body?.errors ?? {})
}
