import { describe, expect, it, vi } from 'vitest'
import { ApiError, applyServerErrors, getErrorMessage } from './errors'

describe('applyServerErrors', () => {
  it('maps Laravel 422 errors onto form fields, including nested keys', () => {
    const setError = vi.fn()
    const error = new ApiError('Invalid', 422, {
      title: ['The title field is required.'],
      'tags.0': ['The selected tag is invalid.'],
      unknown_field: ['ignored'],
    })

    const applied = applyServerErrors(error, setError, ['title', 'tags'])

    expect(applied).toBe(true)
    expect(setError).toHaveBeenCalledWith('title', { type: 'server', message: 'The title field is required.' }, { shouldFocus: true })
    expect(setError).toHaveBeenCalledWith('tags', { type: 'server', message: 'The selected tag is invalid.' }, { shouldFocus: false })
    expect(setError).toHaveBeenCalledTimes(2)
  })

  it('ignores non-validation errors', () => {
    const setError = vi.fn()
    expect(applyServerErrors(new ApiError('Forbidden', 403), setError, ['title'])).toBe(false)
    expect(applyServerErrors(new Error('boom'), setError, ['title'])).toBe(false)
    expect(setError).not.toHaveBeenCalled()
  })
})

describe('ApiError', () => {
  it('exposes status helpers', () => {
    expect(new ApiError('x', 401).isUnauthenticated).toBe(true)
    expect(new ApiError('x', 403).isForbidden).toBe(true)
    expect(new ApiError('x', 404).isNotFound).toBe(true)
    expect(new ApiError('x', 422).isValidation).toBe(true)
    expect(new ApiError('x', 500).isServerError).toBe(true)
    expect(new ApiError('x', 0).isServerError).toBe(true)
  })

  it('getErrorMessage falls back for unknown values', () => {
    expect(getErrorMessage(new ApiError('Nope', 403))).toBe('Nope')
    expect(getErrorMessage('weird', 'Fallback')).toBe('Fallback')
  })
})
