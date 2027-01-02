import type { Locator, Page } from '@playwright/test'
import { failRequests } from './fail-requests'
import { waitForOpenSheet } from './quick-actions'

export function headingField(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Heading' })
}

export function textField(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Text' })
}

export function expansionChoice(page: Page): Locator {
  return page.getByRole('group', { name: 'Expansion' })
}

export function expansionChip(page: Page, name: string): Locator {
  return expansionChoice(page).getByRole('button', { name, exact: true })
}

export function formattingButton(page: Page, name: string): Locator {
  return page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name })
}

export function hideKeyboardButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Hide keyboard' })
}

export function saveButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Save' })
}

export function deleteButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Delete section' })
}

export async function askToDeleteOpenSection(page: Page): Promise<void> {
  await deleteButton(page).click()
  await waitForOpenSheet(page)
}

export function leaveQuestion(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Leave without saving?' })
}

export async function failSaving(page: Page): Promise<void> {
  await failRequests(page, '/api/games/*/sections{,/*}')
}

export function shownText(locator: Locator): Promise<string> {
  return locator.evaluate(el => el.innerHTML
    .replace(/<br class="ProseMirror-trailingBreak">/g, '')
    .replace(/ [\w-]+="[^"]*"/g, '')
    .replace(/<li>\s*<p>(.*?)<\/p>/g, '<li>$1')
    .replace(/<p><\/p>/g, '')
    .replace(/\s*\n\s*/g, ''))
}

export async function typeNestedList(page: Page, levels: number): Promise<void> {
  await page.keyboard.type('- L1')
  for (let level = 2; level <= levels; level++) {
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    await page.keyboard.type(`L${level}`)
  }
}

export function nestedListText(levels: number): string {
  return Array.from({ length: levels }, (_, index) => `${'  '.repeat(index)}- L${index + 1}`).join('\n\n')
}

export function listItemLayouts(text: Locator): Promise<{ left: number, lines: number }[]> {
  return text.locator('li').evaluateAll(items => items.map((item) => {
    const range = document.createRange()
    range.selectNodeContents(item.querySelector(':scope > p') ?? item)
    const lines = Array.from(range.getClientRects())
    return { left: lines[0]!.left, lines: new Set(lines.map(({ top }) => top)).size }
  }))
}

export function indentSteps(items: { left: number }[]): number[] {
  return items.slice(1).map(({ left }, index) => Math.round(left - items[index]!.left))
}

/** The browsers under test don't have an on-screen keyboard. */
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

export async function closeKeyboard(page: Page): Promise<void> {
  await openKeyboard(page, 0)
}

export async function pasteText(page: Page, text: string, type = 'text/plain'): Promise<void> {
  await textField(page).evaluate((field, { text, type }) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData(type, text)
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    // Firefox leaves the data out of a ClipboardEvent made by a script.
    Object.defineProperty(paste, 'clipboardData', { value: clipboardData })
    field.dispatchEvent(paste)
  }, { text, type })
}

export function numberedLines(count: number): string {
  return Array.from({ length: count }, (_, line) => `Line ${line}`).join('\n\n')
}

export function caretAboveToolbar(page: Page): Promise<number> {
  return page.evaluate(() => {
    const line = window.getSelection()!.focusNode!.parentElement!.getBoundingClientRect()
    return document.querySelector('[role=toolbar]')!.getBoundingClientRect().top - line.bottom
  })
}
