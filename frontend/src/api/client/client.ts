import type { ApiErrorResponse } from 'contracts'
import { ofetch } from 'ofetch'

/** A failed API response: the API's `{ error }` message and the HTTP status. */
export class ApiError extends Error {
  override name = 'ApiError'

  constructor(message: string, readonly status: number) {
    super(message)
  }

  /** A 4xx: the request itself was rejected, so sending it again won't help. */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500
  }
}

function errorMessage(body: unknown, status: number): string {
  const error = (body as Partial<ApiErrorResponse> | undefined)?.error
  return typeof error === 'string'
    ? error
    : `Request failed with status ${status}`
}

/**
 * Calls the Hono API under `/api`. Responses are typed from the `contracts` package
 * but not parsed at runtime (ADR 0008). Failed responses throw an {@link ApiError}.
 */
export const api = ofetch.create({
  baseURL: '/api',
  // Retrying is left to TanStack Query.
  retry: 0,
  onResponseError({ response }) {
    throw new ApiError(errorMessage(response._data, response.status), response.status)
  },
})
