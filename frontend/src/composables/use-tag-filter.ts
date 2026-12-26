import type { Game } from 'contracts'
import type { ComputedRef, Ref } from 'vue'
import type { TagInUse } from '@/lib/types/tags'
import { computed, ref } from 'vue'
import { tagsInUse } from '@/lib/utils/tags'

/**
 * Filters `games` by at most one Tag, falling back to every Game when no Game carries it.
 * Pass `chosenTagId` to keep the choice elsewhere, such as in the URL.
 */
export function useTagFilter(
  games: Readonly<Ref<Game[] | undefined>>,
  chosenTagId: Ref<number | undefined> = ref(),
): {
  /** Every Tag in use, counted over all Games whatever the filter. */
  tags: ComputedRef<TagInUse[]>
  /** The Tag filtered by; undefined while every Game is shown. */
  activeTagId: ComputedRef<number | undefined>
  /** The Games carrying the active Tag; undefined until the Games have loaded. */
  filteredGames: ComputedRef<Game[] | undefined>
  /** Filters by the Tag with this id, or shows every Game when undefined. */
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
