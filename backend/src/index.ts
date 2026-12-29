import type { ApiErrorResponse } from 'contracts'
import { HTTPException } from 'hono/http-exception'
import { createApp } from './app'
import { condensedRulesRoute } from './routes/condensed-rules'
import { expansionsRoute } from './routes/expansions'
import { gamesRoute } from './routes/games'
import { houseRulesRoute } from './routes/house-rules'
import { sectionsRoute } from './routes/sections'

const app = createApp().basePath('/api')

app.route('/games', gamesRoute)

app.route('/games', expansionsRoute)

app.route('/games', condensedRulesRoute)

app.route('/games', sectionsRoute)

app.route('/games', houseRulesRoute)

app.notFound(c => c.json<ApiErrorResponse>({ error: 'Not found' }, 404))

app.onError((err, c) => {
  // Thrown by Hono itself for requests it can't read, such as malformed JSON (400).
  if (err instanceof HTTPException)
    return c.json<ApiErrorResponse>({ error: err.message }, err.status)
  console.error(err)
  return c.json<ApiErrorResponse>({ error: 'Internal server error' }, 500)
})

export default app
