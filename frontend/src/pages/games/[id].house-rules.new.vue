<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'
import { houseRulesPath } from '@/lib/utils/page-paths'

const route = useRoute('/games/[id].house-rules.new')
const gameQuery = useGame(() => String(route.params.id))
const lastKnownGame = useLastDefined(() => gameQuery.game.value)
const backToList = useBack(() => houseRulesPath(String(route.params.id)))
</script>

<template>
  <GamePageStates
    :query="gameQuery"
    :content="lastKnownGame"
  >
    <template #default="{ content: game }">
      <HouseRuleEditor
        :game="game"
        @close="backToList"
      />
    </template>
    <template #skeleton>
      <GameFormSkeleton />
    </template>
  </GamePageStates>
</template>
