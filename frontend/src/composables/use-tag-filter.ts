import type { Game } from 'contracts'
import type { ComputedRef, Ref } from 'vue'
import type { TagInUse } from '@/lib/types/tags'
import { computed, ref } from 'vue'
import { tagsInUse } from '@/lib/utils/tags'

/** Pass `chosenTagId` to keep the choice elsewhere, such as in the URL. */
export function useTagFilter(
  games: Readonly<Ref<Game[] | undefined>>,
  chosenTagId: Ref<number | undefined> = ref(),
): {
  tags: ComputedRef<TagInUse[]>
  activeTagId: ComputedRef<number | undefined>
  filteredGames: ComputedRef<Game[] | undefined>
  filterBy: (tagId: number | undefined) => void
} {
  const tags = computed(() => tagsInUse(games.value ?? []))

  // The chosen Tag is gone once no Game carries it any more.
  const activeTagId = computed(() => tags.value.find(({ id }) => id === chosenTagId.value)?.id)

  const filteredGames = computed(() => {
    if (activeTagId.value === undefined)
      return games.value

    return games.value?.filter(game => game.tags.some(({ id }) => id === activeTagId.value))
  })

  function filterBy(tagId: number | undefined): void {
    chosenTagId.value = tagId
  }

  return {
    tags,
    activeTagId,
    filteredGames,
    filterBy,
  }
}
