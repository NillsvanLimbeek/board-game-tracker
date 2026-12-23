<script setup lang="ts">
import type { Game } from 'contracts'
import { ref } from 'vue'
import { useGamesQuery } from '@/api/games'
import { useBackToLibrary } from '@/composables/use-back-to-library'

const backToLibrary = useBackToLibrary()
const { data: games } = useGamesQuery()
const added = ref<Game>()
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
