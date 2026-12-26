export type Mark = 'strong' | 'em'

export interface MarkedText {
  text: string
  marks: Mark[]
}
