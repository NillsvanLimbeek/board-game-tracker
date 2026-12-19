import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

// Mirrors max-w-md on the column in App.vue.
const COLUMN_WIDTH = 448

// Every page in src/pages. Add new routes here.
const routes = ['/']

async function columnBox(page: Page) {
  const box = await page.locator('[data-app-column]').boundingBox()
  expect(box).not.toBeNull()
  return box!
}

for (const route of routes) {
  // At a phone viewport this means the column fills the screen.
  test(`renders ${route} in a centred column, phone-width at most`, async ({ page }) => {
    await page.goto(route)
    const viewport = page.viewportSize()!
    const box = await columnBox(page)

    expect(box.width).toBe(Math.min(viewport.width, COLUMN_WIDTH))
    expect(box.x).toBeCloseTo((viewport.width - box.width) / 2, 0)
    expect(box.y).toBe(0)
    expect(box.height).toBe(viewport.height)
  })
}

test('shows the dark background around the column', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/')
  expect((await columnBox(page)).width).toBe(COLUMN_WIDTH)

  const { body, token } = await page.evaluate(() => {
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'var(--color-bg)'
    document.body.append(probe)
    const token = getComputedStyle(probe).backgroundColor
    probe.remove()
    return { body: getComputedStyle(document.body).backgroundColor, token }
  })
  expect(body).toBe(token)
})

test('keeps fixed elements inside the column, even when the page scrolls', async ({ page }) => {
  const BAR_HEIGHT = 64
  await page.goto('/')

  // Stand-ins for a bottom bar and a full-screen overlay rendered by a page.
  await page.evaluate((barHeight) => {
    const content = document.querySelector('[data-app-content]')!
    const spacer = document.createElement('div')
    spacer.style.height = '3000px'
    const bar = document.createElement('div')
    bar.dataset.testid = 'fixed-bar'
    bar.style.cssText = `position: fixed; left: 0; right: 0; bottom: 0; height: ${barHeight}px;`
    const overlay = document.createElement('div')
    overlay.dataset.testid = 'fixed-overlay'
    overlay.style.cssText = 'position: fixed; inset: 0;'
    content.append(spacer, bar, overlay)
  }, BAR_HEIGHT)

  const scrollTop = await page.locator('[data-app-content]').evaluate((el) => {
    el.scrollTop = 1500
    return el.scrollTop
  })
  expect(scrollTop).toBe(1500)

  const column = await columnBox(page)
  const bar = (await page.getByTestId('fixed-bar').boundingBox())!
  const overlay = (await page.getByTestId('fixed-overlay').boundingBox())!

  expect(bar).toEqual({
    x: column.x,
    y: column.height - BAR_HEIGHT,
    width: column.width,
    height: BAR_HEIGHT,
  })
  expect(overlay).toEqual(column)
})
