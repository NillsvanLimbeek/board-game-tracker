import type { CreateGameRequest, Game, Section, Tag, UpdateGameRequest } from 'contracts'
import type { Mock } from 'vitest'
import { jsonResponse } from './fetch'

export interface LibraryGame extends CreateGameRequest {
  expansions?: string[]
  sections?: Pick<Section, 'heading' | 'text'>[]
}

function isTaken(games: Game[], name: string): boolean {
  return games.some(game => game.name.toLowerCase() === name.toLowerCase())
}

/**
 * Answers `fetch` like the games API, starting with `library`: a Game per name or request body,
 * which can also have Expansions, by name, and Sections.
 * Validation is left to the real API; this trusts the body.
 */
export function stubGamesApi(fetchMock: Mock<typeof fetch>, library: (string | LibraryGame)[] = []): {
  /** The bodies of every `POST /api/games`, in order. */
  created: CreateGameRequest[]
  /** The bodies of every `PUT /api/games/:id`, in order. */
  updated: UpdateGameRequest[]
  /** Adds a Game on the server only, as if from another device, so the app's cached list misses it. */
  addElsewhere: (name: string) => Game
  /** Deletes a Game on the server only, as if from another device, so the app still lists it. */
  deleteElsewhere: (name: string) => void
  /** Makes the next `PUT` fail with a 500, leaving the Game as it was. */
  failNextUpdate: () => void
  /** Keeps every `PUT` from being answered until the returned function is called. */
  holdUpdates: () => () => void
  /** Makes the next `DELETE` fail with a 500, leaving the Game in place. */
  failNextDelete: () => void
  /** Keeps every `DELETE` from being answered until the returned function is called. */
  holdDeletes: () => () => void
} {
  let games: Game[] = []
  let lastId = 0
  let lastTagId = 0
  let lastExpansionId = 0
  let lastSectionId = 0
  let updateFails = false
  let updatesHeld: Promise<void> | undefined
  let deleteFails = false
  let deletesHeld: Promise<void> | undefined
  const created: CreateGameRequest[] = []
  const updated: UpdateGameRequest[] = []

  /** The Tag called `name`, as long as a Game still carries it, or else a new one. */
  function tagNamed(name: string): Tag {
    return games.flatMap(game => game.tags).find(tag => tag.name.toLowerCase() === name.toLowerCase())
      ?? { id: ++lastTagId, name }
  }

  function add({ name, difficulty = null, tags = [], expansions = [], sections = [] }: LibraryGame): Game {
    const game = {
      id: ++lastId,
      name,
      difficulty,
      tags: tags.map(tagNamed),
      expansions: expansions.map(name => ({ id: ++lastExpansionId, name, active: true })),
      sections: sections.map(section => ({ id: ++lastSectionId, ...section })),
    }
    games.push(game)
    return game
  }
  library.forEach((game) => {
    if (typeof game === 'string')
      add({ name: game })
    else
      add(game)
  })

  async function answerUpdate(id: number, body: UpdateGameRequest): Promise<Response> {
    updated.push(body)
    await updatesHeld
    if (updateFails) {
      updateFails = false
      return jsonResponse({ error: 'Internal server error' }, 500)
    }
    if (isTaken(games.filter(game => game.id !== id), body.name))
      return jsonResponse({ error: `${body.name} is already in your library` }, 409)
    const existingGame = games.find(game => game.id === id)
    if (!existingGame)
      return jsonResponse({ error: 'This Game does not exist' }, 404)
    const game = {
      ...existingGame,
      ...body,
      id,
      tags: body.tags.map(tagNamed),
    }
    games = games.map((existing) => {
      if (existing.id === id)
        return game

      return existing
    })
    return jsonResponse(game)
  }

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
    const idInUrl = Number(String(input).split('/').at(-1))
    if (method === 'DELETE')
      return answerDelete(idInUrl)
    if (method === 'PUT')
      return answerUpdate(idInUrl, JSON.parse(String(init?.body)) as UpdateGameRequest)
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
    updated,
    addElsewhere: (name: string) => add({ name }),
    deleteElsewhere: (name: string) => {
      games = games.filter(game => game.name !== name)
    },
    failNextUpdate: () => {
      updateFails = true
    },
    holdUpdates: () => {
      const { promise, resolve } = Promise.withResolvers<void>()
      updatesHeld = promise
      return resolve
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
