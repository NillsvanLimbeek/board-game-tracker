/** Whether a query failed with `message` somewhere in its causes: Drizzle wraps D1's error. */
export function isCausedBy(error: unknown, message: string): boolean {
  for (let cause = error; cause instanceof Error; cause = cause.cause) {
    if (cause.message.includes(message))
      return true
  }
  return false
}

/** Whether a query failed because a row it refers to doesn't exist. */
export function isReferenceMissing(error: unknown): boolean {
  return isCausedBy(error, 'FOREIGN KEY constraint failed')
}
