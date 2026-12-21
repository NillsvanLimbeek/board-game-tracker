import type { AppEnv } from './lib/types/app-env'
import { Hono } from 'hono'

export function createApp(): Hono<AppEnv> {
  return new Hono<AppEnv>()
}
