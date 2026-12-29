<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useFirstDefined } from '@/composables/use-first-defined'
import { useGame } from '@/composables/use-game'

const route = useRoute('/games/[id].house-rules.[houseRuleId]')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const opened = useFirstDefined(() => {
  const houseRule = game.value?.houseRules.find(({ id }) => String(id) === route.params.houseRuleId)
  return game.value && houseRule && { game: game.value, houseRule }
})
const backToList = useBack(() => `/games/${route.params.id}/house-rules`)
</script>

<template>
  <HouseRuleEditor
    v-if="opened"
    :game="game ?? opened.game"
    :house-rule="opened.houseRule"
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
