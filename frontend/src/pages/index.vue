<script setup lang="ts">
import { computed } from 'vue'
import { useGamesQuery } from '@/api/games'
import { useQuickActions } from '@/composables/use-quick-actions'
import { useTagFilter } from '@/composables/use-tag-filter'
import { lastOpenedGameId } from '@/lib/utils/last-opened'
import { compareByName } from '@/lib/utils/names'

const { data: games, error, isPending, refetch } = useGamesQuery()
const { tags, activeTagId, filteredGames, filterBy } = useTagFilter(games)
const { item: quickActionsGame, open: openQuickActions, close: closeQuickActions } = useQuickActions(games)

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
    <HeroCardSkeleton
      v-else-if="isPending && lastOpenedId !== undefined"
      class="mb-4"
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
    <SearchButton v-if="games?.length !== 0" />
  </BottomBar>

  <QuickActionsSheet
    :game="quickActionsGame"
    @close="closeQuickActions"
  />
</template>
