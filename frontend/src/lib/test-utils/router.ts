import type { VueWrapper } from '@vue/test-utils'
import type { Router, RouteRecordRaw } from 'vue-router'
import { flushPromises } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'

/** An in-memory router with `routes`, already on `path`. */
export async function routerOn(path: string, routes: RouteRecordRaw[]): Promise<Router> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes,
  })
  router.push(path)
  await router.isReady()
  return router
}

/** The path and query the mounted app's router is on, once any navigation has settled. */
export async function currentUrl(wrapper: VueWrapper): Promise<string> {
  await flushPromises()
  return wrapper.vm.$router.currentRoute.value.fullPath
}

/** Goes back in the mounted app's history. */
export async function goBack(wrapper: VueWrapper): Promise<void> {
  wrapper.vm.$router.back()
  await flushPromises()
}

/** The path the mounted app's router is on, once any navigation has settled. */
export async function currentPath(wrapper: VueWrapper): Promise<string> {
  await flushPromises()
  return wrapper.vm.$router.currentRoute.value.path
}
