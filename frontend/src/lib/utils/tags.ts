import type { Game } from 'contracts'
import type { TagInUse } from '@/lib/types/tags'
import { compareByName } from '@/lib/utils/names'

/** Every Tag that `games` carry, alphabetically, with how many of them carry it. */
export function tagsInUse(games: Game[]): TagInUse[] {
  const byId = new Map<number, TagInUse>()
  for (const tag of games.flatMap(game => game.tags))
    byId.set(tag.id, { ...tag, gameCount: (byId.get(tag.id)?.gameCount ?? 0) + 1 })

  return [
    ...byId.values(),
  ].sort(compareByName)
}
