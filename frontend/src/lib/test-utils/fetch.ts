import type { Mock } from 'vitest'

/** A response shaped like Hono's `c.json(body, status)`. */
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

/** The URL passed to the stubbed `fetch` on its `call`-th call. */
export function requestedUrl(fetchMock: Mock<typeof fetch>, call = 0): string {
  const input = fetchMock.mock.calls[call]?.[0]
  if (input instanceof Request)
    return input.url

  return String(input)
}
