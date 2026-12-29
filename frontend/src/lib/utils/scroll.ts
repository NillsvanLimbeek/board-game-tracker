// Not the item's own `scrollIntoView()`, which can also scroll the page.
export function centerInRow(item: Element): void {
  const row = item.parentElement
  if (!row)
    return
  const itemBox = item.getBoundingClientRect()
  const rowBox = row.getBoundingClientRect()
  row.scrollLeft += itemBox.left + itemBox.width / 2 - rowBox.left - rowBox.width / 2
}
