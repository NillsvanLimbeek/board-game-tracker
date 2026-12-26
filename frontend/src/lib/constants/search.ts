export const SEARCH_TEXT_QUERY_PARAM = 'q'

export const SEARCH_TAG_QUERY_PARAM = 'tag'

/** Fuse.js's own defaults find Cascadia for "mars". */
export const GAME_SEARCH_OPTIONS = {
  threshold: 0.3,
  ignoreLocation: true,
  ignoreDiacritics: true,
  includeMatches: true,
  // Match word by word, in any order. By default one matching word is enough, so typing more would find more.
  useTokenSearch: true,
  tokenMatch: 'all',
} as const

/** Stripping accents leaves these as they are. */
export const PLAIN_LETTERS: Record<string, string> = {
  ł: 'l',
  đ: 'd',
  ø: 'o',
  ħ: 'h',
  ŧ: 't',
  ı: 'i',
  ß: 'ss',
}
