<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBackToLibrary } from '@/composables/use-back-to-library'
import { useGame } from '@/composables/use-game'

const route = useRoute('/games/[id].edit')
const { game, games, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const backToLibrary = useBackToLibrary()
</script>

<template>
  <EditGameForm
    v-if="game"
    :game="game"
    :games="games"
    @saved="backToLibrary"
    @close="backToLibrary"
  />
  <GameFormSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else />
</template>
