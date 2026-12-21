import type { CreateGameRequest, Game } from 'shared'
import type { Mock } from 'vitest'
import { jsonResponse } from './fetch'

function isTaken(games: Game[], name: string): boolean {
  return games.some(game => game.name.toLowerCase() === name.toLowerCase())
}

/**
 * Answers `fetch` like the games API, starting with a Game per name: `GET /api/games`
 * lists them, and `POST /api/games` adds one (201) or rejects a name already taken,
 * ignoring case (409). Validation is left to the real API; this trusts the body.
 */
export function stubGamesApi(fetchMock: Mock<typeof fetch>, names: string[] = []): {
  /** The bodies of every `POST /api/games`, in order. */
  created: CreateGameRequest[]
  /** Adds a Game on the server only, as if from another device, so the app's cached list misses it. */
  addElsewhere: (name: string) => Game
} {
  const games: Game[] = []
  const created: CreateGameRequest[] = []

  function add(name: string, difficulty: number | null = null): Game {
    const game = { id: games.length + 1, name, difficulty }
    games.push(game)
    return game
  }
  names.forEach(name => add(name))

  fetchMock.mockImplementation(async (_input, init) => {
    if (init?.method?.toUpperCase() !== 'POST')
      return jsonResponse(games)

    const body = JSON.parse(String(init.body)) as CreateGameRequest
    created.push(body)
    if (isTaken(games, body.name))
      return jsonResponse({ error: `${body.name} is already in your library` }, 409)
    return jsonResponse(add(body.name, body.difficulty ?? null), 201)
  })

  return {
    created,
    addElsewhere: (name: string) => add(name),
  }
}
