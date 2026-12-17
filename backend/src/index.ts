import { createApp } from './app'
import { gamesRoute } from './routes/games'

const app = createApp()
  .basePath('/api')
  .route('/games', gamesRoute)

app.notFound(c => c.json({ error: 'Not found' }, 404))

app.onError((err, c) => {
  console.error(err)
  return c.json({ error: 'Internal server error' }, 500)
})

export type AppType = typeof app

export default app
