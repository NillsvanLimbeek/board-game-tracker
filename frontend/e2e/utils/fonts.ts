import type { Page } from '@playwright/test'

export async function fontsLoaded(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready
    // The app reacts to the same promise, and scrolls before the next frame.
    await new Promise(resolve => requestAnimationFrame(resolve))
  })
}
