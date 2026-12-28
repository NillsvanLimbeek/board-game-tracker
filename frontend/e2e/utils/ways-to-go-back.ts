import type { Page } from '@playwright/test'

export const WAYS_TO_GO_BACK: [description: string, goBack: (page: Page) => Promise<unknown>][] = [
  [
    'the Back button',
    page => page.getByRole('button', { name: 'Back' }).click(),
  ],
  [
    'the browser',
    page => page.goBack(),
  ],
]
