import type { EditorToolbarProps } from '@nuxt/ui'

export type Mark = 'strong' | 'em'

export interface MarkedText {
  text: string
  marks: Mark[]
}

export type EditorNode = EditorToolbarProps['editor']['state']['doc']
