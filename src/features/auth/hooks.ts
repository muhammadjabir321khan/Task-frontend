import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authApi, type LoginPayload, type RegisterPayload } from '@/api/authApi'
import { queryKeys } from '@/lib/queryKeys'

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (response) => {
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== queryKeys.authUser[0] })
      queryClient.setQueryData(queryKeys.authUser, response.data)
    },
  })
}

export function useRegister() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: (response) => {
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== queryKeys.authUser[0] })
      queryClient.setQueryData(queryKeys.authUser, response.data)
    },
  })
}
