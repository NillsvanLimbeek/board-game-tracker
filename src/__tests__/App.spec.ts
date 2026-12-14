import ui from '@nuxt/ui/vue-plugin'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import IndexPage from '../pages/index.vue'

describe('index page', () => {
  it('renders properly', () => {
    const wrapper = mount(IndexPage, {
      global: {
        plugins: [ui],
      },
    })
    expect(wrapper.text()).toContain('Board Game Tracker')
  })
})
