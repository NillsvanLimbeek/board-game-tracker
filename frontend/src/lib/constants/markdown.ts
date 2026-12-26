import type { Mark } from '@/lib/types/markdown'

export const MARK_DELIMITERS: Record<Mark, string> = { strong: '**', em: '*' }

// Both are a zero-width space, which Markdown takes for a letter or for punctuation (ADR 0013).
export const SEPARATING_LETTER = '\u200B'
export const SEPARATING_PUNCTUATION = '&#8203;'
