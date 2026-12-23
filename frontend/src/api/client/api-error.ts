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
