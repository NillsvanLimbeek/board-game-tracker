import { QueryClient } from '@tanstack/vue-query'
import { MAX_QUERY_RETRIES, QUERY_STALE_TIME_MS } from '@/lib/constants/query'
import { ApiError } from './client'

/** Network errors and 5xx may be transient; client errors won't change on retry. */
function shouldRetry(failureCount: number, error: Error) {
  if (error instanceof ApiError && error.isClientError)
    return false
  return failureCount < MAX_QUERY_RETRIES
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        staleTime: QUERY_STALE_TIME_MS,
      },
    },
  })
}
