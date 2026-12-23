import type { CreateGameRequest, CreateGameResponse } from 'contracts'

export interface ApiPostRoutes {
  '/api/games': {
    body: CreateGameRequest
    response: CreateGameResponse
  }
}
