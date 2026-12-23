import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { busyLabels, skeletonRows } from '@/lib/test-utils/game-list-skeleton'
import GameListSkeleton from './GameListSkeleton.vue'

describe('game list skeleton', () => {
  it('is a busy region that reads "Loading games" and hides its rows from assistive tech', () => {
    const wrapper = mount(GameListSkeleton)

    expect(busyLabels(wrapper)).toEqual(['Loading games'])
    expect(skeletonRows(wrapper).map(row => row.attributes('aria-hidden'))).toEqual(['true', 'true', 'true'])
  })
})
