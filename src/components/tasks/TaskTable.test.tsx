import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/utils'
import type { Task } from '@/types/models'
import { TaskTable } from './TaskTable'

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    project_id: 10,
    project: { id: 10, name: 'Website', owner: { id: 2, name: 'Owner', email: 'owner@example.com' } },
    title: 'Fix login bug',
    description: null,
    status: 'todo',
    status_label: 'To do',
    priority: 'high',
    priority_label: 'High',
    due_date: null,
    assigned_to: 1,
    assignee: { id: 1, name: 'Test User', email: 'test@example.com' },
    tags: [{ id: 3, name: 'Bug', created_at: '' }],
    can: { update: true, delete: true, update_status: true },
    created_at: '',
    updated_at: '',
    ...overrides,
  }
}

describe('TaskTable permissions', () => {
  it('shows edit/delete actions and a status select for the project owner', () => {
    renderWithProviders(<TaskTable tasks={[makeTask()]} variant="project" onDelete={() => {}} />)

    expect(screen.getByRole('link', { name: 'Edit Fix login bug' })).toHaveAttribute('href', '/projects/10/tasks/1/edit')
    expect(screen.getByRole('button', { name: 'Delete Fix login bug' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: /change status/i })).toBeInTheDocument()
  })

  it('assignees only get the status select, never edit or delete', () => {
    renderWithProviders(<TaskTable tasks={[makeTask({ can: { update: false, delete: false, update_status: true } })]} variant="mine" />)

    expect(screen.queryByRole('link', { name: /edit/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Actions' })).not.toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: /change status/i })).toBeInTheDocument()
    expect(screen.getByText('Owner: Owner')).toBeInTheDocument()
  })

  it('renders a read-only status badge when status updates are not allowed', () => {
    renderWithProviders(<TaskTable tasks={[makeTask({ can: { update: false, delete: false, update_status: false } })]} variant="mine" />)

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByText('To do')).toBeInTheDocument()
  })
})
