import type { Section } from 'contracts'
import type { Ref } from 'vue'
import { useSortable } from '@vueuse/integrations/useSortable'
import Sortable from 'sortablejs'
import { ref } from 'vue'
import { LIFTED_ROW_CLASS } from '@/lib/constants/arrange-sections'

// The lifted row is SortableJS's copy of the row, which Vue doesn't update.
function showPosition(index: number): void {
  const position = Sortable.ghost?.querySelector('[data-position]')
  if (position)
    position.textContent = `Moving to position ${index + 1}`
}

export function useDragToReorder({ list, sections, reorder }: {
  list: Readonly<Ref<HTMLElement | null>>
  sections: Ref<Section[]>
  reorder: (from: number, to: number) => void
}): {
  draggedId: Ref<number | undefined>
} {
  const draggedId = ref<number>()
  let nodeAfterDragged: Node | null = null

  useSortable(list, sections, {
    handle: '[data-handle]',
    animation: 150,
    // The browser's own dragging can't style the lifted row, and doesn't work by touch.
    forceFallback: true,
    fallbackClass: LIFTED_ROW_CLASS,
    scrollSensitivity: 80,
    onStart: ({ item, oldIndex }) => {
      nodeAfterDragged = item.nextSibling
      draggedId.value = sections.value[oldIndex!]?.id
      showPosition(oldIndex!)
    },
    onChange: ({ newIndex }) => showPosition(newIndex!),
    // Not VueUse's own update, which leaves the row where Vue can't track it when it's dropped in its old place.
    onUpdate: () => {},
    onEnd: ({ from, item, oldIndex, newIndex }) => {
      from.insertBefore(item, nodeAfterDragged)
      reorder(oldIndex!, newIndex!)
      draggedId.value = undefined
      // SortableJS swallows the click after a drag. By touch there may not be one, and it would swallow the next tap.
      document.dispatchEvent(new MouseEvent('click'))
    },
  })

  return { draggedId }
}
