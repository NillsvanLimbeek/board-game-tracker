import type { Locator, Page } from '@playwright/test'

export function toasts(page: Page): Locator {
  return page.locator('[data-app-column]').getByRole('region', { name: /^Notifications/ }).getByRole('listitem')
}

export async function settledBox(toast: Locator): Promise<NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>> {
  await toast.evaluate(el => Promise.allSettled(el.getAnimations().map(animation => animation.finished)))
  return (await toast.boundingBox())!
}
