import { appFreeBases } from './app-free-bases'
import { importing, inBaseCard, rendering } from './test-utils/base-card'
import { testRule } from './test-utils/test-rule'

testRule('app-free-bases', appFreeBases, {
  ts: {
    allowed: [
      inBaseCard(`import { computed } from 'vue'`, 'ts'),
    ],
    reported: [
      inBaseCard(`import type { Game } from 'contracts'`, 'ts'),
      inBaseCard(`export { useRoute } from 'vue-router'`, 'ts'),
    ],
  },
  vue: {
    allowed: [
      importing('@nuxt/ui'),
      importing('@/composables/use-keyboard-height'),
      importing('@/composables/use-scroll-restoration/missing'),
      importing('@/lib/utils/markdown'),
      importing('./helper'),
      rendering('<div><slot /></div>'),
      rendering('<BaseNotice /><UButton :to="to" /><Transition><p /></Transition>'),
      rendering('<base-notice /><u-button />'),
      rendering('<Teleport to="body" />'),
      rendering('<UButton to="https://example.com" />'),
    ],
    reported: [
      inBaseCard(`<script setup lang="ts">import type { Game } from 'contracts'</script>`),
      inBaseCard(`<script setup lang="ts">defineProps<{ game: import('contracts').Game }>()</script>`),
      inBaseCard(`<script setup lang="ts">const games = import('@/api/games')</script>`),
      importing('vue-router'),
      importing('@tanstack/vue-query'),
      importing('@/api/client'),
      importing('../../api/client'),
      // Through one module, two in a row, and a folder's index.ts.
      importing('@/composables/use-unsaved-changes'),
      importing('../../composables/use-unsaved-changes'),
      importing('@/composables/use-back-to-library'),
      importing('@/lib/utils/search'),
      importing('@/lib/utils/expansions'),
      rendering('<GameCoin />'),
      rendering('<game-coin />'),
      rendering('<RouterLink :to="to" />'),
      rendering('<UButton to="/" />'),
      // eslint-disable-next-line no-template-curly-in-string -- the template of the sample fills it in
      rendering('<UButton :to="`/games/${id}`" />'),
      rendering(`<UButton :to="isNew ? '/games/new' : to" />`),
      rendering('<UButton @click="$router.back()" />'),
    ],
  },
})
