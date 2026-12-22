import { TILE_COLOR_CLASSES, TILE_HIGHLIGHT_CLASSES } from '@/lib/constants/tile'

/** 32-bit FNV-1a: a small, stable string hash. */
function hash(text: string): number {
  let value = 0x811C9DC5
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i)
    value = Math.imul(value, 0x01000193)
  }
  return value >>> 0
}

/**
 * The tile background class for a Game. Derived from the name alone, ignoring case
 * (as Game names are unique ignoring case), so a Game keeps its colour and nothing
 * needs storing.
 */
export function tileColorClass(gameName: string): typeof TILE_COLOR_CLASSES[number] {
  return TILE_COLOR_CLASSES[hash(gameName.trim().toLowerCase()) % TILE_COLOR_CLASSES.length]!
}

/** The border and glow classes that highlight a Game in its tile colour. */
export function tileHighlightClass(gameName: string): string {
  return TILE_HIGHLIGHT_CLASSES[tileColorClass(gameName)]
}
