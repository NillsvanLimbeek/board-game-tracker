import type { VueWrapper } from '@vue/test-utils'
import type { Router } from 'vue-router'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, useTemplateRef } from 'vue'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import { useScrollRestoration } from '../use-scroll-restoration'

const Page = defineComponent({
  render: () => h('div', 'page'),
})

const Shell = defineComponent({
  setup() {
    useScrollRestoration(useTemplateRef<HTMLElement>('scroller'))
    return () => h('div', { ref: 'scroller', id: 'scroller' }, h(RouterView))
  },
})

let router: Router
let wrapper: VueWrapper | undefined

function scroller() {
  return document.querySelector<HTMLElement>('#scroller')!
}

async function back() {
  router.back()
  await new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }))
  await flushPromises()
  await nextTick()
}

beforeEach(async () => {
  window.history.replaceState(null, '', '/')
  router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/', component: Page },
      { path: '/a', component: Page },
      { path: '/b', component: Page },
    ],
  })
  router.push('/')
  await router.isReady()
  wrapper = mount(Shell, {
    attachTo: document.body,
    global: {
      plugins: [router],
    },
  })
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

    await back()
    expect(scroller().scrollTop).toBe(250)

    await back()
    expect(scroller().scrollTop).toBe(400)
  })
})
