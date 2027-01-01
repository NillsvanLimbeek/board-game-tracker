// Compares two recordings of `verify styles` and describes what differs.
import type { Look, RecordedElement, RecordedScreen, Recording } from './style-recording.ts'
import { STATES } from './style-recording.ts'

interface Change {
  property: string
  before: string
  after: string
}

interface Side {
  recording: Recording
  elements: RecordedElement[]
}

// Elements that changed in the same way, such as everything that a taller header pushes down.
interface ChangeGroup {
  elements: { name: string, boxChanges: Change[] }[]
  styleChanges: Change[]
}

// The details name every element of a group. The summaries name a few.
export interface ScreenDifferences {
  screen: string
  summaries: string[]
  details: string[]
}

const BOX_PROPERTIES = ['x', 'y', 'width', 'height']
const ABSENT = '(none)'
const MAX_VALUE_LENGTH = 100
const NAMED_PER_GROUP = 3

function lookValues({ properties, styles }: Recording, look: Look): Map<string, string> {
  const values = new Map(BOX_PROPERTIES.map((property, index) => [property, `${look.box[index]}px`]))
  for (const [index, property] of properties.entries())
    values.set(property, styles[look.style]![index]!)
  for (const [pseudo, style] of Object.entries(look.pseudos)) {
    for (const [index, property] of properties.entries())
      values.set(`${pseudo} ${property}`, styles[style]![index]!)
  }
  return values
}

/** Properties such as `outline-color` take their value from `color`, and would repeat its change. */
function followsColor({ property, before, after }: Change, changes: Change[]): boolean {
  const pseudo = /^::\w+ /.exec(property)?.[0] ?? ''
  const color = changes.find(change => change.property === `${pseudo}color`)
  return color !== undefined && property !== color.property && before === color.before && after === color.after
}

function pseudoChanges(before: Look, after: Look): Change[] {
  const names = new Set([
    ...Object.keys(before.pseudos),
    ...Object.keys(after.pseudos),
  ])
  return [...names]
    .filter(name => name in before.pseudos !== name in after.pseudos)
    .map((name) => {
      if (name in before.pseudos)
        return { property: name, before: 'present', after: ABSENT }

      return { property: name, before: ABSENT, after: 'present' }
    })
}

function lookChanges(before: Side, beforeLook: Look, after: Side, afterLook: Look): Change[] {
  const appeared = pseudoChanges(beforeLook, afterLook)
  const beforeValues = lookValues(before.recording, beforeLook)
  const afterValues = lookValues(after.recording, afterLook)
  const changes = [
    ...new Set([
      ...beforeValues.keys(),
      ...afterValues.keys(),
    ]),
  ]
    .filter(property => !appeared.some(change => property.startsWith(`${change.property} `)))
    .map(property => ({
      property,
      before: beforeValues.get(property) ?? ABSENT,
      after: afterValues.get(property) ?? ABSENT,
    }))
    .filter(change => change.before !== change.after)
  return [
    ...appeared,
    ...changes.filter(change => !followsColor(change, changes)),
  ]
}

/** Text and label weigh most, since a refactor is the least likely to change those. */
function similarity(before: Side, beforeElement: RecordedElement, after: Side, afterElement: RecordedElement): number {
  if (beforeElement.tag !== afterElement.tag)
    return 0

  let score = 1
  if (beforeElement.ownText === afterElement.ownText)
    score += 1
  if (beforeElement.ownText !== '' && beforeElement.ownText === afterElement.ownText)
    score += 4
  if (beforeElement.label === afterElement.label)
    score += 1
  if (beforeElement.label !== '' && beforeElement.label === afterElement.label)
    score += 4
  if (beforeElement.contentStart === afterElement.contentStart)
    score += 2
  if (beforeElement.box[2] === afterElement.box[2] && beforeElement.box[3] === afterElement.box[3])
    score += 1
  if (styleKey(before.recording, beforeElement) === styleKey(after.recording, afterElement))
    score += 2
  return score
}

const styleKeys = new WeakMap<string[], string>()

