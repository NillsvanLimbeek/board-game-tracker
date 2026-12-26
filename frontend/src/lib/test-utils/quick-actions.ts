import type { VueWrapper } from '@vue/test-utils'
import { DOMWrapper, flushPromises } from '@vue/test-utils'
import { button } from './form'

/** The sheet is teleported out of the page, so it isn't in the wrapper. */
export function quickActionsSheet(): DOMWrapper<Element> | undefined {
  const sheet = document.querySelector('[role="dialog"][data-state="open"]')
  if (sheet)
    return new DOMWrapper(sheet)

  return undefined
}

export function openSheet(): DOMWrapper<Element> {
  const sheet = quickActionsSheet()
  if (!sheet)
    throw new Error('The quick actions sheet is closed')
  return sheet
}

export async function openQuickActions(wrapper: VueWrapper, name: string): Promise<void> {
  await button(wrapper, `Quick actions for ${name}`).trigger('click')
  await flushPromises()
}

/** The sheet's other view is in the DOM too, but invisible. */
function shownButtons(): DOMWrapper<Element>[] {
  return openSheet().findAll('button').filter(el => !el.element.closest('.invisible'))
}

export function sheetButton(name: string): DOMWrapper<Element> {
  const found = shownButtons().find(el => el.text() === name)
  if (!found)
    throw new Error(`No button named ${name} in the sheet's current view`)
  return found
}

export function sheetTitle(): string {
  return openSheet().get('[data-slot="title"]').text()
}

export async function clickInSheet(name: string): Promise<void> {
  await sheetButton(name).trigger('click')
  await flushPromises()
}

export async function deleteGame(wrapper: VueWrapper, name: string): Promise<void> {
  await openQuickActions(wrapper, name)
  await clickInSheet('Delete game')
  await clickInSheet('Delete game')
}

export async function pressEscape(): Promise<void> {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
}

export function sheetButtons(): string[] {
  return shownButtons().map(el => el.text())
}
