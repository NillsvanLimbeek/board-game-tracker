import * as v from 'valibot'

export const TagSchema = v.object({
  id: v.number(),
  name: v.string(),
})

export type Tag = v.InferOutput<typeof TagSchema>

/** A Tag as sent to the API: by name, whether it exists already or not. */
export const TagNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Enter a name for the Tag'),
)
