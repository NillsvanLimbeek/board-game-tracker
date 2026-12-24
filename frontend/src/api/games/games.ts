import type { UndefinedInitialQueryOptionsWithDataTag, UseQueryReturnType } from '@tanstack/vue-query'
import type { CreateGameRequest, CreateGameResponse, ListGamesResponse, UpdateGameRequest, UpdateGameResponse } from 'contracts'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { queryOptions, useQuery } from '@tanstack/vue-query'
import { del, get, post, put } from '@/api/client'
import { useLibraryMutation } from '@/api/use-library-mutation'
import { GAMES_QUERY_KEY } from '@/lib/constants/query'
import { changeGame } from '@/lib/utils/games'
import { ignoreNotFound } from '@/lib/utils/ignore-not-found'

export function gamesQuery(): UndefinedInitialQueryOptionsWithDataTag<ListGamesResponse, Error, ListGamesResponse, typeof GAMES_QUERY_KEY> {
  return queryOptions({
    queryKey: GAMES_QUERY_KEY,
    queryFn: () => get('/api/games'),
    // Fail without a connection, instead of showing the Library as loading until there is one.
    networkMode: 'always',
    // 'always' turns this off by default.
    refetchOnReconnect: true,
  })
}

export function useGamesQuery(): UseQueryReturnType<ListGamesResponse, Error> {
  return useQuery(gamesQuery())
}

/** Adds a Game with `POST /api/games`. */
export function useCreateGameMutation(): LibraryMutation<CreateGameResponse, CreateGameRequest> {
  return useLibraryMutation({
    mutationFn: body => post('/api/games', body),
    updateGames: (games, created) => [
      ...games.filter(({ id }) => id !== created.id),
      created,
    ],
  })
}

/** Replaces the fields of the Game with this id with `PUT /api/games/:id`. */
export function useUpdateGameMutation(): LibraryMutation<UpdateGameResponse, { id: number, fields: UpdateGameRequest }> {
  return useLibraryMutation({
    mutationFn: ({ id, fields }) => put(`/api/games/${id}`, fields),
    updateGames: (games, updated) => changeGame(games, updated.id, () => updated),
  })
}

/** Deletes a Game by id with `DELETE /api/games/:id`. */
export function useDeleteGameMutation(): LibraryMutation<void, number> {
  return useLibraryMutation({
    mutationFn: id => ignoreNotFound(del(`/api/games/${id}`)),
    updateGames: (games, _data, id) => games.filter(game => game.id !== id),
  })
}
