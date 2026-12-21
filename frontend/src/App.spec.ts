import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { mountApp } from '@/lib/test-utils/mount-app'

describe('app shell', () => {
  let wrapper: VueWrapper | undefined

  afterEach(() => {
    wrapper?.unmount()
    wrapper = undefined
    document.body.innerHTML = ''
  })

  it('renders routes inside the app column', async () => {
    wrapper = await mountApp()
    await flushPromises()

    const column = document.querySelector('[data-app-column]')
    expect(column).not.toBeNull()
    expect(column?.querySelector('[data-app-content] [data-testid="page"]')).not.toBeNull()
  })

  it('teleports overlays into the app column instead of the body', async () => {
    wrapper = await mountApp()
    await flushPromises()

    const modalBody = document.querySelector('[data-testid="modal-body"]')
    expect(modalBody).not.toBeNull()
    expect(modalBody?.closest('[data-app-column]')).not.toBeNull()
  })

  it('sizes modals against the column, not the window', async () => {
    wrapper = await mountApp()
    await flushPromises()

    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog!.className).toContain('w-[calc(100%-2rem)]')
    expect(dialog!.className).not.toContain('100vw')
  })
})
