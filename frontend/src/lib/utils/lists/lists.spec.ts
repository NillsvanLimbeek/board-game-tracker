import { describe, expect, it } from 'vitest'
import { replaceById, upsertById } from './lists'

describe('replacing an item by its id', () => {
  it('puts the new version in the same place and keeps the others', () => {
    const items = [
      { id: 3, name: 'Setup' },
      { id: 1, name: 'Dice' },
      { id: 2, name: 'End' },
    ]

    expect(replaceById(items, { id: 1, name: 'Cards' })).toEqual([
      { id: 3, name: 'Setup' },
      { id: 1, name: 'Cards' },
      { id: 2, name: 'End' },
    ])
  })

  it('leaves the item out when its id isn\'t in the list', () => {
    const items = [
      { id: 1, name: 'Dice' },
    ]

    expect(replaceById(items, { id: 2, name: 'End' })).toEqual([
      { id: 1, name: 'Dice' },
    ])
  })
})

describe('upserting an item by its id', () => {
  it('adds a new item at the end', () => {
    const items = [
      { id: 2, name: 'Setup' },
    ]

    expect(upsertById(items, { id: 1, name: 'Dice' })).toEqual([
      { id: 2, name: 'Setup' },
      { id: 1, name: 'Dice' },
    ])
  })

  it('moves an item that is already in the list to the end, as its new version', () => {
    const items = [
      { id: 1, name: 'Dice' },
      { id: 2, name: 'Setup' },
    ]

    expect(upsertById(items, { id: 1, name: 'Cards' })).toEqual([
      { id: 2, name: 'Setup' },
      { id: 1, name: 'Cards' },
    ])
  })
})
