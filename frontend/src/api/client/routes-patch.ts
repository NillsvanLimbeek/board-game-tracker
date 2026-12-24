import type { UpdateExpansionRequest, UpdateExpansionResponse } from 'contracts'

export interface ApiPatchRoutes {
  [route: `/api/games/${number}/expansions/${number}`]: {
    body: UpdateExpansionRequest
    response: UpdateExpansionResponse
  }
}
