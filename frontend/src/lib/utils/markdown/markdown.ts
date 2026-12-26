import type { Mark, MarkedText } from '@/lib/types/markdown'
import MarkdownIt from 'markdown-it'
import { MARK_DELIMITERS, SEPARATING_LETTER, SEPARATING_PUNCTUATION } from '@/lib/constants/markdown'

// The "zero" preset leaves out everything not enabled here, and escapes HTML in the text.
const markdown = new MarkdownIt('zero').enable([
  'emphasis',
  'entity',
  'escape',
  'list',
  'newline',
])

/** The HTML for a Section's text, safe to insert: bold, italic and lists. Other Markdown and HTML show as plain text. */
export function renderMarkdown(text: string): string {
  return markdown.render(text)
}

/** The Markdown for the text editor's HTML, which `renderMarkdown` turns back into the same text (ADR 0013). */
export function toMarkdown(html: string): string {
  return blocksToMarkdown(new DOMParser().parseFromString(html, 'text/html').body)
}

function blocksToMarkdown(parent: Element): string {
  const blocks: string[] = []
  let previousTag: string | undefined
  let usesOtherMarker = false

  for (const block of parent.children) {
    // Markdown has no empty paragraphs.
    if (!block.textContent?.trim())
      continue
    // Only another marker keeps two lists in a row apart.
    usesOtherMarker = block.tagName === previousTag && !usesOtherMarker
    previousTag = block.tagName
    if (block.matches('ul, ol'))
      blocks.push(listToMarkdown(block, usesOtherMarker))
    else
      blocks.push(paragraphToMarkdown(block))
  }
  return blocks.join('\n\n')
}

function listToMarkdown(list: Element, usesOtherMarker: boolean): string {
  const start = Number(list.getAttribute('start') ?? 1)

  function markerOf(index: number): string {
    if (list.tagName === 'UL') {
      if (usesOtherMarker)
        return '*'

      return '-'
    }

    if (usesOtherMarker)
      return `${start + index})`

    return `${start + index}.`
  }

  return Array.from(list.children, (item, index) => {
    const marker = markerOf(index)
    const indent = ' '.repeat(marker.length + 1)
    return `${marker} ${blocksToMarkdown(item).replace(/\n(?!\n)/g, `\n${indent}`)}`.trimEnd()
  }).join('\n')
}

function paragraphToMarkdown(paragraph: Element): string {
  const texts = withoutMarkedEdges(markedTexts(paragraph))
  let markdown = ''
  let open: Mark[] = []
  let before = ''

  for (const [index, { text, marks }] of [
    ...texts,
    { text: '', marks: [] },
  ].entries()) {
    const firstToClose = open.findIndex(mark => !marks.includes(mark))
    let closing: Mark[] = []
    if (firstToClose !== -1)
      closing = open.slice(firstToClose).reverse()
    const kept = open.slice(0, open.length - closing.length)
    // The mark that goes on the longest is opened first, so it can stay open around the other.
    const opening = marks
      .filter(mark => !kept.includes(mark) && isWritten(text))
      .sort((a, b) => markedLength(texts, index, b) - markedLength(texts, index, a))
    open = [
      ...kept,
      ...opening,
    ]

    const last = Array.from(before).at(-1) ?? ' '
    const first = Array.from(text)[0] ?? ' '
    if (closing.length > 0 && opening.length > 0)
      markdown += closingDelimiter(closing, last) + openingDelimiter(opening, first)
    else if (closing.length > 0)
      markdown += closingDelimiter(closing, last, first)
    else if (opening.length > 0)
      markdown += openingDelimiter(opening, first, last)
    markdown += escapeText(text)
    before = text
  }
  return markdown.split('\n').map(line => escapeLineStart(line.trim())).join('\\\n')
}

/** Closes `marks` between the characters `inside` and `outside` them, where `outside` is undefined before another mark. */
function closingDelimiter(marks: Mark[], inside: string, outside?: string): string {
  const [inner, outer] = separatorsFor(inside, outside)
  return `${inner}${marks.map(mark => MARK_DELIMITERS[mark]).join('')}${outer}`
}

/** Opens `marks`, the mirror image of `closingDelimiter`. */
function openingDelimiter(marks: Mark[], inside: string, outside?: string): string {
  const [inner, outer] = separatorsFor(inside, outside)
  return `${outer}${marks.map(mark => MARK_DELIMITERS[mark]).join('')}${inner}`
}

function separatorsFor(inside: string, outside?: string): [inner: string, outer: string] {
  const isClear = outside !== undefined
    && (!isWritten(outside) || (isPunctuation(outside) && !isPunctuation(inside)))
  if (isClear)
    return ['', '']
  if (isPunctuation(inside))
    return [SEPARATING_LETTER, SEPARATING_PUNCTUATION]

  return ['', SEPARATING_PUNCTUATION]
}

/** The texts inside `node` with the marks around them, and each line break as "\n". */
function markedTexts(node: Node, marks: Mark[] = []): MarkedText[] {
  return Array.from(node.childNodes).flatMap((child) => {
    if (child.nodeName === 'BR')
      return { text: '\n', marks }
    if (child.nodeType === Node.TEXT_NODE) {
      return {
        text: child.textContent!.replaceAll(SEPARATING_LETTER, '').replace(/[\t\n\r ]+/g, ' '),
        marks,
      }
    }
    const mark = child.nodeName.toLowerCase()
    if (mark in MARK_DELIMITERS)
      return markedTexts(child, [...marks, mark as Mark])

    return markedTexts(child, marks)
  })
}

/** Takes the marks off whitespace where they start or end, as Markdown doesn't allow them there, and trims both ends. */
function withoutMarkedEdges(texts: MarkedText[]): MarkedText[] {
  const pieces = texts.flatMap(({ text, marks }) =>
    text.split(/^(\s+)|(\s+)$/).filter(Boolean).map(piece => ({ text: piece, marks })))
  const first = pieces.findIndex(({ text }) => isWritten(text))
  const end = pieces.length - pieces.slice().reverse().findIndex(({ text }) => isWritten(text))

  return pieces.slice(first, end).map((piece, index, all) => {
    if (isWritten(piece.text))
      return piece
    const from = all.slice(0, index).reverse().find(({ text }) => isWritten(text))
    const to = all.slice(index).find(({ text }) => isWritten(text))
    // A mark only goes on if no whitespace in between interrupts it, such as a line break without it.
    const between = all.slice(all.indexOf(from!), all.indexOf(to!) + 1)
    return {
      text: piece.text,
      marks: piece.marks.filter(mark => between.every(({ marks }) => marks.includes(mark))),
    }
  })
}

/** How many texts in a row have the mark, from `index` on. */
function markedLength(texts: MarkedText[], index: number, mark: Mark): number {
  const end = texts.findIndex(({ marks }, i) => i >= index && !marks.includes(mark))
  if (end === -1)
    return texts.length - index

  return end - index
}

function isWritten(text: string): boolean {
  return text.trim() !== ''
}

function isPunctuation(character: string): boolean {
  return /[\p{P}\p{S}]/u.test(character)
}

function escapeText(text: string): string {
  return text.replace(/[\\*_&]/g, '\\$&')
}

/** Keeps a line that starts like a list item from becoming one. */
function escapeLineStart(line: string): string {
  return line.replace(/^(\d*)([-+.)])(?=\s|$)/, '$1\\$2')
}
