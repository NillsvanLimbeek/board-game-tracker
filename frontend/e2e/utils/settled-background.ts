import type { Locator } from '@playwright/test'

// The first two match --color-yours and --color-house in src/assets/main.css.
export const YOURS_COLOR = 'rgb(255, 210, 63)'
export const HOUSE_COLOR = 'rgb(255, 229, 138)'
export const TRANSPARENT = 'rgba(0, 0, 0, 0)'

// Buttons fade between colours, so right after a change they still show the old one.
export function settledBackground(locator: Locator): Promise<string> {
  return locator.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations().map(animation => animation.finished))
    return getComputedStyle(el).backgroundColor
  })
}

export async function pressAndReadBackground(locator: Locator): Promise<string> {
  await locator.hover()
  await locator.page().mouse.down()
  return settledBackground(locator)
}
