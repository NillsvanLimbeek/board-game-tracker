import type { SwitchHouseRuleRequest, SwitchHouseRuleResponse, UpdateExpansionRequest, UpdateExpansionResponse } from 'contracts'

export interface ApiPatchRoutes {
  [route: `/api/games/${number}/expansions/${number}`]: {
    body: UpdateExpansionRequest
    response: UpdateExpansionResponse
  }
  [route: `/api/games/${number}/house-rules/${number}`]: {
    body: SwitchHouseRuleRequest
    response: SwitchHouseRuleResponse
  }
}
