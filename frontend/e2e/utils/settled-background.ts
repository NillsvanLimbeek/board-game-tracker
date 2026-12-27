import type { Locator } from '@playwright/test'

// Matches --color-yours in src/assets/main.css.
export const YOURS_COLOR = 'rgb(255, 210, 63)'

// Buttons fade between colours, so right after a change they still show the old one.
export function settledBackground(locator: Locator): Promise<string> {
  return locator.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations().map(animation => animation.finished))
    return getComputedStyle(el).backgroundColor
  })
}
