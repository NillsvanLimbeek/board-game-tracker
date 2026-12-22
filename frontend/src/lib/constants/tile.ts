/**
 * Background classes for a Game's letter tile, one per `--color-tile-*` token in
 * main.css. Written out in full so Tailwind generates them.
 */
export const TILE_COLOR_CLASSES = [
  'bg-tile-green',
  'bg-tile-blue',
  'bg-tile-violet',
  'bg-tile-yellow',
  'bg-tile-orange',
  'bg-tile-pink',
] as const

/** The border and glow in each tile colour, for highlighting a Game. Also written out in full for Tailwind. */
export const TILE_HIGHLIGHT_CLASSES: Record<typeof TILE_COLOR_CLASSES[number], string> = {
  'bg-tile-green': 'border-tile-green shadow-tile-green/40',
  'bg-tile-blue': 'border-tile-blue shadow-tile-blue/40',
  'bg-tile-violet': 'border-tile-violet shadow-tile-violet/40',
  'bg-tile-yellow': 'border-tile-yellow shadow-tile-yellow/40',
  'bg-tile-orange': 'border-tile-orange shadow-tile-orange/40',
  'bg-tile-pink': 'border-tile-pink shadow-tile-pink/40',
}
