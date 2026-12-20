/** Retries after a failed query (network errors and 5xx only). */
export const MAX_QUERY_RETRIES = 2

/** How long fetched data counts as fresh before a query refetches it. */
export const QUERY_STALE_TIME_MS = 30_000

/** Query key for the list of Games (`GET /api/games`). */
export const GAMES_QUERY_KEY = ['games'] as const
