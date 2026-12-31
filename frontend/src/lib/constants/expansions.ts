export const DUPLICATE_EXPANSION_MESSAGE = 'This Game already has this Expansion'

export const EXPANSION_LOOK_CLASSES = 'bg-expansion/25 text-text ring-2 ring-expansion ring-inset'

// One at a time, so quick taps on a switch reach the server in the order they were made. Renaming
// shares it, since both answer with the whole Expansion.
export const UPDATE_EXPANSION_SCOPE = { id: 'update-expansion' }
