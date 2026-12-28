import { onlineManager } from '@tanstack/vue-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '@/lib/test-utils/fetch'
import { button, field, fieldError, fillIn, submitForm, waitForFieldError } from '@/lib/test-utils/form'
import { waitForTitle } from '@/lib/test-utils/game-page'
import { stubGamesApi } from '@/lib/test-utils/games-api'
import { listedNames } from '@/lib/test-utils/mount-dashboard'
import { canSave, editFromDashboard, openEditPage, pickedTags } from '@/lib/test-utils/mount-edit-game'
import { mountPages } from '@/lib/test-utils/mount-pages'
import { quickActionsSheet } from '@/lib/test-utils/quick-actions'
import { currentPath } from '@/lib/test-utils/router'
import { unmountPagesAfterEach } from '@/lib/test-utils/unmount-pages'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  onlineManager.setOnline(true)
  localStorage.clear()
  document.body.innerHTML = ''
})

unmountPagesAfterEach()

describe('edit game page', () => {
  it('opens from the quick actions, filled in with the Game\'s current values', async () => {
    stubGamesApi(fetchMock, [
      'Brass',
      {
        name: 'Cascadia',
        minPlayers: 1,
        maxPlayers: 4,
        difficulty: 1.85,
        tags: ['Solo', 'Tiles'],
      },
    ])

    const wrapper = await editFromDashboard('Cascadia')

    expect(await currentPath(wrapper)).toBe('/games/2/edit')
    expect(field(wrapper, 'Name').element.value).toBe('Cascadia')
    expect(field(wrapper, 'Minimum players').element.value).toBe('1')
    expect(field(wrapper, 'Maximum players').element.value).toBe('4')
    expect(field(wrapper, 'Difficulty').element.value).toBe('1.85')
    expect(pickedTags(wrapper)).toEqual(['Solo', 'Tiles'])
  })

  it('saves the whole form and returns to the Library, which shows the change with the sheet closed', async () => {
    const api = stubGamesApi(fetchMock, [
      'Brass',
      {
        name: 'Cascadia',
        minPlayers: 1,
        maxPlayers: 4,
        difficulty: 1.85,
        tags: ['Tiles'],
      },
    ])
    const wrapper = await editFromDashboard('Cascadia')

    await fillIn(wrapper, 'Name', ' Azul ')
    await fillIn(wrapper, 'Minimum players', '2')
    await fillIn(wrapper, 'Difficulty', '2,4')
    await submitForm(wrapper)

    await vi.waitFor(async () => expect(await currentPath(wrapper)).toBe('/'))
    expect(api.updated).toEqual([
      {
        name: 'Azul',
        minPlayers: 2,
        maxPlayers: 4,
        difficulty: 2.4,
        tags: ['Tiles'],
      },
    ])
    expect(listedNames(wrapper)).toEqual(['Azul', 'Brass'])
    expect(quickActionsSheet()).toBeUndefined()
    expect(wrapper.vm.$router.currentRoute.value.query).toEqual({})
  })

  it('clears the player count and the Difficulty', async () => {
    const api = stubGamesApi(fetchMock, [
      {
        name: 'Cascadia',
        minPlayers: 1,
        maxPlayers: 4,
        difficulty: 1.85,
      },
    ])
    const wrapper = await openEditPage(1)

    await fillIn(wrapper, 'Minimum players', '')
    await fillIn(wrapper, 'Maximum players', '')
    await fillIn(wrapper, 'Difficulty', '')
    await submitForm(wrapper)

    await vi.waitFor(() => expect(api.updated).toEqual([
      {
        name: 'Cascadia',
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: [],
      },
    ]))
  })

  it('returns to the Library when the page was opened directly', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await openEditPage(1)

    await submitForm(wrapper)

    await vi.waitFor(async () => expect(await currentPath(wrapper)).toBe('/'))
  })

  it('accepts the Game\'s own name in another case', async () => {
    const api = stubGamesApi(fetchMock, ['cascadia'])
    const wrapper = await openEditPage(1)

    await fillIn(wrapper, 'Name', 'Cascadia')
    await submitForm(wrapper)

    await vi.waitFor(() => expect(api.updated).toMatchObject([
      { name: 'Cascadia' },
    ]))
  })

  it('flags a name another Game has, ignoring case, while typing', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await openEditPage(2)

    await field(wrapper, 'Name').setValue('BRASS')

    expect(await waitForFieldError(wrapper, 'Name')).toBe('This Game is already in your library')
  })

  it('shows the same error and stays open when the API reports the name is taken', async () => {
    const api = stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await openEditPage(1)
    api.addElsewhere('Azul')

    await fillIn(wrapper, 'Name', 'Azul')
    await submitForm(wrapper)

    expect(await waitForFieldError(wrapper, 'Name')).toBe('This Game is already in your library')
    expect(await currentPath(wrapper)).toBe('/games/1/edit')
  })

  it('closes without saving and without asking', async () => {
    const api = stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await editFromDashboard('Cascadia')

    await fillIn(wrapper, 'Name', 'Azul')
    await button(wrapper, 'Close').trigger('click')

    expect(await currentPath(wrapper)).toBe('/')
    expect(api.updated).toEqual([])
    expect(listedNames(wrapper)).toEqual(['Cascadia'])
    expect(quickActionsSheet()).toBeUndefined()
  })

  it('keeps what was typed and shows an error when saving fails, and can be retried', async () => {
    const api = stubGamesApi(fetchMock, ['Cascadia'])
    api.failNextUpdate()
    const wrapper = await editFromDashboard('Cascadia')

    await fillIn(wrapper, 'Name', 'Azul')
    await submitForm(wrapper)

    await vi.waitFor(() => expect(wrapper.get('[role="alert"]').text()).toBe('Couldn\'t save the Game. Try again.'))
    expect(field(wrapper, 'Name').element.value).toBe('Azul')
    expect(fieldError(wrapper, 'Name')).toBeUndefined()

    await submitForm(wrapper)

    await vi.waitFor(async () => expect(await currentPath(wrapper)).toBe('/'))
    expect(listedNames(wrapper)).toEqual(['Azul'])
  })

  it('shows the error right away without a connection, instead of waiting for one', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await openEditPage(1)

    onlineManager.setOnline(false)
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await submitForm(wrapper)

    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').exists()).toBe(true))
  })

  it('can\'t be saved again or closed while saving', async () => {
    const api = stubGamesApi(fetchMock, ['Cascadia'])
    const answerUpdates = api.holdUpdates()
    const wrapper = await openEditPage(1)
    expect(canSave(wrapper)).toBe(true)

    await submitForm(wrapper)
    await vi.waitFor(() => expect(canSave(wrapper)).toBe(false))
    expect(button(wrapper, 'Close').attributes()).toHaveProperty('disabled')

    answerUpdates()
    await vi.waitFor(async () => expect(await currentPath(wrapper)).toBe('/'))
  })

  it('shows a placeholder for the form while the Games load', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    const wrapper = await mountPages('/games/1/edit')

    expect(wrapper.find('[data-testid="game-form-skeleton"]').exists()).toBe(true)
    expect(wrapper.find('form').exists()).toBe(false)
  })

  it('says so when no Game has the id, with a way back to the Library', async () => {
    stubGamesApi(fetchMock, ['Brass'])
    const wrapper = await mountPages('/games/99/edit')
    await waitForTitle(wrapper, 'Game not found')

    await button(wrapper, 'Back to the library').trigger('click')

    expect(await currentPath(wrapper)).toBe('/')
  })

  it('says the Game is not found when it was deleted elsewhere before saving', async () => {
    const api = stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await openEditPage(2)
    api.deleteElsewhere('Cascadia')

    await submitForm(wrapper)

    await waitForTitle(wrapper, 'Game not found')
  })

  it('shows an error when loading fails, and the form once trying again works', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'Nope' }, 400))
    const wrapper = await mountPages('/games/1/edit')
    await waitForTitle(wrapper, 'Couldn\'t load this Game')

    stubGamesApi(fetchMock, ['Brass'])
    await button(wrapper, 'Try again').trigger('click')

    await waitForTitle(wrapper, 'Edit game')
  })
})
