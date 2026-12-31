import type { VueWrapper } from '@vue/test-utils'
import type { VNode } from 'vue'
import { useToast } from '@nuxt/ui/composables'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import App from '@/App.vue'
import StubPage from './fixtures/StubPage.vue'
import { pageMountOptions } from './page-mount-options'
import { routerOn } from './router'

export async function mountInApp(render: () => VNode): Promise<VueWrapper> {
  const page = defineComponent({
    setup() {
      // The toasts live outside the app, so those of an earlier test are still there.
      useToast().clear()
      return render
    },
  })
  const router = await routerOn('/', [
    { path: '/', component: page },
    { path: '/:path(.*)', component: StubPage },
  ])
  const wrapper = mount(App, pageMountOptions(router))
  await flushPromises()
  return wrapper
}

export async function leaveScreen(wrapper: VueWrapper): Promise<void> {
  await wrapper.vm.$router.push('/elsewhere')
  await flushPromises()
}

export function announcedErrors(): (string | undefined)[] {
  return [
    ...document.querySelectorAll('[role="alert"]'),
  ]
    .filter(alert => !alert.closest('[aria-hidden="true"]'))
    .map(alert => alert.textContent?.trim())
}
