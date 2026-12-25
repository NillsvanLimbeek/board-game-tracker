/** Whether two names are the same: Game, Tag and Expansion names are unique ignoring case. */
export function isSameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

/** Sorts Games, Tags or Expansions alphabetically by name, ignoring case. */
export function compareByName(a: { name: string }, b: { name: string }): number {
  return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
}

/** The capital letter that stands for a Game, on its tile and coin. */
export function initialOf(name: string): string {
  return name.charAt(0).toUpperCase()
}
