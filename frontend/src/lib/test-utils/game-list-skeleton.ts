import type { DOMWrapper, VueWrapper } from '@vue/test-utils'

/** The placeholder rows standing in for the Game list. */
export function skeletonRows(wrapper: VueWrapper): DOMWrapper<Element>[] {
  return wrapper.findAll('[data-testid="game-row-skeleton"]')
}

/** What assistive tech reads in each busy region: its text outside `aria-hidden` elements. */
export function busyLabels(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[aria-busy="true"]').map((region) => {
    const copy = region.element.cloneNode(true) as Element
    copy.querySelectorAll('[aria-hidden="true"]').forEach(hidden => hidden.remove())
    return copy.textContent.trim()
  })
}
