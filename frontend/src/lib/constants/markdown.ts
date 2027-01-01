import type { Mark } from '@/lib/types/markdown'

export const MARK_DELIMITERS: Record<Mark, string> = { strong: '**', em: '*' }

// Both are a zero-width space, which Markdown takes for a letter or for punctuation (ADR 0013).
export const SEPARATING_LETTER = '\u200B'
export const SEPARATING_PUNCTUATION = '&#8203;'

// Deeper levels start past the right edge of a 320px wide phone. Safari also loses text from some 250 levels on (ADR 0013).
export const MAX_LIST_LEVELS = 11

export const MARKDOWN_TEXT_CLASSES = 'wrap-break-word [&_:is(ul,ol)]:pl-6 [&_li]:mt-1 [&_ol]:list-decimal [&_strong]:font-bold [&_ul]:list-disc [&>*+*]:mt-3'

export const MUTED_ITALICS_CLASS = '[&_em]:text-muted'
