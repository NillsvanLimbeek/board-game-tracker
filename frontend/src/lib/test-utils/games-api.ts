import type { CreateGameRequest, Expansion, Game, HouseRule, Section, Tag, UpdateGameRequest } from 'contracts'
import type { Mock } from 'vitest'
import { jsonResponse } from './fetch'

export interface LibraryGame extends CreateGameRequest {
  expansions?: (string | Pick<Expansion, 'name' | 'active'>)[]
  sections?: (Pick<Section, 'heading' | 'text'> & { expansion?: string })[]
  houseRules?: (Pick<HouseRule, 'text' | 'active'> & { section?: string, expansion?: string })[]
}

function isTaken(games: Game[], name: string): boolean {
  return games.some(game => game.name.toLowerCase() === name.toLowerCase())
}

/** Validation is left to the real API; this trusts the body. */
export function stubGamesApi(fetchMock: Mock<typeof fetch>, library: (string | LibraryGame)[] = []): {
  created: CreateGameRequest[]
  updated: UpdateGameRequest[]
  addElsewhere: (name: string) => Game
  deleteElsewhere: (name: string) => void
  failNextUpdate: () => void
  holdUpdates: () => () => void
  failNextDelete: () => void
  holdDeletes: () => () => void
} {
  let games: Game[] = []
  let lastId = 0
  let lastTagId = 0
  let lastExpansionId = 0
  let lastSectionId = 0
  let lastHouseRuleId = 0
  let updateFails = false
  let updatesHeld: Promise<void> | undefined
  let deleteFails = false
  let deletesHeld: Promise<void> | undefined
  const created: CreateGameRequest[] = []
  const updated: UpdateGameRequest[] = []

  function tagNamed(name: string): Tag {
    return games.flatMap(game => game.tags).find(tag => tag.name.toLowerCase() === name.toLowerCase())
      ?? { id: ++lastTagId, name }
  }

  function add({ name, minPlayers = null, maxPlayers = null, difficulty = null, tags = [], expansions = [], sections = [], houseRules = [] }: LibraryGame): Game {
    const addedExpansions = expansions.map((expansion) => {
      if (typeof expansion === 'string')
        return { id: ++lastExpansionId, name: expansion, active: true }

      return { id: ++lastExpansionId, ...expansion }
    })
    const addedSections = sections.map(({ expansion, ...section }) => ({
      id: ++lastSectionId,
      ...section,
      expansionId: addedExpansions.find(({ name }) => name === expansion)?.id ?? null,
    }))
    const game = {
      id: ++lastId,
      name,
      minPlayers,
      maxPlayers,
      difficulty,
      tags: tags.map(tagNamed),
      expansions: addedExpansions,
      sections: addedSections,
      houseRules: houseRules.map(({ section, expansion, ...houseRule }) => ({
        id: ++lastHouseRuleId,
        ...houseRule,
        sectionId: addedSections.find(({ heading }) => heading === section)?.id ?? null,
        expansionId: addedExpansions.find(({ name }) => name === expansion)?.id ?? null,
      })),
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
