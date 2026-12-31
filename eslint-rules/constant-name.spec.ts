import { constantName } from './constant-name'
import { testRule } from './test-utils/test-rule'

testRule('constant-name', constantName, {
  ts: {
    allowed: [
      'const MAX_QUERY_RETRIES = 3',
      'export const MAX_QUERY_RETRIES = 3',
      'const router = createRouter()',
      'export const router = createRouter()',
      'let retries = 0',
      'export let retries = 0',
      'function retry() { const delay = 200 }',
    ],
    reported: [
      'const maxQueryRetries = 3',
      'export const maxQueryRetries = 3',
      'export const MaxQueryRetries = 3',
      `export const storageKey = 'board-game-tracker'`,
    ],
  },
  vue: {
    allowed: [
      '<script setup lang="ts">const MAX_VISIBLE_TAGS = 3</script>',
    ],
    reported: [
      '<script setup lang="ts">const maxVisibleTags = 3</script>',
    ],
  },
})
