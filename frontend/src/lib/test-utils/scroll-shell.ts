import type { VueWrapper } from '@vue/test-utils'
import type { Router } from 'vue-router'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, useTemplateRef } from 'vue'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import { useScrollRestoration } from '@/composables/use-scroll-restoration'

const Page = defineComponent({
  render: () => h('div', 'page'),
})

const Shell = defineComponent({
  setup() {
    useScrollRestoration(useTemplateRef<HTMLElement>('scroller'))
    return () => h('div', { ref: 'scroller', id: 'scroller' }, h(RouterView))
  },
})

/** Mounts a shell that scrolls `#scroller` with `useScrollRestoration`, on `/` with routes `/a` and `/b`. */
export async function mountScrollShell(): Promise<{ router: Router, wrapper: VueWrapper }> {
  window.history.replaceState(null, '', '/')
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/', component: Page },
      { path: '/a', component: Page },
      { path: '/b', component: Page },
    ],
  })
  router.push('/')
  await router.isReady()
  const wrapper = mount(Shell, {
    attachTo: document.body,
    global: {
      plugins: [router],
    },
  })
  return { router, wrapper }
}

export function scroller(): HTMLElement {
  return document.querySelector<HTMLElement>('#scroller')!
}

/** Goes back in history and waits until the scroll position has been restored. */
export async function back(router: Router): Promise<void> {
  router.back()
  await new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }))
  await flushPromises()
  await nextTick()
}
