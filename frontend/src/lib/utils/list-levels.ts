import type { EditorNode } from '@/lib/types/markdown'

export function listLevels(node: EditorNode): number {
  const levelsInside = Math.max(0, ...node.children.map(listLevels))
  if (['bulletList', 'orderedList'].includes(node.type.name))
    return levelsInside + 1

  return levelsInside
}
