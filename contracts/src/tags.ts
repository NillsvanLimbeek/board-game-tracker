import * as v from 'valibot'

export const TagSchema = v.object({
  id: v.number(),
  name: v.string(),
})

export type Tag = v.InferOutput<typeof TagSchema>

export const TagNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Enter a name for the Tag'),
)