function styleKey({ styles }: Recording, { style }: Look): string {
  const values = styles[style]!
  let key = styleKeys.get(values)
  if (key === undefined) {
    key = values.join('\n')
    styleKeys.set(values, key)
  }
  return key
}

/**
 * Pairs up the elements of both sides in document order, for the highest total similarity. An
 * index paired with undefined was removed or added.
 */
function alignElements(before: Side, after: Side): [number | undefined, number | undefined][] {
  const width = after.elements.length + 1
  const scores = new Int32Array((before.elements.length + 1) * width)
  const similarities = new Int32Array(scores.length)
  for (let beforeIndex = before.elements.length - 1; beforeIndex >= 0; beforeIndex--) {
    for (let afterIndex = after.elements.length - 1; afterIndex >= 0; afterIndex--) {
      const at = beforeIndex * width + afterIndex
      const similar = similarity(before, before.elements[beforeIndex]!, after, after.elements[afterIndex]!)
      similarities[at] = similar
      let score = Math.max(scores[at + width]!, scores[at + 1]!)
      if (similar > 0)
        score = Math.max(score, scores[at + width + 1]! + similar)
      scores[at] = score
    }
  }

  const pairs: [number | undefined, number | undefined][] = []
  let beforeIndex = 0
  let afterIndex = 0
  while (beforeIndex < before.elements.length && afterIndex < after.elements.length) {
    const at = beforeIndex * width + afterIndex
    if (similarities[at]! > 0 && scores[at] === scores[at + width + 1]! + similarities[at]!)
      pairs.push([beforeIndex++, afterIndex++])
    else if (scores[at] === scores[at + width])
      pairs.push([beforeIndex++, undefined])
    else
      pairs.push([undefined, afterIndex++])
  }
  while (beforeIndex < before.elements.length)
    pairs.push([beforeIndex++, undefined])
  while (afterIndex < after.elements.length)
    pairs.push([undefined, afterIndex++])
  return pairs
}

function nameOf({ tag, label, ownText, contentStart }: RecordedElement): string {
  const shown = ownText || contentStart
  if (shown === '')
    return `${tag}${label}`

  return `${tag}${label} "${shown.slice(0, 40)}"`
}

function isBoxChange({ property }: Change): boolean {
  return BOX_PROPERTIES.includes(property)
}

/** Elements that only moved group by how far. */
function groupKey(styleChanges: Change[], boxChanges: Change[]): string {
  if (styleChanges.length > 0)
    return JSON.stringify(styleChanges)

  return boxChanges
    .map(({ property, before, after }) => `${property} ${(Number.parseFloat(after) - Number.parseFloat(before)).toFixed(1)}`)
    .join()
}

/** Long values, such as an icon's drawing, often differ far from their start. */
function shortened(value: string, other: string): string {
  if (value.length <= MAX_VALUE_LENGTH)
    return value

  let same = 0
  while (same < value.length && value[same] === other[same])
    same++
  const start = Math.max(0, same - 20)
  let prefix = ''
  if (start > 0)
    prefix = '…'
  return `${prefix}${value.slice(start, start + MAX_VALUE_LENGTH)}…`
}

function describeChange({ property, before, after }: Change): string {
  return `    ${property}: ${shortened(before, after)} → ${shortened(after, before)}`
}

function summaryOf({ elements, styleChanges }: ChangeGroup): string {
  const names = elements.slice(0, NAMED_PER_GROUP).map(({ name }) => name).join(', ')
  let others = ''
  if (elements.length > NAMED_PER_GROUP)
    others = `, and ${elements.length - NAMED_PER_GROUP} more`
  const { boxChanges } = elements[0]!
  const lines = [
    ...styleChanges,
    ...boxChanges,
  ].map(describeChange)
  if (elements.length > 1 && boxChanges.length > 0)
    lines.push('    (position and size are those of the first)')
  return [`  ${names}${others}`, ...lines].join('\n')
}

function detailsOf({ elements, styleChanges }: ChangeGroup): string {
  const lines = elements.flatMap(({ name, boxChanges }) => [
    `  ${name}`,
    ...boxChanges.map(describeChange),
  ])
  if (styleChanges.length === 0)
    return lines.join('\n')
  return [
    ...lines,
    `  changed in ${elements.length} element(s) above:`,
    ...styleChanges.map(describeChange),
  ].join('\n')
}

