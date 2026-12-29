import type { Locator, Page, Request } from '@playwright/test'
import { expect } from '@playwright/test'
import { waitForOpenSheet } from './quick-actions'

interface Point {
  x: number
  y: number
}

export function numberedHeadings(count: number): string[] {
  return Array.from({ length: count }, (_, index) => `Section ${index + 1}`)
}

export function sectionHandle(page: Page, heading: string): Locator {
  return page.getByRole('button', { name: `Move ${heading}`, exact: true })
}

export function arrangedHeadings(page: Page): Locator {
  return page.getByRole('main').getByRole('listitem').getByTestId('section-heading')
}

export function sectionContents(page: Page): Locator {
  return page.getByRole('main').getByRole('listitem').getByTestId('section-contents')
}

export function arrangedRow(page: Page, heading: string): Locator {
  return page.getByRole('main').getByRole('listitem').filter({
    has: sectionHandle(page, heading),
  })
}

export function editButton(page: Page, heading: string): Locator {
  return page.getByRole('button', { name: `Edit ${heading}`, exact: true })
}

export function deleteQuestion(page: Page, heading: string): Locator {
  return page.getByRole('dialog', { name: `Delete ${heading}?`, exact: true })
}

export async function askToDeleteSection(page: Page, heading: string): Promise<void> {
  await page.getByRole('button', { name: `Delete ${heading}`, exact: true }).click()
  await expect(deleteQuestion(page, heading)).toBeVisible()
  await waitForOpenSheet(page)
}

export async function confirmDeletingSection(page: Page): Promise<void> {
  await page.getByRole('dialog').getByRole('button', { name: 'Delete section' }).click()
}

export const CANCEL_DELETING: [string, (page: Page) => Promise<unknown>] = [
  'Cancel',
  page => page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click(),
]

export function doneButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Done' })
}

export async function failOrdering(page: Page): Promise<void> {
  await page.route('/api/games/*/condensed-rules/order', route => route.fulfill({
    status: 500,
    json: { error: 'Nope' },
  }))
}

export function recordOrderRequests(page: Page): Request[] {
  const requests: Request[] = []
  page.on('request', (request) => {
    if (request.url().endsWith('/condensed-rules/order'))
      requests.push(request)
  })
  return requests
}

export function liftedRow(page: Page): Locator {
  return page.locator('.is-lifted')
}

// SortableJS skips moves within 30 ms of each other, which could be the last one.
export async function glide(page: Page, from: Point, to: Point, move: (point: Point) => Promise<unknown>): Promise<void> {
  for (let step = 1; step <= 10; step++) {
    await move({
      x: from.x + (to.x - from.x) * step / 10,
      y: from.y + (to.y - from.y) * step / 10,
    })
    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 40)))
  }
}

export async function centerOf(target: Locator): Promise<Point> {
  // The lifted row is a copy at the end of the list.
  const box = (await target.first().boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

export async function drag(page: Page, target: Locator, to: Point): Promise<void> {
  const from = await centerOf(target)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await glide(page, from, to, ({ x, y }) => page.mouse.move(x, y))
}

export async function touch(page: Page, [from, to]: [from: Point, to: Point]): Promise<void> {
  const session = await page.context().newCDPSession(page)
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [from],
  })
  await glide(page, from, to, point => session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [point],
  }))
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

/** What an iPhone sends for a short swipe. Playwright can't swipe in WebKit, and its mouse always ends in a click. */
export async function swipeWithoutClick(target: Locator): Promise<void> {
  const { x, y } = await centerOf(target)
  await target.evaluate(async (el, { x, y }) => {
    const send = (type: string, clientY: number): boolean => el.dispatchEvent(new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerType: 'touch',
      clientX: x,
      clientY,
    }))
    send('pointerdown', y)
    for (const distance of [5, 10, 15]) {
      await new Promise(resolve => setTimeout(resolve, 60))
      send('pointermove', y + distance)
    }
    send('pointerup', y + 15)
  }, { x, y })
}
