import type { ApiErrorResponse } from 'contracts'
import type { ApiDeleteRoutes } from './routes-delete'
import type { ApiGetRoutes } from './routes-get'
import type { ApiPatchRoutes } from './routes-patch'
import type { ApiPostRoutes } from './routes-post'
import type { ApiPutRoutes } from './routes-put'
import { ofetch } from 'ofetch'
import { ApiError } from './api-error'

function errorMessage(body: unknown, status: number): string {
  const error = (body as Partial<ApiErrorResponse> | undefined)?.error
  if (typeof error === 'string')
    return error

  return `Request failed with status ${status}`
}

// Not exported: calls go through the functions below, which know each route's types (ADR 0008).
const baseApi = ofetch.create({
  // Retrying is left to TanStack Query.
  retry: 0,
  onResponseError({ response }) {
    throw new ApiError(errorMessage(response._data, response.status), response.status)
  },
})

export async function get<T extends keyof ApiGetRoutes>(route: T): Promise<ApiGetRoutes[T]['response']> {
  return await baseApi<ApiGetRoutes[T]['response']>(route, { method: 'GET' })
}

export async function post<T extends keyof ApiPostRoutes>(route: T, body: ApiPostRoutes[T]['body']): Promise<ApiPostRoutes[T]['response']> {
  return await baseApi<ApiPostRoutes[T]['response']>(route, { method: 'POST', body })
}

export async function put<T extends keyof ApiPutRoutes>(route: T, body: ApiPutRoutes[T]['body']): Promise<ApiPutRoutes[T]['response']> {
  return await baseApi<ApiPutRoutes[T]['response']>(route, { method: 'PUT', body })
}

export async function patch<T extends keyof ApiPatchRoutes>(route: T, body: ApiPatchRoutes[T]['body']): Promise<ApiPatchRoutes[T]['response']> {
  return await baseApi<ApiPatchRoutes[T]['response']>(route, { method: 'PATCH', body })
}

export async function del<T extends keyof ApiDeleteRoutes>(route: T): Promise<ApiDeleteRoutes[T]['response']> {
  return await baseApi<ApiDeleteRoutes[T]['response']>(route, { method: 'DELETE' })
}
