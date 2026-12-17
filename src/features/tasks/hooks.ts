import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { taskApi, type TaskFilters, type TaskPayload } from '@/api/taskApi'
import { queryKeys } from '@/lib/queryKeys'
import type { TaskStatus } from '@/types/models'

/** Tasks appear in project lists/counts, "my tasks", the dashboard and tag usage counts. */
export function invalidateTaskData(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.myTasks.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.tags.all })
}

export function useProjectTasks(projectId: number, filters: TaskFilters, enabled = true) {
  return useQuery({
    queryKey: queryKeys.projects.tasks(projectId, filters),
    queryFn: () => taskApi.listForProject(projectId, filters),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useTask(projectId: number, taskId: number) {
  return useQuery({
    queryKey: queryKeys.tasks.detail(projectId, taskId),
    queryFn: () => taskApi.get(projectId, taskId),
    enabled: Number.isFinite(projectId) && Number.isFinite(taskId),
  })
}

export function useMyTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: queryKeys.myTasks.list(filters),
    queryFn: () => taskApi.myTasks(filters),
    placeholderData: keepPreviousData,
  })
}

export function useCreateTask(projectId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TaskPayload) => taskApi.create(projectId, payload),
    onSuccess: () => invalidateTaskData(queryClient),
  })
}

export function useUpdateTask(projectId: number, taskId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TaskPayload) => taskApi.update(projectId, taskId, payload),
    onSuccess: (response) => {
      queryClient.setQueryData(queryKeys.tasks.detail(projectId, taskId), response.data)
      invalidateTaskData(queryClient)
    },
  })
}

export function useDeleteTask(projectId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (taskId: number) => taskApi.remove(projectId, taskId),
    onSuccess: (_response, taskId) => {
      queryClient.removeQueries({ queryKey: queryKeys.tasks.detail(projectId, taskId) })
      invalidateTaskData(queryClient)
    },
  })
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: number; status: TaskStatus }) => taskApi.updateStatus(taskId, status),
    onSuccess: () => invalidateTaskData(queryClient),
  })
}
