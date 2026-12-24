import type { CreateExpansionRequest, CreateExpansionResponse, CreateGameRequest, CreateGameResponse } from 'contracts'

export interface ApiPostRoutes {
  '/api/games': {
    body: CreateGameRequest
    response: CreateGameResponse
  }
  [route: `/api/games/${number}/expansions`]: {
    body: CreateExpansionRequest
    response: CreateExpansionResponse
  }
}
