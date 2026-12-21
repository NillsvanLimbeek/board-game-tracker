<script setup lang="ts">
import type { Game } from 'shared'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGamesQuery } from '@/api/games'

const router = useRouter()
const { data: games } = useGamesQuery()
const added = ref<Game>()

/** Back to the page this was opened from, or to the Library when it was opened directly. */
function backToLibrary(): void {
  if (router.options.history.state.back)
    router.back()
  else
    router.replace('/')
}
</script>

<template>
  <GameAdded
    v-if="added"
    :game="added"
    :game-count="games?.length"
    @back="backToLibrary"
  />
  <AddGameForm
    v-else
    :games="games"
    @added="added = $event"
    @close="backToLibrary"
  />
</template>
