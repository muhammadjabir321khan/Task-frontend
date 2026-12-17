import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/errors'
import { renderWithProviders } from '@/test/utils'
import { ProjectForm } from './ProjectForm'

describe('ProjectForm', () => {
  it('validates required name and past deadlines on the client', async () => {
    const onSubmit = vi.fn()
    renderWithProviders(<ProjectForm submitLabel="Create project" cancelTo="/projects" onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText(/deadline/i), '2000-01-01')
    await userEvent.click(screen.getByRole('button', { name: 'Create project' }))

    expect(await screen.findByText('Project name is required.')).toBeInTheDocument()
    expect(screen.getByText('The deadline must be today or a future date.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('displays backend validation errors under the matching field and keeps the input', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new ApiError('Invalid', 422, { name: ['The name has already been taken.'] }))
    renderWithProviders(<ProjectForm submitLabel="Create project" cancelTo="/projects" onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText(/project name/i), 'Website')
    await userEvent.type(screen.getByLabelText(/description/i), 'Keep me')
    await userEvent.click(screen.getByRole('button', { name: 'Create project' }))

    expect(await screen.findByText('The name has already been taken.')).toBeInTheDocument()
    expect(screen.getByLabelText(/project name/i)).toHaveValue('Website')
    expect(screen.getByLabelText(/description/i)).toHaveValue('Keep me')
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Website', description: 'Keep me', deadline: null })
  })
})
