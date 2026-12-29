import type { CreateExpansionRequest, CreateExpansionResponse, CreateGameRequest, CreateGameResponse, CreateHouseRuleRequest, CreateHouseRuleResponse, CreateSectionRequest, CreateSectionResponse, StartCondensedRulesRequest, StartCondensedRulesResponse } from 'contracts'

export interface ApiPostRoutes {
  '/api/games': {
    body: CreateGameRequest
    response: CreateGameResponse
  }
  [route: `/api/games/${number}/expansions`]: {
    body: CreateExpansionRequest
    response: CreateExpansionResponse
  }
  [route: `/api/games/${number}/condensed-rules`]: {
    body: StartCondensedRulesRequest
    response: StartCondensedRulesResponse
  }
  [route: `/api/games/${number}/sections`]: {
    body: CreateSectionRequest
    response: CreateSectionResponse
  }
  [route: `/api/games/${number}/house-rules`]: {
    body: CreateHouseRuleRequest
    response: CreateHouseRuleResponse
  }
}
