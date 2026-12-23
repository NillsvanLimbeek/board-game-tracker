<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGamesQuery } from '@/api/games'
import { useBackToLibrary } from '@/composables/use-back-to-library'
import { rememberLastOpenedGame } from '@/lib/utils/last-opened'

const route = useRoute('/games/[id]')
const { data: games, isPending, isFetching, isError, refetch } = useGamesQuery()
const backToLibrary = useBackToLibrary()

const game = computed(() => games.value?.find(({ id }) => String(id) === route.params.id))

// A cached Library may miss a Game added on another device, until it's refetched.
const gameMayStillLoad = computed(() => isPending.value || isFetching.value)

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
    <GameHeaderSkeleton v-else-if="gameMayStillLoad" />
    <GameLoadError
      v-else-if="isError"
      @retry="refetch()"
    />
    <GameNotFound v-else />
  </main>
</template>
