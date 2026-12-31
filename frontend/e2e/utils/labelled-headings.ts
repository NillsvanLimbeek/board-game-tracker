import type { APIRequestContext, Locator, Page } from '@playwright/test'
import { expect } from '@playwright/test'
import { arrangedHeadings } from './arrange-sections'
import { createSection } from './condensed-rules'
import { createExpansion } from './expansions'
import { fontsLoaded } from './fonts'
import { openKeyboard, textField } from './section-editor'

export const NARROW_AND_WIDE_PHONE = [320, 412]

export const SECTION_HEADINGS = ['Setup', 'Scoring', 'Combat and movement']

export const UNBROKEN_NAME = 'Expansion'.repeat(10)

export async function createLabelledSections(request: APIRequestContext, expansionName: string, headings: string[]): Promise<void> {
  const { id: expansionId } = await createExpansion(request, 1, expansionName)
  for (const heading of headings)
    await createSection(request, 1, { heading, expansionId })
}

interface LabelledHeading {
  heading: Locator
  label: Locator
}

async function labelledHeadings(page: Page, headings: Locator, texts: string[]): Promise<LabelledHeading[]> {
  await expect(headings).toHaveText(texts)
  await fontsLoaded(page)
  const labels = page.getByTestId('pill')
  return texts.map((_, index) => ({
    heading: headings.nth(index),
    label: labels.nth(index),
  }))
}

export async function openReadingPage(page: Page, texts: string[]): Promise<LabelledHeading[]> {
  await page.goto('/games/1/condensed-rules')
  return labelledHeadings(page, page.getByRole('heading', { level: 2 }), texts)
}

export async function openArrangeScreen(page: Page, texts: string[]): Promise<LabelledHeading[]> {
  await page.goto('/games/1/condensed-rules/arrange')
  return labelledHeadings(page, arrangedHeadings(page), texts)
}

export async function writeInSection(page: Page, id: number, text: string): Promise<LabelledHeading> {
  await page.goto(`/games/1/condensed-rules/${id}`)
  await textField(page).click()
  await openKeyboard(page, 300)
  const [labelledHeading] = await labelledHeadings(page, page.getByRole('paragraph').filter({ hasText: text }), [text])
  return labelledHeading!
}

export async function labelIsBelow({ heading, label }: LabelledHeading): Promise<boolean> {
  const headingBox = (await heading.boundingBox())!
  const labelBox = (await label.boundingBox())!
  return labelBox.y >= headingBox.y + headingBox.height
}

/** A label below its heading takes none of the heading's room. */
export async function shareTakenFromHeading(labelledHeading: LabelledHeading): Promise<number> {
  if (await labelIsBelow(labelledHeading))
    return 0

  const headingBox = (await labelledHeading.heading.boundingBox())!
  const labelBox = (await labelledHeading.label.boundingBox())!
  return labelBox.width / (labelBox.x + labelBox.width - headingBox.x)
}

function brokenWordsIn(locator: Locator): Promise<string[]> {
  return locator.evaluate((el) => {
    const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode() as Text

    function lineOf(index: number): number {
      const range = document.createRange()
      range.setStart(text, index)
      range.setEnd(text, index + 1)
      return range.getBoundingClientRect().top
    }

    return Array.from(text.data.matchAll(/\S+/g))
      .filter(({ 0: word, index }) => lineOf(index) !== lineOf(index + word.length - 1))
      .map(([word]) => word)
  })
}

export async function brokenWords({ heading, label }: LabelledHeading): Promise<string[]> {
  return [
    ...await brokenWordsIn(heading),
    ...await brokenWordsIn(label),
  ]
}
