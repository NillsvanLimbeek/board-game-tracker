import { useGamesQuery } from '@/api/games'
import { runWithQueryClient } from './run-with-query-client'

export function mountGamesQuery(): ReturnType<typeof useGamesQuery> {
  return runWithQueryClient(useGamesQuery)
}
