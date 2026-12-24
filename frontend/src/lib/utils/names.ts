/** Whether two names are the same: Game, Tag and Expansion names are unique ignoring case. */
export function isSameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

/** Sorts names alphabetically, ignoring case. */
export function compareNames(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: 'base' })
}

/** Sorts Games or Tags alphabetically by name, ignoring case. */
export function compareByName(a: { name: string }, b: { name: string }): number {
  return compareNames(a.name, b.name)
}

/** The capital letter that stands for a Game, on its tile and coin. */
export function initialOf(name: string): string {
  return name.charAt(0).toUpperCase()
}
