import { useQuery } from '@tanstack/react-query'
import { userApi } from '@/api'
import { queryKeys } from '@/lib/queryKeys'

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: userApi.list,
    staleTime: 5 * 60_000,
  })
}
