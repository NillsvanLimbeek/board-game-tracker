export function libraryPath(): string {
  return '/'
}

export function searchPath(): string {
  return '/search'
}

export function newGamePath(): string {
  return '/games/new'
}

export function gamePath(gameId: number | string): string {
  return `/games/${gameId}`
}

export function editGamePath(gameId: number | string): string {
  return `${gamePath(gameId)}/edit`
}

export function condensedRulesPath(gameId: number | string): string {
  return `${gamePath(gameId)}/condensed-rules`
}

export function newSectionPath(gameId: number | string): string {
  return `${condensedRulesPath(gameId)}/new`
}

export function arrangeSectionsPath(gameId: number | string): string {
  return `${condensedRulesPath(gameId)}/arrange`
}

export function sectionPath(gameId: number | string, sectionId: number | string): string {
  return `${condensedRulesPath(gameId)}/${sectionId}`
}

export function houseRulesPath(gameId: number | string): string {
  return `${gamePath(gameId)}/house-rules`
}

export function newHouseRulePath(gameId: number | string): string {
  return `${houseRulesPath(gameId)}/new`
}

export function houseRulePath(gameId: number | string, houseRuleId: number | string): string {
  return `${houseRulesPath(gameId)}/${houseRuleId}`
}
