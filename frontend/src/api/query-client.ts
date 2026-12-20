import { QueryClient } from '@tanstack/vue-query'
import { MAX_QUERY_RETRIES, QUERY_STALE_TIME_MS } from '@/lib/constants/query'
import { ApiError } from './client'

/** Retrying a 4xx won't change the answer; network errors and 5xx may be transient. */
function shouldRetry(failureCount: number, error: Error) {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500)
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
