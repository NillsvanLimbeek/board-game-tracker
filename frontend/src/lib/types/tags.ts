import type { Tag } from 'contracts'

export interface TagInUse extends Tag {
  gameCount: number
}
