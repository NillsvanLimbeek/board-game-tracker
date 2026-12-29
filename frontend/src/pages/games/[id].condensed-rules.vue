<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { visibleSections } from '@/lib/utils/sections'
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
      v-if="visibleSections(game).length > 0"
      :game="game"
    />
    <CondensedRulesHidden
      v-else-if="game.sections.length > 0"
      :game="game"
    />
    <CondensedRulesStart
      v-else
      :game="game"
    />
  </main>
  <RulesSkeleton
    v-else-if="mayStillLoad"
    label="Loading the Condensed rules"
  />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else />
</template>
