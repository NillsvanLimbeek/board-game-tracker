// Records what `verify styles` compares: the position, size and computed styles of every element.
import type { Browser, CDPSession, Page } from '@playwright/test'
import type { Screen } from './style-screens.ts'
import { mkdirSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { SCREENS } from './style-screens.ts'

// `style` and the values of `pseudos` are indexes in the recording's `styles`.
export interface Look {
  box: [x: number, y: number, width: number, height: number]
  style: number
  pseudos: Record<string, number>
}

// `ownText` leaves out the text of the elements inside it, which `contentStart` includes.
export interface RecordedElement extends Look {
  tag: string
  label: string
  ownText: string
  contentStart: string
}

export const STATES = ['hover', 'disabled'] as const

// `states` holds the elements that look different from how they do at rest, by their index.
export interface RecordedScreen {
  elements: RecordedElement[]
  states: Record<typeof STATES[number], Record<number, Look>>
}

// Each of `styles` holds the values of `properties`, in that order.
export interface Recording {
  recordedAt: string
  code: string
  properties: string[]
  styles: string[][]
  screens: Record<string, RecordedScreen | { failed: string }>
}

interface Reading {
  properties: string[]
  styles: string[]
  elements: RecordedElement[]
}

const require = createRequire(new URL('../../../../frontend/package.json', import.meta.url))
const { chromium, devices } = require('@playwright/test') as typeof import('@playwright/test')

// The same device as `launch` opens.
const DEVICE = devices['Pixel 7']!
const SCREENS_AT_ONCE = 6
// Long enough for the Library to fail, which it does after two retries.
const REACH_TIMEOUT_MS = 10_000
const SETTLE_INTERVAL_MS = 150
const SETTLE_ATTEMPTS = 30
const MAX_TEXT_LENGTH = 40
const VALUE_SEPARATOR = '\u0001'
const WARM_UP_PATHS = [
  '/',
  '/games/new',
  '/games/1/condensed-rules/1',
  '/games/1/condensed-rules/arrange',
]
const BUTTONS = 'button, a[href]'

/** Runs in the page, so it can't use anything from this file. */
function readPage({ separator, maxTextLength }: { separator: string, maxTextLength: number }): Reading {
  const styles = new Map<string, number>()
  // Left out: the browser's second names for the same value, and what only follows from the size.
  const properties = [
    ...getComputedStyle(document.body),
  ].filter(property =>
    !/^--|(?:^|-)(?:block|inline)(?:-|$)|^(?:perspective-origin|transform-origin)$/.test(property))

  function styleOf(element: Element, pseudo?: string): number {
    const computed = getComputedStyle(element, pseudo)
    const values = properties
      .map((property) => {
        // An element has these in its `box`. A pseudo-element has no box.
        if (!pseudo && ['width', 'height'].includes(property))
          return ''

        return computed.getPropertyValue(property)
      })
      .join(separator)
      .replaceAll(location.origin, '')
      .replace(/\?t=\d+/g, '')
    if (!styles.has(values))
      styles.set(values, styles.size)
    return styles.get(values)!
  }

  function pseudosOf(element: Element): Record<string, number> {
    const pseudos: Record<string, number> = {}
    for (const pseudo of ['::before', '::after']) {
      if (!['none', 'normal'].includes(getComputedStyle(element, pseudo).content))
        pseudos[pseudo] = styleOf(element, pseudo)
    }
    if (getComputedStyle(element).display === 'list-item')
      pseudos['::marker'] = styleOf(element, '::marker')
    if (element.matches('input, textarea'))
      pseudos['::placeholder'] = styleOf(element, '::placeholder')
    return pseudos
  }

  function labelOf(element: Element): string {
    for (const attribute of [
      'data-testid',
      'aria-label',
      'data-slot',
      'role',
    ]) {
      const value = element.getAttribute(attribute)
      if (value)
        return `[${attribute}="${value}"]`
    }
    return ''
  }

  function written(text: string | null): string {
    return (text ?? '').replace(/\s+/g, ' ').trim()
  }

  const elements = [
    document.documentElement,
    ...document.querySelectorAll('body, body *'),
  ]
    .filter(element => !element.closest('[id*=devtools], [class*=devtools], script, style, template'))
    .map((element): RecordedElement => {
      const { x, y, width, height } = element.getBoundingClientRect()
      const ownText = [...element.childNodes]
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
        .join(' ')
      return {
        tag: element.tagName.toLowerCase(),
        label: labelOf(element),
        ownText: written(ownText),
        contentStart: written(element.textContent).slice(0, maxTextLength),
        box: [x, y, width, height].map(value => Math.round(value * 10) / 10) as Look['box'],
        style: styleOf(element),
        pseudos: pseudosOf(element),
      }
    })
  return {
    properties,
    styles: [
      ...styles.keys(),
    ],
    elements,
  }
}

async function readSettled(page: Page): Promise<Reading> {
  await page.evaluate(() => document.fonts.ready.then(() => {}))
  let previous = ''
  for (let attempt = 0; attempt < SETTLE_ATTEMPTS; attempt++) {
    const reading = await page.evaluate(readPage, { separator: VALUE_SEPARATOR, maxTextLength: MAX_TEXT_LENGTH })
    const current = JSON.stringify(reading)
    if (current === previous)
      return reading
    previous = current
    await page.waitForTimeout(SETTLE_INTERVAL_MS)
  }
  throw new Error('the screen keeps changing')
}

/** A phone has no hover, and the app's hover styles only apply where there is one. */
async function pretendMouse(cdp: CDPSession): Promise<void> {
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false })
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: DEVICE.viewport.width,
    height: DEVICE.viewport.height,
    deviceScaleFactor: DEVICE.deviceScaleFactor,
    mobile: false,
  })
}

