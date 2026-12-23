import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { vi } from 'vitest'

/** The input labelled `label`. */
export function field(wrapper: VueWrapper, label: string): Omit<DOMWrapper<HTMLInputElement>, 'exists'> {
  const labelElement = wrapper.findAll('label').find(el => el.text() === label)
  if (!labelElement)
    throw new Error(`No field labelled ${label}`)
  return wrapper.get<HTMLInputElement>(`[id="${labelElement.attributes('for')}"]`)
}

/** Types `value` into the field labelled `label`, then leaves the field. */
export async function fillIn(wrapper: VueWrapper, label: string, value: string): Promise<void> {
  const input = field(wrapper, label)
  await input.setValue(value)
  await input.trigger('blur')
}

/** The error shown for the field labelled `label`, found through its `aria-describedby`. */
export function fieldError(wrapper: VueWrapper, label: string): string | undefined {
  const ids = field(wrapper, label).attributes('aria-describedby')?.split(' ') ?? []
  const error = ids.filter(id => id.endsWith('-error')).map(id => document.getElementById(id)).find(Boolean)
  return error?.textContent?.trim()
}

/** Waits until the field labelled `label` shows an error, and returns it. */
export async function waitForFieldError(wrapper: VueWrapper, label: string): Promise<string> {
  return vi.waitFor(() => {
    const error = fieldError(wrapper, label)
    if (!error)
      throw new Error(`No error for ${label} yet`)
    return error
  })
}

/** Submits the page's form and lets the request and any navigation settle. */
export async function submitForm(wrapper: VueWrapper): Promise<void> {
  await wrapper.get('form').trigger('submit')
  await flushPromises()
}

/** The button whose text or accessible name is `name`. */
export function button(wrapper: VueWrapper | DOMWrapper<Element>, name: string): DOMWrapper<Element> {
  const found = wrapper.findAll('button, a').find(el => el.text() === name || el.attributes('aria-label') === name)
  if (!found)
    throw new Error(`No button named ${name}`)
  return found
}
