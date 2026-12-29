import type { APIRequestContext } from '@playwright/test'
import type { HouseRule, HouseRuleRequest, ListGamesResponse } from 'contracts'
import { expect } from '@playwright/test'

export const INVALID_HOUSE_RULES = [
  { sectionId: null },
  { text: ' \n ', sectionId: null },
  { text: 'Skip flavour text.' },
  { text: 'Skip flavour text.', sectionId: '1' },
]

export async function createHouseRule(request: APIRequestContext, gameId: number, houseRule: Pick<HouseRuleRequest, 'text'> & Partial<HouseRuleRequest>): Promise<HouseRule> {
  const response = await request.post(`/api/games/${gameId}/house-rules`, {
    data: { sectionId: null, ...houseRule },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

export async function houseRulesOf(request: APIRequestContext, gameId: number): Promise<HouseRule[] | undefined> {
  const games: ListGamesResponse = await (await request.get('/api/games')).json()
  return games.find(({ id }) => id === gameId)?.houseRules
}
