/** Drizzle wraps D1's error, so the message can be anywhere in the causes. */
export function isCausedBy(error: unknown, message: string): boolean {
  for (let cause = error; cause instanceof Error; cause = cause.cause) {
    if (cause.message.includes(message))
      return true
  }
  return false
}

export function isReferenceMissing(error: unknown): boolean {
  return isCausedBy(error, 'FOREIGN KEY constraint failed')
}
