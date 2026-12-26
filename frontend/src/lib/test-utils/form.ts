import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { vi } from 'vitest'

export function field(wrapper: VueWrapper, label: string): Omit<DOMWrapper<HTMLInputElement>, 'exists'> {
  const labelElement = wrapper.findAll('label').find(el => el.text() === label)
  if (!labelElement)
    throw new Error(`No field labelled ${label}`)
  return wrapper.get<HTMLInputElement>(`[id="${labelElement.attributes('for')}"]`)
}

export async function fillIn(wrapper: VueWrapper, label: string, value: string): Promise<void> {
  const input = field(wrapper, label)
  await input.setValue(value)
  await input.trigger('blur')
}

export function fieldError(wrapper: VueWrapper, label: string): string | undefined {
  const ids = field(wrapper, label).attributes('aria-describedby')?.split(' ') ?? []
  const error = ids.filter(id => id.endsWith('-error')).map(id => document.getElementById(id)).find(Boolean)
  return error?.textContent?.trim()
}

export async function waitForFieldError(wrapper: VueWrapper, label: string): Promise<string> {
  return vi.waitFor(() => {
    const error = fieldError(wrapper, label)
    if (!error)
      throw new Error(`No error for ${label} yet`)
    return error
  })
}

export async function submitForm(wrapper: VueWrapper): Promise<void> {
  await wrapper.get('form').trigger('submit')
  await flushPromises()
}

export function button(wrapper: VueWrapper | DOMWrapper<Element>, name: string): DOMWrapper<Element> {
  const found = wrapper.findAll('button, a').find(el => el.text() === name || el.attributes('aria-label') === name)
  if (!found)
    throw new Error(`No button named ${name}`)
  return found
}
