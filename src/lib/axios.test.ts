import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './errors'
import { http, setUnauthorizedHandler } from './axios'

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))

function respond(status: number, data: unknown): AxiosAdapter {
  return async (config: InternalAxiosRequestConfig) => {
    const response = { data, status, statusText: String(status), headers: {}, config }
    if (status >= 400) {
      const error = Object.assign(new Error(`Request failed with status ${status}`), {
        isAxiosError: true,
        config,
        response,
      })
      throw error
    }
    return response
  }
}

describe('http client', () => {
  const originalAdapter = http.defaults.adapter

  beforeEach(() => {
    document.cookie = 'XSRF-TOKEN=test-token'
  })

  afterEach(() => {
    http.defaults.adapter = originalAdapter
    setUnauthorizedHandler(null)
  })

  it('is configured for Sanctum cookie authentication', () => {
    expect(http.defaults.withCredentials).toBe(true)
    expect(http.defaults.withXSRFToken).toBe(true)
    expect(http.defaults.baseURL).toMatch(/\/api\/v1$/)
  })

  it('normalizes 422 responses into ApiError with field errors', async () => {
    http.defaults.adapter = respond(422, { message: 'The name field is required.', errors: { name: ['The name field is required.'] } })

    const error = await http.post('/projects', {}).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(422)
    expect((error as ApiError).errors.name).toEqual(['The name field is required.'])
  })

  it('calls the unauthorized handler on 401', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    http.defaults.adapter = respond(401, { message: 'Unauthenticated.' })

    await expect(http.get('/projects')).rejects.toMatchObject({ status: 401 })
    expect(handler).toHaveBeenCalledOnce()
  })

  it('keeps the API message for 403 and hides server details for 500', async () => {
    http.defaults.adapter = respond(403, { success: false, message: 'This action is unauthorized.' })
    await expect(http.get('/projects/9')).rejects.toMatchObject({ status: 403, message: 'This action is unauthorized.' })

    http.defaults.adapter = respond(500, { message: 'SQLSTATE[42S02] secret details' })
    await expect(http.get('/projects')).rejects.toMatchObject({ status: 500, message: 'A server error occurred. Please try again later.' })
  })
})
