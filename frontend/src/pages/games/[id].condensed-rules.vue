<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { gameAccentStyle } from '@/lib/utils/tile-color'

const route = useRoute('/games/[id].condensed-rules')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const backToGame = useBack(() => `/games/${route.params.id}`)
</script>

<template>
  <main
    v-if="game"
    :style="gameAccentStyle(game.id)"
  >
    <CondensedRulesHeader
      :game="game"
      @back="backToGame"
    />
    <CondensedRules
      v-if="game.sections.length > 0"
      :game-id="game.id"
      :sections="game.sections"
    />
    <CondensedRulesStart
      v-else
      :game="game"
    />
  </main>
  <CondensedRulesSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else />
</template>
