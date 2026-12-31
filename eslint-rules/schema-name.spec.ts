import { schemaName } from './schema-name'
import { testRule } from './test-utils/test-rule'

testRule('schema-name', schemaName, {
  ts: {
    allowed: [
      'const GameSchema = v.object({ name: v.string() })',
      'export const GameSchema = v.object({ name: v.string() })',
      'const game = v.parse(GameSchema, data)',
      'export const result = v.safeParse(GameSchema, data)',
      'const defaults = v.getDefaults(GameSchema)',
      'export const isGame = v.is(GameSchema, data)',
      `export const games = db.object({ name: 'games' })`,
      `const app = new Hono()\nconst games = app.basePath('/api/games')`,
      'function validate() { const name = v.string() }',
      'const issues = v.flatten(result.issues)',
    ],
    reported: [
      'const Game = v.object({ name: v.string() })',
      'export const Game = v.object({ name: v.string() })',
      'const gameSchema = v.object({ name: v.string() })',
      'export const GAME_SCHEMA = v.pipe(v.string(), v.minLength(1))',
      'const names = v.array(v.string())',
    ],
  },
  vue: {
    allowed: [
      '<script setup lang="ts">const FormSchema = v.object({ name: v.string() })</script>',
    ],
    reported: [
      '<script setup lang="ts">const formSchema = v.object({ name: v.string() })</script>',
    ],
  },
})
