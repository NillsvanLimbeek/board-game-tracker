<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'
import { houseRulesPath } from '@/lib/utils/page-paths'

const route = useRoute('/games/[id].house-rules.[houseRuleId]')
const gameQuery = useGame(() => String(route.params.id))
const { game } = gameQuery
const lastKnownGame = useLastDefined(() => game.value)
const lastKnownHouseRule = useLastDefined(() =>
  game.value?.houseRules.find(({ id }) => String(id) === route.params.houseRuleId))
const lastKnown = computed(() => {
  if (lastKnownGame.value && lastKnownHouseRule.value)
    return { game: lastKnownGame.value, houseRule: lastKnownHouseRule.value }

  return undefined
})
const backToList = useBack(() => houseRulesPath(String(route.params.id)))
</script>

<template>
  <GamePageStates
    :query="gameQuery"
    :content="lastKnown"
    missing-content-title="House rule not found"
  >
    <template #default="{ content }">
      <HouseRuleEditor
        :game="content.game"
        :house-rule="content.houseRule"
        @close="backToList"
      />
    </template>
    <template #skeleton>
      <GameFormSkeleton />
    </template>
  </GamePageStates>
</template>