function differencesOfScreen(beforeRecording: Recording, beforeScreen: RecordedScreen, afterRecording: Recording, afterScreen: RecordedScreen): Omit<ScreenDifferences, 'screen'> {
  const before = { recording: beforeRecording, elements: beforeScreen.elements }
  const after = { recording: afterRecording, elements: afterScreen.elements }
  const groups = new Map<string, ChangeGroup>()
  const cameOrWent: string[] = []

  function addToGroup(state: string, element: RecordedElement, changes: Change[]): void {
    if (changes.length === 0)
      return
    const boxChanges = changes.filter(isBoxChange)
    const styleChanges = changes.filter(change => !isBoxChange(change))
    const key = `${state}${groupKey(styleChanges, boxChanges)}`
    const group = groups.get(key) ?? { elements: [], styleChanges }
    group.elements.push({ name: `${state}${nameOf(element)}`, boxChanges })
    groups.set(key, group)
  }

  for (const [b, a] of alignElements(before, after)) {
    if (b === undefined) {
      cameOrWent.push(`  added ${nameOf(after.elements[a!]!)}`)
      continue
    }
    if (a === undefined) {
      cameOrWent.push(`  removed ${nameOf(before.elements[b]!)}`)
      continue
    }

    const beforeElement = before.elements[b]!
    const afterElement = after.elements[a]!
    const atRest = lookChanges(before, beforeElement, after, afterElement)
    const textChange: Change[] = []
    if (beforeElement.ownText !== afterElement.ownText) {
      textChange.push({
        property: 'text',
        before: JSON.stringify(beforeElement.ownText),
        after: JSON.stringify(afterElement.ownText),
      })
    }
    addToGroup('', afterElement, [
      ...textChange,
      ...atRest,
    ])

    const seen = new Set(atRest.map(change => JSON.stringify(change)))
    for (const state of STATES) {
      const beforeLook = beforeScreen.states[state][b]
      const afterLook = afterScreen.states[state][a]
      if (!beforeLook && !afterLook)
        continue
      const changes = lookChanges(before, beforeLook ?? beforeElement, after, afterLook ?? afterElement)
      addToGroup(`${state}: `, afterElement, changes.filter(change => !seen.has(JSON.stringify(change))))
    }
  }

  const all = [
    ...groups.values(),
  ]
  const sorted = [
    ...all.filter(({ styleChanges }) => styleChanges.length > 0),
    ...all.filter(({ styleChanges }) => styleChanges.length === 0),
  ]
  return {
    summaries: [
      ...cameOrWent,
      ...sorted.map(summaryOf),
    ],
    details: [
      ...cameOrWent,
      ...sorted.map(detailsOf),
    ],
  }
}

export interface FailedScreen {
  screen: string
  reasons: string[]
}

export function failedScreens(recordings: Record<string, Recording>): FailedScreen[] {
  const names = new Set(Object.values(recordings).flatMap(({ screens }) => Object.keys(screens)))
  return [...names].flatMap((screen) => {
    const reasons = Object.entries(recordings).flatMap(([when, { screens }]) => {
      const recorded = screens[screen]
      if (!recorded)
        return `${when}: not recorded, so the list of screens changed in between`
      if ('failed' in recorded)
        return `${when}: ${recorded.failed}`
      return []
    })
    if (reasons.length === 0)
      return []
    return { screen, reasons }
  })
}

/** Leaves out the screens that `failedScreens` reports. */
export function compareStyles(before: Recording, after: Recording): ScreenDifferences[] {
  return Object.entries(before.screens).flatMap(([screen, beforeScreen]) => {
    const afterScreen = after.screens[screen]
    if (!afterScreen || 'failed' in beforeScreen || 'failed' in afterScreen)
      return []

    const differences = differencesOfScreen(before, beforeScreen, after, afterScreen)
    if (differences.summaries.length === 0)
      return []
    return { screen, ...differences }
  })
}
