import type { VueWrapper } from '@vue/test-utils'
import { DOMWrapper, flushPromises } from '@vue/test-utils'
import { button } from './form'

/** The open quick actions sheet, or undefined while it's closed. It's teleported out of the page. */
export function quickActionsSheet(): DOMWrapper<Element> | undefined {
  const sheet = document.querySelector('[role="dialog"][data-state="open"]')
  if (sheet)
    return new DOMWrapper(sheet)

  return undefined
}

/** The open quick actions sheet; throws while it's closed. */
export function openSheet(): DOMWrapper<Element> {
  const sheet = quickActionsSheet()
  if (!sheet)
    throw new Error('The quick actions sheet is closed')
  return sheet
}

/** Opens the quick actions of the Game called `name` with its row's "⋯" button. */
export async function openQuickActions(wrapper: VueWrapper, name: string): Promise<void> {
  await button(wrapper, `Quick actions for ${name}`).trigger('click')
  await flushPromises()
}

/** The buttons in the open sheet's current view, in order. The sheet's other view is there too, but invisible. */
function shownButtons(): DOMWrapper<Element>[] {
  return openSheet().findAll('button').filter(el => !el.element.closest('.invisible'))
}

/** The button called `name` in the open sheet's current view. */
export function sheetButton(name: string): DOMWrapper<Element> {
  const found = shownButtons().find(el => el.text() === name)
  if (!found)
    throw new Error(`No button named ${name} in the sheet's current view`)
  return found
}

/** The title of the open sheet, as screen readers announce it. */
export function sheetTitle(): string {
  return openSheet().get('[data-slot="title"]').text()
}

/** Clicks the button called `name` in the sheet's current view. */
export async function clickInSheet(name: string): Promise<void> {
  await sheetButton(name).trigger('click')
  await flushPromises()
}

/** Asks to delete the Game called `name` and confirms it, without waiting for the answer. */
export async function deleteGame(wrapper: VueWrapper, name: string): Promise<void> {
  await openQuickActions(wrapper, name)
  await clickInSheet('Delete game')
  await clickInSheet('Delete game')
}

/** Presses Escape, wherever the focus is. */
export async function pressEscape(): Promise<void> {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
}

/** The labels of the buttons in the open sheet's current view, in order. */
export function sheetButtons(): string[] {
  return shownButtons().map(el => el.text())
}
