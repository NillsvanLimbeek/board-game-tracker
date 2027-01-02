<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { gamePath } from '@/lib/utils/page-paths'
import { visibleSections } from '@/lib/utils/sections'
import { gameAccentStyle } from '@/lib/utils/tile-color'

const route = useRoute('/games/[id].condensed-rules')
const gameQuery = useGame(() => String(route.params.id))
const backToGame = useBack(() => gamePath(String(route.params.id)))
</script>

<template>
  <GamePageStates
    :query="gameQuery"
    :content="gameQuery.game.value"
  >
    <template #default="{ content: game }">
      <main :style="gameAccentStyle(game.id)">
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
    </template>
    <template #skeleton>
      <RulesSkeleton label="Loading the Condensed rules" />
    </template>
  </GamePageStates>
</template>
