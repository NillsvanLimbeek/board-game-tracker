import { CreateGameRequestSchema, DifficultySchema, TagNameSchema } from 'shared'
import * as v from 'valibot'
import { DIFFICULTY_DECIMAL_PATTERN } from '@/lib/constants/difficulty'

/**
 * Reads a typed Difficulty, accepting `,` or `.` as the decimal separator ("2,4" is 2.4).
 * Empty means no Difficulty (null); anything that isn't a plain decimal is NaN.
 */
export function parseDifficulty(text: string): number | null {
  const normalized = text.trim().replace(',', '.')
  if (normalized === '')
    return null
  return DIFFICULTY_DECIMAL_PATTERN.test(normalized)
    ? Number(normalized)
    : Number.NaN
}

/**
 * The add form's fields as typed, checked with the `POST /api/games` rules: the
 * Difficulty text is read as a number first. Outputs a valid request body.
 */
export const AddGameFormSchema = v.object({
  name: CreateGameRequestSchema.entries.name,
  difficulty: v.pipe(v.string(), v.transform(parseDifficulty), DifficultySchema),
  tags: v.array(TagNameSchema),
})

export type AddGameFormState = v.InferInput<typeof AddGameFormSchema>
