import { TILE_COLOR_CLASSES, TILE_HIGHLIGHT_CLASSES } from '@/lib/constants/tile'

/** Derived from the id alone, so a Game keeps its colour when it's renamed. */
export function tileColorClass(gameId: number): typeof TILE_COLOR_CLASSES[number] {
  return TILE_COLOR_CLASSES[gameId % TILE_COLOR_CLASSES.length]!
}

export function tileHighlightClass(gameId: number): string {
  return TILE_HIGHLIGHT_CLASSES[tileColorClass(gameId)]
}

export function gameAccentStyle(gameId: number): Record<'--color-game', string> {
  const token = tileColorClass(gameId).replace('bg-', '--color-')
  return { '--color-game': `var(${token})` }
}
