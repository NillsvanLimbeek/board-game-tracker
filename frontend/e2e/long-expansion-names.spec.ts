import { sidewaysScroll } from './utils/column'
import { brokenWords, createLabelledSections, labelIsBelow, NARROW_AND_WIDE_PHONE, openArrangeScreen, openReadingPage, SECTION_HEADINGS, shareTakenFromHeading, UNBROKEN_NAME, writeInSection } from './utils/labelled-headings'
import { expect, test } from './utils/test'

test.use({
  library: ['Mage Knight'],
})

for (const width of NARROW_AND_WIDE_PHONE) {
  test.describe(`${width} px wide`, () => {
    test.use({
      viewport: { width, height: 900 },
    })

    test.describe('with a long Expansion name', () => {
      test.beforeEach(async ({ request }) => {
        await createLabelledSections(request, 'Mage Knight: The Lost Legion Expansion', SECTION_HEADINGS)
      })

      test('keeps words whole on the reading page, with a label of at most half the Section', async ({ page }) => {
        const sections = await openReadingPage(page, SECTION_HEADINGS)

        const row = (await page.locator('section').first().boundingBox())!
        for (const section of sections) {
          expect((await section.label.boundingBox())!.width).toBeLessThanOrEqual(row.width / 2)
          expect(await brokenWords(section)).toEqual([])
        }
      })

      test('keeps words whole on the arrange screen, with a label of at most half the row', async ({ page }) => {
        for (const section of await openArrangeScreen(page, SECTION_HEADINGS)) {
          expect(await shareTakenFromHeading(section)).toBeLessThanOrEqual(0.5)
          expect(await brokenWords(section)).toEqual([])
        }
      })

      test('keeps words whole while writing a Section, with a label of at most half the row', async ({ page }) => {
        for (const [index, heading] of SECTION_HEADINGS.entries()) {
          const section = await writeInSection(page, index + 1, heading)
          expect(await shareTakenFromHeading(section)).toBeLessThanOrEqual(0.5)
          expect(await brokenWords(section)).toEqual([])
        }
      })
    })

    test('doesn\'t scroll sideways for a heading and an Expansion name of one very long word', async ({ page, request }) => {
      const headings = ['Setup', UNBROKEN_NAME]
      await createLabelledSections(request, UNBROKEN_NAME, headings)

      await openReadingPage(page, headings)
      expect(await sidewaysScroll(page)).toBe(0)

      await openArrangeScreen(page, headings)
      expect(await sidewaysScroll(page)).toBe(0)
    })
  })
}

test.describe('with a word that doesn\'t fit in half the row', () => {
  test('keeps it whole on the arrange screen', async ({ page, request }) => {
    await page.setViewportSize({ width: 412, height: 900 })
    await createLabelledSections(request, 'Northlands', ['Setup'])

    const [section] = await openArrangeScreen(page, ['Setup'])

    expect(await brokenWords(section!)).toEqual([])
    expect(await shareTakenFromHeading(section!)).toBeLessThanOrEqual(0.5)
  })

  test('keeps it whole on the reading page', async ({ page, request }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await createLabelledSections(request, 'Underwater Cities', ['Setup'])

    const [section] = await openReadingPage(page, ['Setup'])

    expect(await brokenWords(section!)).toEqual([])
    expect(await shareTakenFromHeading(section!)).toBeLessThanOrEqual(0.5)
  })
})

test('keeps a short Expansion name beside the heading on the arrange screen', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await createLabelledSections(request, 'Oceania', ['Setup'])

  const [section] = await openArrangeScreen(page, ['Setup'])

  expect(await labelIsBelow(section!)).toBe(false)
  expect(await brokenWords(section!)).toEqual([])
})
