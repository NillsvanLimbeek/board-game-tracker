import type { CreateGameRequest, Game, Tag } from 'shared'
import type { Mock } from 'vitest'
import { jsonResponse } from './fetch'

function isTaken(games: Game[], name: string): boolean {
  return games.some(game => game.name.toLowerCase() === name.toLowerCase())
}

/**
 * Answers `fetch` like the games API, starting with `library`, a Game per name or request
 * body: `GET /api/games` lists them, and `POST /api/games` adds one (201) or rejects a name
 * already taken, ignoring case (409). Tags are matched by name, ignoring case, or created.
 * Validation is left to the real API; this trusts the body.
 * `DELETE /api/games/:id` deletes one (204), or answers 404 when it doesn't exist.
 */
export function stubGamesApi(fetchMock: Mock<typeof fetch>, library: (string | CreateGameRequest)[] = []): {
  /** The bodies of every `POST /api/games`, in order. */
  created: CreateGameRequest[]
  /** Adds a Game on the server only, as if from another device, so the app's cached list misses it. */
  addElsewhere: (name: string) => Game
  /** Deletes a Game on the server only, as if from another device, so the app still lists it. */
  deleteElsewhere: (name: string) => void
  /** Makes the next `DELETE` fail with a 500, leaving the Game in place. */
  failNextDelete: () => void
  /** Keeps every `DELETE` from being answered until the returned function is called. */
  holdDeletes: () => () => void
} {
  let games: Game[] = []
  let lastId = 0
  let lastTagId = 0
  let deleteFails = false
  let deletesHeld: Promise<void> | undefined
  const created: CreateGameRequest[] = []

  /** The Tag called `name`, as long as a Game still carries it, or else a new one. */
  function tagNamed(name: string): Tag {
    return games.flatMap(game => game.tags).find(tag => tag.name.toLowerCase() === name.toLowerCase())
      ?? { id: ++lastTagId, name }
  }

  function add({ name, difficulty = null, tags = [] }: CreateGameRequest): Game {
    const game = {
      id: ++lastId,
      name,
      difficulty,
      tags: tags.map(tagNamed),
    }
    games.push(game)
    return game
  }
  library.forEach(game => add(typeof game === 'string'
    ? { name: game }
    : game))

  async function answerDelete(id: number): Promise<Response> {
    await deletesHeld
    if (deleteFails) {
      deleteFails = false
      return jsonResponse({ error: 'Internal server error' }, 500)
    }
    if (!games.some(game => game.id === id))
      return jsonResponse({ error: 'This Game does not exist' }, 404)
    games = games.filter(game => game.id !== id)
    return new Response(null, { status: 204 })
  }

  fetchMock.mockImplementation(async (input, init) => {
    const method = init?.method?.toUpperCase()
    if (method === 'DELETE')
      return answerDelete(Number(String(input).split('/').at(-1)))
    if (!init || method !== 'POST')
      return jsonResponse(games)

    const body = JSON.parse(String(init.body)) as CreateGameRequest
    created.push(body)
    if (isTaken(games, body.name))
      return jsonResponse({ error: `${body.name} is already in your library` }, 409)
    return jsonResponse(add(body), 201)
  })

  return {
    created,
    addElsewhere: (name: string) => add({ name }),
    deleteElsewhere: (name: string) => {
      games = games.filter(game => game.name !== name)
    },
    failNextDelete: () => {
      deleteFails = true
    },
    holdDeletes: () => {
      const { promise, resolve } = Promise.withResolvers<void>()
      deletesHeld = promise
      return resolve
    },
  }
}
