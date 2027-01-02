<script setup lang="ts">
import { computed } from 'vue'
import { useGamesQuery } from '@/api/games'
import { useItemSheet } from '@/composables/use-item-sheet'
import { useTagFilter } from '@/composables/use-tag-filter'
import { lastOpenedGameId } from '@/lib/utils/last-opened'
import { compareByName } from '@/lib/utils/names'
import { searchPath } from '@/lib/utils/page-paths'

const { data: games, error, isPending, refetch } = useGamesQuery()
const { tags, activeTagId, filteredGames, filterBy } = useTagFilter(games)
const { item: quickActionsGame, open: openQuickActions, close: closeQuickActions } = useItemSheet(games)

const sortedGames = computed(() =>
  (filteredGames.value ?? []).slice().sort(compareByName),
)

const lastOpenedId = lastOpenedGameId()
const lastOpenedGame = computed(() => games.value?.find(({ id }) => id === lastOpenedId))
</script>

<template>
  <main class="px-5 pt-12 pb-28">
    <LibraryHeader :game-count="filteredGames?.length" />

    <HeroCard
      v-if="lastOpenedGame"
      :game="lastOpenedGame"
      class="mb-4"
    />
    <div
      v-else-if="isPending && lastOpenedId !== undefined"
      data-testid="hero-card-skeleton"
      aria-hidden="true"
      class="mb-4 h-45 rounded-3xl bg-card"
    />

    <TagChipsSkeleton v-if="isPending" />
    <TagChips
      v-else-if="games?.length"
      :tags="tags"
      :active-tag-id="activeTagId"
      @select="filterBy"
    />

    <GameListSkeleton v-if="isPending" />

    <LibraryLoadError
      v-else-if="error && !games"
      :error="error"
      @retry="refetch()"
    />

    <LibraryEmpty v-else-if="games?.length === 0" />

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

  <BottomBar>
    <BasePrimaryButton
      v-if="games?.length !== 0"
      :to="searchPath()"
      aria-label="Search"
      icon="i-lucide-search"
      class="absolute -top-5 left-1/2 size-17 -translate-x-1/2 justify-center p-0 ring-6 ring-bg shadow-[0_8px_32px_-4px] shadow-yours/40"
      :ui="{ leadingIcon: 'size-7' }"
    />
  </BottomBar>

  <QuickActionsSheet
    :game="quickActionsGame"
    @close="closeQuickActions"
  />
</template>
