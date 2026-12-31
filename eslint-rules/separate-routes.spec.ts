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
    ],
    reported: [
      `app.get('/', listGames).post('/', createGame)`,
      `const games = new Hono().get('/', listGames).delete('/:id', deleteGame)`,
      `app.route('/api/games', games).route('/api/tags', tags)`,
    ],
  },
})
