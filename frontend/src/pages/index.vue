<script setup lang="ts">
import { computed } from 'vue'
import { useGamesQuery } from '@/api/games'
import { useQuickActions } from '@/composables/use-quick-actions'
import { useTagFilter } from '@/composables/use-tag-filter'
import { compareByName } from '@/lib/utils/names'

const { data: games, isPending } = useGamesQuery()
const { tags, activeTagId, filteredGames, filterBy } = useTagFilter(games)
const { game: quickActionsGame, open: openQuickActions, close: closeQuickActions } = useQuickActions(games)

const sortedGames = computed(() =>
  (filteredGames.value ?? []).slice().sort(compareByName),
)
</script>

<template>
  <main class="px-5 pt-12 pb-28">
    <LibraryHeader :game-count="filteredGames?.length" />

    <TagChipsSkeleton v-if="isPending" />
    <TagChips
      v-else-if="games?.length"
      :tags="tags"
      :active-tag-id="activeTagId"
      @select="filterBy"
    />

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
