import type { VueWrapper } from '@vue/test-utils'
import type { Router } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { back, mountScrollShell, scroller } from '@/lib/test-utils/scroll-shell'

let router: Router
let wrapper: VueWrapper | undefined

beforeEach(async () => {
  ({ router, wrapper } = await mountScrollShell())
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

describe('useScrollRestoration', () => {
  it('scrolls the new page to the top on a push navigation', async () => {
    scroller().scrollTop = 400

    await router.push('/a')
    await nextTick()

    expect(scroller().scrollTop).toBe(0)
  })

  it('restores the previous scroll position when going back', async () => {
    scroller().scrollTop = 400
    await router.push('/a')
    await nextTick()
    scroller().scrollTop = 250
    await router.push('/b')
    await nextTick()

    await back(router)
    expect(scroller().scrollTop).toBe(250)

    await back(router)
    expect(scroller().scrollTop).toBe(400)
  })

  it('starts at the top on going back to a page that was only put into the history', async () => {
    await router.push('/a')
    await nextTick()
    scroller().scrollTop = 250
    await back(router)

    router.options.history.push('/a')
    await router.push('/b')
    await nextTick()
    await back(router)

    expect(router.currentRoute.value.path).toBe('/a')
    expect(scroller().scrollTop).toBe(0)
  })

  it('leaves the scroll position alone when only the query changes', async () => {
    scroller().scrollTop = 400

    await router.push('/?sheet=1')
    await nextTick()
    expect(scroller().scrollTop).toBe(400)

    await back(router)
    expect(scroller().scrollTop).toBe(400)
  })
})
