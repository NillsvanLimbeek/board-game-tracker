import type { ListGamesResponse } from 'contracts'

export interface ApiGetRoutes {
  '/api/games': {
    response: ListGamesResponse
  }
}