async function forceHover(cdp: CDPSession, pseudoClasses: string[]): Promise<void> {
  const { root } = await cdp.send('DOM.getDocument')
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: BUTTONS })
  await Promise.all(nodeIds.map(nodeId =>
    cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: pseudoClasses })))
}

async function disableButtons(page: Page): Promise<void> {
  await page.evaluate((selector) => {
    for (const element of document.querySelectorAll(selector)) {
      if (element instanceof HTMLButtonElement)
        element.disabled = true
      else
        element.setAttribute('aria-disabled', 'true')
    }
  }, BUTTONS)
}

class StyleTable {
  properties: string[] = []
  readonly styles: string[][] = []
  private readonly indexes = new Map<string, number>()

  indexOf(values: string): number {
    let index = this.indexes.get(values)
    if (index === undefined) {
      index = this.styles.push(values.split(VALUE_SEPARATOR)) - 1
      this.indexes.set(values, index)
    }
    return index
  }

  /** Every reading numbers its own styles, so they're renumbered to those of the recording. */
  add({ properties, styles, elements }: Reading): RecordedElement[] {
    this.properties = properties
    const indexes = styles.map(values => this.indexOf(values))
    return elements.map(element => ({
      ...element,
      style: indexes[element.style]!,
      pseudos: Object.fromEntries(Object.entries(element.pseudos).map(([pseudo, style]) => [pseudo, indexes[style]!])),
    }))
  }
}

function changedLooks(rest: RecordedElement[], state: RecordedElement[]): Record<number, Look> {
  if (rest.length !== state.length)
    throw new Error('elements came or went while hovering or disabling the buttons')

  const looks: Record<number, Look> = {}
  for (const [index, { box, style, pseudos }] of state.entries()) {
    const look = { box, style, pseudos }
    const { box: restBox, style: restStyle, pseudos: restPseudos } = rest[index]!
    if (JSON.stringify(look) !== JSON.stringify({ box: restBox, style: restStyle, pseudos: restPseudos }))
      looks[index] = look
  }
  return looks
}

async function recordScreen(browser: Browser, url: string, { name, reach }: Screen, screenshots: string, table: StyleTable): Promise<RecordedScreen> {
  const context = await browser.newContext({ ...DEVICE, baseURL: url, reducedMotion: 'reduce' })
  try {
    await context.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      const style = document.createElement('style')
      style.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important }'
      document.head.append(style)
    }))
    const page = await context.newPage()
    page.setDefaultTimeout(REACH_TIMEOUT_MS)
    await reach(page)
    const elements = table.add(await readSettled(page))
    await page.screenshot({
      path: join(screenshots, `${name}.png`),
    })

    const cdp = await context.newCDPSession(page)
    await cdp.send('DOM.enable')
    await cdp.send('CSS.enable')
    await pretendMouse(cdp)
    await forceHover(cdp, ['hover'])
    const hover = changedLooks(elements, table.add(await readSettled(page)))
    await forceHover(cdp, [])
    await disableButtons(page)
    const disabled = changedLooks(elements, table.add(await readSettled(page)))
    return {
      elements,
      states: { hover, disabled },
    }
  }
  finally {
    await context.close()
  }
}

/** Vite can reload the page when it first meets a dependency, such as those of the editor. */
async function warmUp(browser: Browser, url: string): Promise<void> {
  await Promise.all(WARM_UP_PATHS.map(async (path) => {
    const page = await browser.newPage({ baseURL: url })
    await page.goto(path, { waitUntil: 'networkidle' })
    await page.close()
  }))
}

/** Playwright puts what it was waiting for in a log below the message. */
function reasonOf(error: unknown): string {
  const message = stripVTControlCharacters(String(error))
  const [firstLine] = message.split('\n')
  const waitingFor = /waiting for .*/.exec(message)?.[0]
  if (waitingFor)
    return `${firstLine} (${waitingFor})`

  return firstLine!
}

export async function recordStyles(url: string, code: string, screenshots: string): Promise<Recording> {
  rmSync(screenshots, { recursive: true, force: true })
  mkdirSync(screenshots, { recursive: true })
  const recordedAt = new Date().toISOString()
  const table = new StyleTable()
  const recorded = new Map<string, Recording['screens'][string]>()
  const browser = await chromium.launch()
  try {
    await warmUp(browser, url)
    const waiting = [...SCREENS]
    async function recordWaiting(): Promise<void> {
      for (let screen = waiting.shift(); screen; screen = waiting.shift()) {
        try {
          recorded.set(screen.name, await recordScreen(browser, url, screen, screenshots, table))
        }
        catch (error) {
          recorded.set(screen.name, {
            failed: reasonOf(error),
          })
        }
      }
    }
    await Promise.all(Array.from({ length: SCREENS_AT_ONCE }, recordWaiting))
  }
  finally {
    await browser.close()
  }
  return {
    recordedAt,
    code,
    properties: table.properties,
    styles: table.styles,
    screens: Object.fromEntries(SCREENS.map(({ name }) => [
      name,
      recorded.get(name)!,
    ])),
  }
}
