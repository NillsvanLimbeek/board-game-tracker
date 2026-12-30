# Untouched fields of an editor follow the newest saved version

An editor opens with what the device has cached (ADR 0005), and a newer version can arrive while it's open, such as after a change on another device. Each field the user hasn't changed then takes the newer value. A field they have changed keeps what they typed, and saving it replaces what's stored: the last save wins, per field. Everything around the fields, such as the Expansions to choose from, counts and warnings, always follows the current Game. When the item itself is deleted elsewhere, the editor stays open with the text.

## Considered Options

- **Keeping the whole Game as it was when the editor opened.** We did this with `useFirstDefined`, to protect typed text, and dropped it. Saving sends every field, so changing only a heading put an old text back over a newer one (#131). Choices and warnings went out of date too (#96, #117).
- **Following the newest version for every field.** Rejected: it would replace what the user is typing.
- **Refusing to save over a newer version, and asking which to keep.** Rejected: too much for a single user who rarely edits on two devices at once.

## Consequences

- An editor has to know which fields were changed, by comparing each with the saved version it last took over.
- A newer version arriving isn't an unsaved change, so leaving without typing doesn't ask for confirmation.
