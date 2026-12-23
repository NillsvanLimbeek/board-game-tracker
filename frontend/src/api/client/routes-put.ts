import type { UpdateGameRequest, UpdateGameResponse } from 'contracts'

export interface ApiPutRoutes {
  [route: `/api/games/${number}`]: {
    body: UpdateGameRequest
    response: UpdateGameResponse
  }
}
