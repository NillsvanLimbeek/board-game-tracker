import type { VueWrapper } from '@vue/test-utils'
import type { Router, RouteRecordRaw } from 'vue-router'
import { flushPromises } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'

export async function routerOn(path: string, routes: RouteRecordRaw[]): Promise<Router> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes,
  })
  router.push(path)
  await router.isReady()
  return router
}

export async function currentUrl(wrapper: VueWrapper): Promise<string> {
  await flushPromises()
  return wrapper.vm.$router.currentRoute.value.fullPath
}

export async function goTo(wrapper: VueWrapper, path: string): Promise<void> {
  await wrapper.vm.$router.push(path)
  await flushPromises()
}

export async function goBack(wrapper: VueWrapper): Promise<void> {
  wrapper.vm.$router.back()
  await flushPromises()
}

export async function currentPath(wrapper: VueWrapper): Promise<string> {
  await flushPromises()
  return wrapper.vm.$router.currentRoute.value.path
}
