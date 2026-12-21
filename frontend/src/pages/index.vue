<script setup lang="ts">
import { computed } from 'vue'
import { useGamesQuery } from '@/api/games'

const { data: games } = useGamesQuery()

const sortedGames = computed(() =>
  (games.value ?? []).slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
)
</script>

<template>
  <main class="px-5 pt-12 pb-28">
    <header class="mb-6 flex items-baseline justify-between gap-4">
      <h1 class="display">
        <span class="after:text-yours after:content-['.']">Library</span>
      </h1>
      <p v-if="games" data-testid="library-count" class="text-muted">
        {{ sortedGames.length }} {{ sortedGames.length === 1 ? 'game' : 'games' }}
      </p>
    </header>

    <!-- Adding Games comes in a later ticket; until then the button does nothing. -->
    <div v-if="games?.length === 0" class="flex flex-col items-center pt-16">
      <UButton
        label="Add your first game"
        size="xl"
        color="neutral"
        class="rounded-2xl bg-yours px-8 py-5 text-xl font-semibold text-bg hover:bg-house"
      />
    </div>

    <ul v-else class="flex flex-col gap-3">
      <GameRow v-for="game in sortedGames" :key="game.id" :game="game" />
    </ul>
  </main>

  <BottomBar />
</template>
