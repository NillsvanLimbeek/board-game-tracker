import { DECIMAL_PATTERN } from '@/lib/constants/decimals'

export function parseDecimal(text: string): number | null {
  const normalized = text.trim().replace(',', '.')
  if (normalized === '')
    return null
  if (DECIMAL_PATTERN.test(normalized))
    return Number(normalized)

  return Number.NaN
}
