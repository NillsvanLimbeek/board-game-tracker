import type { ApiErrorResponse } from 'contracts'
import type { Handler } from 'hono'
import type { GenericSchema, InferOutput } from 'valibot'
import type { AppEnv } from '../types/app-env'
import { vValidator } from '@hono/valibot-validator'

export function validateJson<Schema extends GenericSchema>(schema: Schema): Handler<AppEnv, string, { out: { json: InferOutput<Schema> } }> {
  return vValidator('json', schema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  })
}
