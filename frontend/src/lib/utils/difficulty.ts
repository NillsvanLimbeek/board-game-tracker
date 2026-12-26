import { DIFFICULTY_DECIMAL_PATTERN } from '@/lib/constants/difficulty'

export function parseDifficulty(text: string): number | null {
  const normalized = text.trim().replace(',', '.')
  if (normalized === '')
    return null
  if (DIFFICULTY_DECIMAL_PATTERN.test(normalized))
    return Number(normalized)

  return Number.NaN
}
