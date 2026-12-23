import type { ComponentMountingOptions, VueWrapper } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import BasePrimaryButton from '@/components/base-primary-button/BasePrimaryButton.vue'
import StubPage from './fixtures/StubPage.vue'

/** Mounts the yellow button with `options`, such as `attrs` and `slots`. */
export function mountBasePrimaryButton(options: Pick<ComponentMountingOptions<typeof BasePrimaryButton>, 'attrs' | 'slots'>): VueWrapper {
  return mount(BasePrimaryButton, {
    ...options,
    global: {
      plugins: [
        ui,
        createRouter({
          history: createMemoryHistory(),
          routes: [
            { path: '/:path(.*)', component: StubPage },
          ],
        }),
      ],
    },
  })
}
