<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useFirstDefined } from '@/composables/use-first-defined'
import { useGame } from '@/composables/use-game'

const route = useRoute('/games/[id].house-rules.new')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const openedGame = useFirstDefined(() => game.value)
const backToList = useBack(() => `/games/${route.params.id}/house-rules`)
</script>

<template>
  <HouseRuleEditor
    v-if="openedGame"
    :game="game ?? openedGame"
    @close="backToList"
  />
  <GameFormSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else />
</template>
