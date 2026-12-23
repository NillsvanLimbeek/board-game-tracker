/** The search screen's query parameter holding the typed text. */
export const SEARCH_TEXT_QUERY_PARAM = 'q'

/** The search screen's query parameter holding the id of the active Tag. */
export const SEARCH_TAG_QUERY_PARAM = 'tag'

/** How loosely Fuse.js matches Games: its own defaults find Cascadia for "mars". */
export const GAME_SEARCH_OPTIONS = {
  threshold: 0.3,
  ignoreLocation: true,
  ignoreDiacritics: true,
  includeMatches: true,
  // Match word by word, in any order. By default one matching word is enough, so typing more would find more.
  useTokenSearch: true,
  tokenMatch: 'all',
} as const

/** The letters that keep their stroke or shape when accents are stripped, and how they're typed without. */
export const PLAIN_LETTERS: Record<string, string> = {
  ł: 'l',
  đ: 'd',
  ø: 'o',
  ħ: 'h',
  ŧ: 't',
  ı: 'i',
  ß: 'ss',
}
