import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { projectApi } from '@/api/projectApi'
import { taskApi } from '@/api/taskApi'
import { queryKeys } from '@/lib/queryKeys'
import { createTestQueryClient } from '@/test/utils'
import { useCreateProject } from './projects/hooks'
import { useUpdateTaskStatus } from './tasks/hooks'

vi.mock('@/api/projectApi', () => ({ projectApi: { create: vi.fn() } }))
vi.mock('@/api/taskApi', () => ({ taskApi: { updateStatus: vi.fn() } }))

function setup() {
  const queryClient = createTestQueryClient()
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  return { queryClient, invalidate, wrapper }
}

const invalidatedKeys = (spy: { mock: { calls: unknown[][] } }) => spy.mock.calls.map((call) => (call[0] as { queryKey: unknown }).queryKey)

describe('query cache invalidation', () => {
  it('creating a project refreshes project lists and dashboard stats', async () => {
    vi.mocked(projectApi.create).mockResolvedValue({ success: true, message: 'ok', data: {} as never })
    const { invalidate, wrapper } = setup()

    const { result } = renderHook(() => useCreateProject(), { wrapper })
    await act(() => result.current.mutateAsync({ name: 'New', description: null, deadline: null }))

    await waitFor(() => expect(invalidatedKeys(invalidate)).toEqual(expect.arrayContaining([queryKeys.projects.all, queryKeys.dashboard])))
  })

  it('changing a task status refreshes my tasks, project tasks and the dashboard', async () => {
    vi.mocked(taskApi.updateStatus).mockResolvedValue({ success: true, message: 'ok', data: {} as never })
    const { invalidate, wrapper } = setup()

    const { result } = renderHook(() => useUpdateTaskStatus(), { wrapper })
    await act(() => result.current.mutateAsync({ taskId: 1, status: 'done' }))

    expect(taskApi.updateStatus).toHaveBeenCalledWith(1, 'done')
    await waitFor(() =>
      expect(invalidatedKeys(invalidate)).toEqual(
        expect.arrayContaining([queryKeys.myTasks.all, queryKeys.projects.all, queryKeys.dashboard]),
      ),
    )
  })
})
