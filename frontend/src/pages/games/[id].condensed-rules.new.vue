<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'

const route = useRoute('/games/[id].condensed-rules.new')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const lastKnownGame = useLastDefined(() => game.value)
const backToRules = useBack(() => `/games/${route.params.id}/condensed-rules`)
</script>

<template>
  <SectionEditor
    v-if="lastKnownGame"
    :game="lastKnownGame"
    @close="backToRules"
  />
  <GameFormSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else />
</template>
