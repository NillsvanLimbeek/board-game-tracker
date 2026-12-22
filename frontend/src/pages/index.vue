<script setup lang="ts">
import { computed } from 'vue'
import { useGamesQuery } from '@/api/games'
import { useQuickActions } from '@/composables/use-quick-actions'

const { data: games } = useGamesQuery()
const { game: quickActionsGame, open: openQuickActions, close: closeQuickActions } = useQuickActions(games)

const sortedGames = computed(() =>
  (games.value ?? []).slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
)
</script>

<template>
  <main class="px-5 pt-12 pb-28">
    <LibraryHeader :game-count="games?.length" />

    <div
      v-if="games?.length === 0"
      class="flex flex-col items-center pt-16"
    >
      <UButton
        label="Add your first game"
        to="/games/new"
        size="xl"
        color="neutral"
        class="rounded-2xl bg-yours px-8 py-5 text-xl font-semibold text-bg hover:bg-house"
      />
    </div>

    <ul
      v-else
      class="flex flex-col gap-3"
    >
      <GameRow
        v-for="game in sortedGames"
        :key="game.id"
        :game="game"
        @quick-actions="openQuickActions(game)"
      />
    </ul>
  </main>

  <BottomBar />

  <QuickActionsSheet
    :game="quickActionsGame"
    @close="closeQuickActions"
  />
</template>
