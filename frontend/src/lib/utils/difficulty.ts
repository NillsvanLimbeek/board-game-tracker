import { DIFFICULTY_DECIMAL_PATTERN } from '@/lib/constants/difficulty'

/**
 * Reads a typed Difficulty, accepting `,` or `.` as the decimal separator ("2,4" is 2.4).
 * Empty means no Difficulty (null); anything that isn't a plain decimal is NaN.
 */
export function parseDifficulty(text: string): number | null {
  const normalized = text.trim().replace(',', '.')
  if (normalized === '')
    return null
  if (DIFFICULTY_DECIMAL_PATTERN.test(normalized))
    return Number(normalized)

  return Number.NaN
}
