import { constantsInLib } from './constants-in-lib'
import { testRule } from './test-utils/test-rule'

testRule('constants-in-lib', constantsInLib, {
  ts: {
    allowed: [
      'const TAG_COLUMNS = { id: tags.id, name: tags.name }',
      'export const SECTION_ORDER = [asc(sections.position)]',
      'export const GameSchema = v.object({ name: v.string() })',
      'const router = createRouter()',
      'function retry() { const MAX_QUERY_RETRIES = 3 }',
    ],
    reported: [
      'const MAX_QUERY_RETRIES = 3',
      'export const MAX_QUERY_RETRIES = 3',
      `export const DIFFICULTIES = ['light', 'medium', 'heavy']`,
    ],
  },
  vue: {
    allowed: [
      '<script setup lang="ts">const games = useGames()</script>',
    ],
    reported: [
      '<script setup lang="ts">const MAX_VISIBLE_TAGS = 3</script>',
    ],
  },
})
