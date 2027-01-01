<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBackToLibrary } from '@/composables/use-back-to-library'
import { useGame } from '@/composables/use-game'

const route = useRoute('/games/[id].edit')
const gameQuery = useGame(() => String(route.params.id))
const backToLibrary = useBackToLibrary()
</script>

<template>
  <GamePageStates
    :query="gameQuery"
    :content="gameQuery.game.value"
  >
    <template #default="{ content: game }">
      <EditGameForm
        :game="game"
        :games="gameQuery.games.value"
        @saved="backToLibrary"
        @close="backToLibrary"
      />
    </template>
    <template #skeleton>
      <GameFormSkeleton />
    </template>
  </GamePageStates>
</template>
