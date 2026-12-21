import type { DrizzleD1Database } from 'drizzle-orm/d1'
import { drizzle } from 'drizzle-orm/d1'

export function createDb(d1: D1Database): DrizzleD1Database {
  return drizzle(d1)
}
