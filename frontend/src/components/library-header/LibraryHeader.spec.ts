import { describe, expect, it } from 'vitest'
import { addGameButton, libraryCount, mountLibraryHeader } from '@/lib/test-utils/mount-library-header'

describe('library header', () => {
  it('heads the Library with its title and the number of Games', () => {
    const wrapper = mountLibraryHeader(3)

    expect(wrapper.find('h1').text()).toBe('library')
    expect(libraryCount(wrapper)).toBe('3 games')
  })

  it('counts a single Game as "1 game"', () => {
    const wrapper = mountLibraryHeader(1)

    expect(libraryCount(wrapper)).toBe('1 game')
  })

  it('offers adding a Game once the Library has Games', () => {
    const wrapper = mountLibraryHeader(1)

    expect(addGameButton(wrapper).text()).toBe('Add')
  })

  it('leaves adding a Game to the empty Library\'s invitation', () => {
    const wrapper = mountLibraryHeader(0)

    expect(libraryCount(wrapper)).toBe('0 games')
    expect(addGameButton(wrapper).exists()).toBe(false)
  })

  it('offers adding a Game but shows no count before the Library loads', () => {
    const wrapper = mountLibraryHeader()

    expect(libraryCount(wrapper)).toBeUndefined()
    expect(addGameButton(wrapper).exists()).toBe(true)
  })
})
