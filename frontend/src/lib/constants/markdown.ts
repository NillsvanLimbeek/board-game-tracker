import type { Mark } from '@/lib/types/markdown'

export const MARK_DELIMITERS: Record<Mark, string> = { strong: '**', em: '*' }

// Both are a zero-width space, which Markdown takes for a letter or for punctuation (ADR 0013).
export const SEPARATING_LETTER = '\u200B'
export const SEPARATING_PUNCTUATION = '&#8203;'

// On a 320px wide phone, level 11 has only 24px left for its text in the House rules list (ADR 0013).
export const MAX_LIST_LEVELS = 11

// From level 4 on, lists are indented less, to leave room for their text. A list that its item starts with isn't,
// as its first marker is on the same line as the item's own.
export const MARKDOWN_TEXT_CLASSES = 'wrap-break-word [&_:is(ul,ol)]:pl-6 [&_li_li_li>*+:is(ul,ol)]:pl-2 [&_li]:mt-1 [&_ol]:list-decimal [&_strong]:font-bold [&_ul]:list-disc [&>*+*]:mt-3'

export const MUTED_ITALICS_CLASS = '[&_em]:text-muted'
