<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useFirstDefined } from '@/composables/use-first-defined'
import { useGame } from '@/composables/use-game'

const route = useRoute('/games/[id].condensed-rules.new')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const openedGame = useFirstDefined(() => game.value)
const backToRules = useBack(() => `/games/${route.params.id}/condensed-rules`)
</script>

<template>
  <SectionEditor
    v-if="openedGame"
    :game="openedGame"
    @close="backToRules"
  />
  <GameFormSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else />
</template>
