import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { isApiError } from './errors'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Skip the generic error toast (the caller renders the error itself). */
      silentError?: boolean
    }
  }
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Never retry client errors (401/403/404/422); retry transient failures once.
        retry: (failureCount, error) => !(isApiError(error) && error.status >= 400 && error.status < 500) && failureCount < 1,
      },
      mutations: {
        retry: false,
      },
    },
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        if (mutation.meta?.silentError || !isApiError(error)) return
        // 422 is rendered under form fields; 5xx/network are toasted by the Axios interceptor.
        if (error.isValidation || error.isServerError || error.isUnauthenticated) return
        toast.error(error.message)
      },
    }),
  })
}
