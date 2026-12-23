<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useBackToLibrary } from '@/composables/use-back-to-library'
import { useGame } from '@/composables/use-game'
import { rememberLastOpenedGame } from '@/lib/utils/last-opened'

const route = useRoute('/games/[id]')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const backToLibrary = useBackToLibrary()

watch(() => game.value?.id, (id) => {
  if (id !== undefined)
    rememberLastOpenedGame(id)
}, { immediate: true })
</script>

<template>
  <main>
    <GameHeader
      v-if="game"
      :game="game"
      @back="backToLibrary"
    />
    <GameHeaderSkeleton v-else-if="mayStillLoad" />
    <GameLoadError
      v-else-if="loadFailed"
      @retry="retry"
    />
    <GameNotFound v-else />
  </main>
</template>
