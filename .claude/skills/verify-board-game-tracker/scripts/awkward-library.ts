// The Library behind `--awkward`, added through the API so it only holds what the app accepts.
// The ids below count from 1 in the order of these lists, as features/README.md describes them.

interface AwkwardSection {
  heading: string
  text: string
  expansion?: string
}

interface AwkwardHouseRule {
  text: string
  section?: string
  expansion?: string
  off?: boolean
}

interface AwkwardGame {
  name: string
  minPlayers?: number
  maxPlayers?: number
  difficulty?: number
  tags?: string[]
  expansions?: { name: string, off?: boolean }[]
  sections?: AwkwardSection[]
  houseRules?: AwkwardHouseRule[]
}

interface Created {
  id: number
}

const LONG_EXPANSION = 'The Lost Legion Expansion with Every Promo Card, Miniature and Scenario Ever Printed'
const UNBROKEN_EXPANSION = 'Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaftserweiterung'

// The lists are written the way the editor saves them (`toMarkdown`), nested with a blank line in between.
const DEEP_LIST = Array.from({ length: 11 }, (_, level) => `${'  '.repeat(level)}- Level ${level + 1}`).join('\n\n')
const LIST_UNDER_EMPTY_STEP = '1. Draw\n2. Choose one\n3. 1. Pay 1 food\n4. Discard'
const LIST_UNDER_EMPTY_BULLET = '- Draw\n- Choose one\n- - Pay 1 food\n- Discard'

const AWKWARD_GAMES: AwkwardGame[] = [
  {
    name: 'Spirit Island',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 4.07,
    tags: ['Co-op', 'Only when everybody has the whole evening and the next morning off'],
    expansions: [
      { name: 'Jagged Earth' },
      { name: 'Jagged Earth 2', off: true },
      { name: LONG_EXPANSION },
      { name: UNBROKEN_EXPANSION },
      { name: 'Feather & Flame', off: true },
    ],
    sections: [
      { heading: 'Setup', text: 'Deal **4 cards** each.\n\n*Leave the rest in the box.*' },
      { heading: 'Scoring', text: 'Count the blighted lands.', expansion: LONG_EXPANSION },
      { heading: 'Combat and movement', text: 'Move first, then fight.', expansion: UNBROKEN_EXPANSION },
      { heading: 'Events', text: 'Draw one each round.', expansion: 'Jagged Earth' },
      { heading: 'Extra board', text: 'Place it next to the coast.', expansion: 'Jagged Earth 2' },
      { heading: 'Deep list', text: DEEP_LIST },
      { heading: 'Empty step', text: LIST_UNDER_EMPTY_STEP },
      { heading: 'Empty bullet', text: LIST_UNDER_EMPTY_BULLET },
      { heading: 'What happens when the invaders run out of cards before the last spirit is destroyed', text: '' },
    ],
    houseRules: [
      { text: 'No snacks on the board.' },
      { text: 'Play with open hands.', off: true },
      { text: 'Skip the second board.', expansion: 'Jagged Earth 2' },
      { text: 'Start with five cards.', section: 'Setup' },
      { text: 'Shuffle the events twice.', section: 'Setup', expansion: 'Jagged Earth' },
      { text: 'The extra board is always in play.', section: 'Extra board' },
      {
        text: 'Count blight double.',
        section: 'Scoring',
        expansion: LONG_EXPANSION,
        off: true,
      },
      { text: DEEP_LIST },
      { text: LIST_UNDER_EMPTY_STEP, section: 'Empty step' },
    ],
  },
  {
    name: 'Everdell',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 2.82,
    tags: ['Co-op'],
    expansions: [
      { name: 'Pearlbrook', off: true },
      { name: 'Pearlbrook Deluxe', off: true },
    ],
    sections: [
      { heading: 'Pearls', text: 'Visit the river once.', expansion: 'Pearlbrook' },
      { heading: 'Deluxe pearls', text: '', expansion: 'Pearlbrook Deluxe' },
    ],
    houseRules: [
      { text: 'Two visits are fine too.', section: 'Pearls' },
    ],
  },
  { name: 'Mage Knight: Ultimate Edition — with every expansion in the box' },
  {
    name: 'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz',
    minPlayers: 2,
    maxPlayers: 2,
  },
]

async function send(method: string, url: string, body: unknown): Promise<Created> {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok)
    throw new Error(`${method} ${url} answered ${response.status} to ${JSON.stringify(body)}: ${await response.text()}`)

  return response.json()
}

function idOf(ids: Map<string, number>, name: string | undefined): number | null {
  if (name === undefined)
    return null

  const id = ids.get(name)
  if (id === undefined)
    throw new Error(`The awkward Library has no "${name}" in this Game`)
  return id
}

async function addGame(api: string, game: AwkwardGame): Promise<void> {
  const { expansions = [], sections = [], houseRules = [], ...fields } = game
  const { id } = await send('POST', api, fields)
  const expansionIds = new Map<string, number>()
  const sectionIds = new Map<string, number>()

  for (const { name, off } of expansions) {
    const expansion = await send('POST', `${api}/${id}/expansions`, { name })
    expansionIds.set(name, expansion.id)
    if (off)
      await send('PATCH', `${api}/${id}/expansions/${expansion.id}`, { active: false })
  }
  for (const { heading, text, expansion } of sections) {
    const section = await send('POST', `${api}/${id}/sections`, {
      heading,
      text,
      expansionId: idOf(expansionIds, expansion),
    })
    sectionIds.set(heading, section.id)
  }
  for (const { text, section, expansion, off } of houseRules) {
    const houseRule = await send('POST', `${api}/${id}/house-rules`, {
      text,
      sectionId: idOf(sectionIds, section),
      expansionId: idOf(expansionIds, expansion),
    })
    if (off)
      await send('PATCH', `${api}/${id}/house-rules/${houseRule.id}`, { active: false })
  }
}

/** Expects an empty Library. */
export async function addAwkwardGames(url: string): Promise<number> {
  for (const game of AWKWARD_GAMES)
    await addGame(`${url}/api/games`, game)
  return AWKWARD_GAMES.length
}
