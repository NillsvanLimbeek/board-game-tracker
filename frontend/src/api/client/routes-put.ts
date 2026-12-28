import type { OrderSectionsRequest, OrderSectionsResponse, UpdateGameRequest, UpdateGameResponse, UpdateSectionRequest, UpdateSectionResponse } from 'contracts'

export interface ApiPutRoutes {
  [route: `/api/games/${number}`]: {
    body: UpdateGameRequest
    response: UpdateGameResponse
  }
  [route: `/api/games/${number}/condensed-rules/order`]: {
    body: OrderSectionsRequest
    response: OrderSectionsResponse
  }
  [route: `/api/games/${number}/sections/${number}`]: {
    body: UpdateSectionRequest
    response: UpdateSectionResponse
  }
}
