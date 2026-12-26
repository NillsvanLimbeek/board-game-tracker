import type { Locator, Page } from '@playwright/test'

export function headingField(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Heading' })
}

export function textField(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Text' })
}

export function formattingButton(page: Page, name: string): Locator {
  return page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name })
}

export function saveButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Save' })
}

/** The question whether to leave without saving. */
export function leaveQuestion(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Leave without saving?' })
}

/** Makes saving a Section fail, while the Library still loads. */
export async function failSaving(page: Page): Promise<void> {
  await page.route('/api/games/*/sections{,/*}', route => route.fulfill({
    status: 500,
    json: { error: 'Nope' },
  }))
}

/** The tags and text of what's shown in `locator`, without attributes, paragraphs in list items and empty paragraphs. */
export function shownText(locator: Locator): Promise<string> {
  return locator.evaluate(el => el.innerHTML
    .replace(/<br class="ProseMirror-trailingBreak">/g, '')
    .replace(/ [\w-]+="[^"]*"/g, '')
    .replace(/<li>\s*<p>(.*?)<\/p>/g, '<li>$1')
    .replace(/<p><\/p>/g, '')
    .replace(/\s*\n\s*/g, ''))
}

/** Pretends that the on-screen keyboard covers `height` px, which browsers under test don't have. */
export async function openKeyboard(page: Page, height: number): Promise<void> {
  await page.evaluate((height) => {
    const viewport = window.visualViewport!
    Object.defineProperty(viewport, 'height', {
      configurable: true,
      value: window.innerHeight - height,
    })
    viewport.dispatchEvent(new Event('resize'))
  }, height)
}

/** How far the text cursor is above the toolbar, in px. */
export function caretAboveToolbar(page: Page): Promise<number> {
  return page.evaluate(() => {
    const line = window.getSelection()!.focusNode!.parentElement!.getBoundingClientRect()
    return document.querySelector('[role=toolbar]')!.getBoundingClientRect().top - line.bottom
  })
}
