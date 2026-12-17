import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { tagApi, type TagPayload } from '@/api/tagApi'
import { queryKeys } from '@/lib/queryKeys'
import type { ListParams } from '@/types/api'

/** Tag names are embedded in task listings, so refresh those too. */
function invalidateTagData(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: queryKeys.tags.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.myTasks.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
}

export function useTags(params: ListParams) {
  return useQuery({
    queryKey: queryKeys.tags.list(params),
    queryFn: () => tagApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useTagOptions() {
  return useQuery({
    queryKey: queryKeys.tags.options,
    queryFn: tagApi.options,
  })
}

export function useTag(id: number) {
  return useQuery({
    queryKey: queryKeys.tags.detail(id),
    queryFn: () => tagApi.get(id),
    enabled: Number.isFinite(id),
  })
}

export function useCreateTag() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TagPayload) => tagApi.create(payload),
    onSuccess: () => invalidateTagData(queryClient),
  })
}

export function useUpdateTag(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TagPayload) => tagApi.update(id, payload),
    onSuccess: (response) => {
      queryClient.setQueryData(queryKeys.tags.detail(id), response.data)
      invalidateTagData(queryClient)
    },
  })
}

export function useDeleteTag() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => tagApi.remove(id),
    onSuccess: (_response, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.tags.detail(id) })
      invalidateTagData(queryClient)
    },
  })
}
