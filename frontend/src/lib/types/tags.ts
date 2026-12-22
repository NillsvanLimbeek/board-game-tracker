import type { Tag } from 'shared'

/** A Tag with the number of Games in the Library carrying it. */
export interface TagInUse extends Tag {
  gameCount: number
}
