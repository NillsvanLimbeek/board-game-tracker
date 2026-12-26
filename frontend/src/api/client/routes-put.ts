import type { UpdateGameRequest, UpdateGameResponse, UpdateSectionRequest, UpdateSectionResponse } from 'contracts'

export interface ApiPutRoutes {
  [route: `/api/games/${number}`]: {
    body: UpdateGameRequest
    response: UpdateGameResponse
  }
  [route: `/api/games/${number}/sections/${number}`]: {
    body: UpdateSectionRequest
    response: UpdateSectionResponse
  }
}
