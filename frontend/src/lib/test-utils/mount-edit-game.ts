import type { VueWrapper } from '@vue/test-utils'
import { button } from './form'
import { waitForTitle } from './game-page'
import { mountPages } from './mount-pages'
import { clickInSheet, openQuickActions } from './quick-actions'

/** Opens the edit page of the Game called `name` from its quick actions on the dashboard. Stub the API first. */
export async function editFromDashboard(name: string): Promise<VueWrapper> {
  const wrapper = await mountPages('/')
  await openQuickActions(wrapper, name)
  await clickInSheet('Edit game')
  await waitForTitle(wrapper, 'Edit game')
  return wrapper
}

/** Opens the edit page of the Game with this id directly, as from a bookmark. Stub the API first. */
export async function openEditPage(id: number): Promise<VueWrapper> {
  const wrapper = await mountPages(`/games/${id}/edit`)
  await waitForTitle(wrapper, 'Edit game')
  return wrapper
}

export function canSave(wrapper: VueWrapper): boolean {
  return button(wrapper, 'Save').attributes('disabled') === undefined
}

/** The Tags picked in the form, in order. */
export function pickedTags(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="picked-tag"]').map(tag => tag.text())
}
