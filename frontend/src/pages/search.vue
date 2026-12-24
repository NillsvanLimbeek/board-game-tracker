<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { useGamesQuery } from '@/api/games'
import { useBackToLibrary } from '@/composables/use-back-to-library'
import { useQuickActions } from '@/composables/use-quick-actions'
import { useSearch } from '@/composables/use-search'
import { useTagFilter } from '@/composables/use-tag-filter'
import { searchGames } from '@/lib/utils/search'

const { data: games, error, isPending, refetch } = useGamesQuery()
const { text, tagId, clear } = useSearch()
const { tags, activeTagId, filteredGames, filterBy } = useTagFilter(games, tagId)
const { item: quickActionsGame, open: openQuickActions, close: closeQuickActions } = useQuickActions(games)
const backToLibrary = useBackToLibrary()

const hasText = computed(() => text.value.trim() !== '')
const hasSearchInUrl = computed(() => hasText.value || tagId.value !== undefined)
const isSearching = computed(() => hasText.value || activeTagId.value !== undefined)
const expansionNames = computed(() => new Map(games.value?.map(({ id, expansions }) => [
  id,
  expansions.map(({ name }) => name),
])))
const results = computed(() => searchGames(filteredGames.value ?? [], text.value, expansionNames.value))

const field = useTemplateRef('field')

// Coming back to earlier results, the keyboard would cover them.
onMounted(() => {
  if (!hasSearchInUrl.value)
    field.value?.focus()
})

function startOver(): void {
  clear()
  field.value?.focus()
}
</script>

<template>
  <main class="px-5 pt-12 pb-8">
    <h1 class="sr-only">
      Search
    </h1>
    <SearchField
      ref="field"
      v-model="text"
      class="mb-3"
      @cancel="backToLibrary"
    />

    <template v-if="isPending">
      <TagChipsSkeleton />
      <GameListSkeleton v-if="hasSearchInUrl" />
    </template>

    <LibraryLoadError
      v-else-if="error && !games"
      :error="error"
      @retry="refetch()"
    />

    <template v-else>
      <TagChips
        :tags="tags"
        :active-tag-id="activeTagId"
        @select="filterBy"
      />
      <template v-if="isSearching">
        <SearchResults
          v-if="results.length > 0"
          :results="results"
          @quick-actions="openQuickActions"
        />
        <SearchNoMatch
          v-else
          @clear="startOver"
        />
      </template>
    </template>
  </main>

  <QuickActionsSheet
    :game="quickActionsGame"
    @close="closeQuickActions"
  />
</template>
