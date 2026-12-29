import type { OrderSectionsRequest, OrderSectionsResponse, UpdateGameRequest, UpdateGameResponse, UpdateHouseRuleRequest, UpdateHouseRuleResponse, UpdateSectionRequest, UpdateSectionResponse } from 'contracts'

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
  [route: `/api/games/${number}/house-rules/${number}`]: {
    body: UpdateHouseRuleRequest
    response: UpdateHouseRuleResponse
  }
}
