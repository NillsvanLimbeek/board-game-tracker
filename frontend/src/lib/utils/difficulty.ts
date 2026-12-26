import { DIFFICULTY_DECIMAL_PATTERN } from '@/lib/constants/difficulty'

export function parseDifficulty(text: string): number | null {
  const normalized = text.trim().replace(',', '.')
  if (normalized === '')
    return null
  return DIFFICULTY_DECIMAL_PATTERN.test(normalized)
    ? Number(normalized)
    : Number.NaN
}
