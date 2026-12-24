import { QueryClient } from '@tanstack/vue-query'
import { ApiError } from '@/api/client'
import { MAX_QUERY_RETRIES, QUERY_STALE_TIME_MS } from '@/lib/constants/query'

/** Network errors and 5xx may be transient; client errors won't change on retry. */
function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.isClientError)
    return false
  return failureCount < MAX_QUERY_RETRIES
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        staleTime: QUERY_STALE_TIME_MS,
      },
      mutations: {
        // Fail without a connection, instead of waiting for one and saving later (ADR 0005).
        networkMode: 'always',
      },
    },
  })
}
