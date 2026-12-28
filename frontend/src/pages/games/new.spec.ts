import { onlineManager } from '@tanstack/vue-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { button, field, fieldError, fillIn, submitForm, waitForFieldError } from '@/lib/test-utils/form'
import { stubGamesApi } from '@/lib/test-utils/games-api'
import { mountAddGame, waitForAdded } from '@/lib/test-utils/mount-add-game'
import { listedNames, tileColor, tileColorIn } from '@/lib/test-utils/mount-dashboard'
import { libraryCount } from '@/lib/test-utils/mount-library-header'
import { currentPath } from '@/lib/test-utils/router'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  onlineManager.setOnline(true)
  document.body.innerHTML = ''
})

describe('add game page', () => {
  it('adds a Game with only a name and shows it is in the Library', async () => {
    const api = stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', '  Wingspan ')
    await submitForm(wrapper)
    await waitForAdded(wrapper)

    expect(api.created).toEqual([
      {
        name: 'Wingspan',
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: [],
      },
    ])
    expect(wrapper.get('h1').text()).toBe('Wingspan is in your library!')
    expect(wrapper.get('[data-testid="game-tile"]').text()).toBe('W')
    expect(wrapper.text()).toContain('Game 2')
  })

  it('goes back to the Library, which lists the new Game in alphabetical order', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', 'Cartographers')
    await submitForm(wrapper)
    await waitForAdded(wrapper)
    expect(wrapper.text()).toContain('Game 3')
    await button(wrapper, 'Back to the library').trigger('click')

    expect(await currentPath(wrapper)).toBe('/')
    expect(listedNames(wrapper)).toEqual(['Brass', 'Cartographers', 'Cascadia'])
    expect(libraryCount(wrapper)).toBe('3 games')
  })

  it('shows the added Game in the tile colour it has in the Library', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', 'Cartographers')
    await submitForm(wrapper)
    await waitForAdded(wrapper)
    const addedColor = tileColorIn(wrapper)
    await button(wrapper, 'Back to the library').trigger('click')

    expect(await currentPath(wrapper)).toBe('/')
    expect(addedColor).toMatch(/^bg-tile-/)
    expect(tileColor(wrapper, 'Cartographers')).toBe(addedColor)
  })

  it.each([
    ['2,4', 2.4],
    ['2.4', 2.4],
    ['1', 1],
    ['5,00', 5],
    ['3.87', 3.87],
  ])('adds a Game with Difficulty %s as %d', async (typed, difficulty) => {
    const api = stubGamesApi(fetchMock)
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', 'Wingspan')
    await fillIn(wrapper, 'Difficulty', typed)
    await submitForm(wrapper)
    await waitForAdded(wrapper)

    expect(api.created).toEqual([
      {
        name: 'Wingspan',
        minPlayers: null,
        maxPlayers: null,
        difficulty,
        tags: [],
      },
    ])
  })

  it.each([
    '0,99',
    '5.01',
    '2.345',
    'heavy',
    '2,4,1',
  ])('rejects Difficulty %s', async (typed) => {
    const api = stubGamesApi(fetchMock)
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', 'Wingspan')
    await fillIn(wrapper, 'Difficulty', typed)
    await submitForm(wrapper)

    expect(await waitForFieldError(wrapper, 'Difficulty')).toMatch(/from 1 to 5|two decimals/)
    expect(api.created).toEqual([])
  })

  it('adds a Game with a player count', async () => {
    const api = stubGamesApi(fetchMock)
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', 'Wingspan')
    await fillIn(wrapper, 'Minimum players', '1')
    await fillIn(wrapper, 'Maximum players', ' 5 ')
    await submitForm(wrapper)
    await waitForAdded(wrapper)

    expect(api.created).toMatchObject([
      { minPlayers: 1, maxPlayers: 5 },
    ])
  })

  it.each([
    [
      'Maximum players',
      { min: '2', max: '' },
      'Fill in the maximum too',
    ],
    [
      'Minimum players',
      { min: '', max: '4' },
      'Fill in the minimum too',
    ],
    [
      'Maximum players',
      { min: '4', max: '2' },
      'Can\'t be below the minimum',
    ],
    [
      'Minimum players',
      { min: '0', max: '4' },
      'Enter a whole number from 1',
    ],
    [
      'Maximum players',
      { min: '1', max: '2,5' },
      'Enter a whole number from 1',
    ],
    [
      'Minimum players',
      { min: 'two', max: '4' },
      'Enter a whole number from 1',
    ],
  ])('shows an error at %s for a player count of %j', async (label, { min, max }, error) => {
    const api = stubGamesApi(fetchMock)
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', 'Wingspan')
    await fillIn(wrapper, 'Minimum players', min)
    await fillIn(wrapper, 'Maximum players', max)
    await submitForm(wrapper)

    expect(await waitForFieldError(wrapper, label)).toBe(error)
    expect(api.created).toEqual([])
  })

  it('takes the error off one end of the player count once the other end solves it', async () => {
    stubGamesApi(fetchMock)
    const wrapper = await mountAddGame()
    await fillIn(wrapper, 'Minimum players', '4')
    await fillIn(wrapper, 'Maximum players', '2')
    await waitForFieldError(wrapper, 'Maximum players')

    await fillIn(wrapper, 'Minimum players', '1')

    await vi.waitFor(() => expect(fieldError(wrapper, 'Maximum players')).toBeUndefined())
  })

  it.each(['', '   '])('does not add a Game with a blank name (%j)', async (typed) => {
    const api = stubGamesApi(fetchMock)
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', typed)
    await submitForm(wrapper)

    expect(await waitForFieldError(wrapper, 'Name')).toBe('Enter a name')
    expect(api.created).toEqual([])
  })

  it('flags a name already in the Library, ignoring case, while typing', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountAddGame()

    await field(wrapper, 'Name').setValue('cascadia')

    expect(await waitForFieldError(wrapper, 'Name')).toBe('This Game is already in your library')
  })

  it('does not flag a name no other Game has', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', 'Cascadia Landmarks')
    await vi.waitFor(() => expect(fieldError(wrapper, 'Name')).toBeUndefined())
  })

  it('shows the same error and stays open when the API reports the name is taken', async () => {
    const api = stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountAddGame()
    api.addElsewhere('Wingspan')

    await fillIn(wrapper, 'Name', 'Wingspan')
    await submitForm(wrapper)

    expect(await waitForFieldError(wrapper, 'Name')).toBe('This Game is already in your library')
    expect(api.created).toEqual([
      {
        name: 'Wingspan',
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: [],
      },
    ])
    expect(await currentPath(wrapper)).toBe('/games/new')
    expect(wrapper.find('[data-testid="game-added"]').exists()).toBe(false)
  })

  it('shows the error right away without a connection, instead of waiting for one', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountAddGame()
    await fillIn(wrapper, 'Name', 'Wingspan')

    onlineManager.setOnline(false)
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await submitForm(wrapper)

    await vi.waitFor(() => expect(wrapper.get('[role="alert"]').text()).toBe('Couldn\'t add the Game. Try again.'))
  })

  it('closes without saving and without asking', async () => {
    const api = stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountAddGame()

    await fillIn(wrapper, 'Name', 'Wingspan')
    await button(wrapper, 'Close').trigger('click')

    expect(await currentPath(wrapper)).toBe('/')
    expect(api.created).toEqual([])
    expect(listedNames(wrapper)).toEqual(['Cascadia'])
  })
})
