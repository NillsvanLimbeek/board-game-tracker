import type { Mock } from 'vitest'

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

export function requestedUrl(fetchMock: Mock<typeof fetch>, call = 0): string {
  const input = fetchMock.mock.calls[call]?.[0]
  if (input instanceof Request)
    return input.url

  return String(input)
}

export function failedResponse(): Response {
  return jsonResponse({ error: 'Internal server error' }, 500)
}
