<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'

const route = useRoute('/games/[id].house-rules.new')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const lastKnownGame = useLastDefined(() => game.value)
const backToList = useBack(() => `/games/${route.params.id}/house-rules`)
</script>

<template>
  <HouseRuleEditor
    v-if="lastKnownGame"
    :game="lastKnownGame"
    @close="backToList"
  />
  <GameFormSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else />
</template>
