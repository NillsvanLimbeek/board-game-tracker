<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'

const route = useRoute('/games/[id].house-rules.[houseRuleId]')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const lastKnownGame = useLastDefined(() => game.value)
const lastKnownHouseRule = useLastDefined(() =>
  game.value?.houseRules.find(({ id }) => String(id) === route.params.houseRuleId))
const backToList = useBack(() => `/games/${route.params.id}/house-rules`)
</script>

<template>
  <HouseRuleEditor
    v-if="lastKnownGame && lastKnownHouseRule"
    :game="lastKnownGame"
    :house-rule="lastKnownHouseRule"
    @close="backToList"
  />
  <GameFormSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else-if="!game" />
  <BaseGameMessage
    v-else
    title="House rule not found"
  />
</template>
