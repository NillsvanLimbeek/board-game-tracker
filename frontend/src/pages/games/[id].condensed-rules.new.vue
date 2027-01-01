<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'

const route = useRoute('/games/[id].condensed-rules.new')
const gameQuery = useGame(() => String(route.params.id))
const lastKnownGame = useLastDefined(() => gameQuery.game.value)
const backToRules = useBack(() => `/games/${route.params.id}/condensed-rules`)
</script>

<template>
  <GamePageStates
    :query="gameQuery"
    :content="lastKnownGame"
  >
    <template #default="{ content: game }">
      <SectionEditor
        :game="game"
        @close="backToRules"
      />
    </template>
    <template #skeleton>
      <GameFormSkeleton />
    </template>
  </GamePageStates>
</template>
