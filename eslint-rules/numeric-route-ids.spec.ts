import { numericRouteIds } from './numeric-route-ids'
import { testRule } from './test-utils/test-rule'

testRule('numeric-route-ids', numericRouteIds, {
  ts: {
    allowed: [
      `interface GetRoutes { [route: \`/api/games/\${number}\`]: Game }`,
      `interface GetRoutes { '/api/games': Game[] }`,
      'interface Game { name: string }',
    ],
    reported: [
      `interface GetRoutes { [route: \`/api/games/\${string}\`]: Game }`,
      `type SectionRoute = \`/api/games/\${number}/sections/\${string}\``,
    ],
  },
})
