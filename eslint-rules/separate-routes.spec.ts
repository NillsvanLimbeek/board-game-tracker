import { separateRoutes } from './separate-routes'
import { testRule } from './test-utils/test-rule'

testRule('separate-routes', separateRoutes, {
  ts: {
    allowed: [
      `const app = new Hono()\napp.get('/', listGames)\napp.post('/', createGame)`,
      `app.route('/api/games', games)`,
      'const game = await db.select().from(games).get()',
      `const type = response.headers().get('content-type')`,
      `expect(router.currentRoute()).toBe('/games/new')`,
      `const games = cache().get('/api/games')`,
      `const app = new Hono()`,
      `const count = new Map(counts).get('/api/games')`,
    ],
    reported: [
      `app.get('/', listGames).post('/', createGame)`,
      `const games = new Hono().get('/', listGames)`,
      `app.route('/api/games', games).route('/api/tags', tags)`,
      `createApp().get('/', listGames)`,
      `app.get('/', listGames).post('/', validateJson(GameSchema), createGame)`,
    ],
  },
})
