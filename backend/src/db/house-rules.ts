import type { HouseRule } from 'contracts'
import type { SQL } from 'drizzle-orm'
import type { DrizzleD1Database } from 'drizzle-orm/d1'
import { and, eq } from 'drizzle-orm'
import { houseRules } from './schema'

export const HOUSE_RULE_COLUMNS = {
  id: houseRules.id,
  text: houseRules.text,
  sectionId: houseRules.sectionId,
  expansionId: houseRules.expansionId,
  active: houseRules.active,
} satisfies Record<keyof HouseRule, unknown>

export async function houseRulesOfGame(db: DrizzleD1Database, gameId: number): Promise<HouseRule[]> {
  return db.select(HOUSE_RULE_COLUMNS)
    .from(houseRules)
    .where(eq(houseRules.gameId, gameId))
    .orderBy(houseRules.id)
}

export function isHouseRuleOfGame(gameId: number, id: number): SQL | undefined {
  return and(eq(houseRules.id, id), eq(houseRules.gameId, gameId))
}
