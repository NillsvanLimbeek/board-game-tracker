import { TILE_COLOR_CLASSES, TILE_HIGHLIGHT_CLASSES } from '@/lib/constants/tile'

/**
 * The tile background class for a Game. Derived from the id alone, so a Game keeps its
 * colour when it's renamed, and nothing needs storing.
 */
export function tileColorClass(gameId: number): typeof TILE_COLOR_CLASSES[number] {
  return TILE_COLOR_CLASSES[gameId % TILE_COLOR_CLASSES.length]!
}

/** The border and glow classes that highlight a Game in its tile colour. */
export function tileHighlightClass(gameId: number): string {
  return TILE_HIGHLIGHT_CLASSES[tileColorClass(gameId)]
}
