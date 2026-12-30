export function replaceById<Item extends { id: number }>(items: Item[], changed: Item): Item[] {
  return items.map((item) => {
    if (item.id === changed.id)
      return changed

    return item
  })
}

export function upsertById<Item extends { id: number }>(items: Item[], added: Item): Item[] {
  return [
    ...items.filter(({ id }) => id !== added.id),
    added,
  ]
}
