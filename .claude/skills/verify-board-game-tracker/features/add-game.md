# Add a Game

A user adds a Game to the Library with a name and, if they like, a player count, a Difficulty and Tags. A page then confirms it and leads back to the Library.

## Sub-features

- `add-open` opens the form from each entry point.
- `add-validate` shows an error at the field for a missing or taken name, a player count that is incomplete, below 1, not whole or with its maximum below its minimum, or a Difficulty outside 1–5 or with more than two decimals.
- `add-tags` picks existing Tags or creates new ones.
- `add-save` stores the Game and confirms it.
- `add-failed` keeps the form and shows an error when saving fails.
- `add-close` leaves without saving and without asking.

## How to get to it (user POV)

- `Add` at the top of the Library (its accessible name is `Add a game`).
- `Add a game` in the middle of an empty Library, where the button at the top is missing.
- The address `/games/new`.

## Driving it with verify

Preconditions: the baseline.

- **Open the form.** `verify pw click "getByRole('link', { name: 'Add a game' })"`. The heading reads `The basics`.
- **Missing name.** `verify pw click "getByRole('button', { name: 'Add to library' })"`. `verify pw --raw find "Enter a name"` finds the error.
- **Taken name.** `verify pw fill "getByLabel('Name')" "cascadia"`, then `verify pw --raw find "already in your"`. It shows `This Game is already in your library` while typing, before saving.
- **Incomplete player count.** `verify pw fill "getByLabel('Name')" "Wingspan"`, `verify pw fill "getByLabel('Minimum players')" "4"`, `verify pw click "getByRole('button', { name: 'Add to library' })"`. `verify pw --raw find "Fill in the maximum too"` finds the error under `Maximum players`.
- **Maximum below the minimum.** `verify pw fill "getByLabel('Maximum players')" "2"`, then click `Add to library`. `verify pw --raw find "below the minimum"` finds the error. `verify pw fill "getByLabel('Minimum players')" "1"` takes it away.
- **Difficulty out of range.** `verify pw fill "getByLabel('Difficulty')" "5.5"`, `verify pw click "getByRole('button', { name: 'Add to library' })"`. `verify pw --raw find "Enter a number"` shows `Enter a number from 1 to 5`, and the form stays.
- **Too many decimals.** `verify pw fill "getByLabel('Difficulty')" "2.345"`, then `verify pw click "getByRole('button', { name: 'Add to library' })"`. `verify pw --raw find "two decimals"` shows `Use at most two decimals`.
- **Decimal comma.** `verify pw fill "getByLabel('Difficulty')" "2,4"`. This is valid, and stored as 2.4.
- **New Tag.** `verify pw click "getByRole('combobox', { name: 'Tags' })"`, `verify pw type "Birds"`, `verify pw press Enter`. A button `Birds` appears in the field; clicking it takes the Tag off.
- **Failing to save.** `verify pw route "**/api/games" --status=500`, then `verify pw click "getByRole('button', { name: 'Add to library' })"`. `Couldn't add the Game. Try again.` shows, and the form stays filled in. `verify pw unroute`.
- **Save.** `verify pw click "getByRole('button', { name: 'Add to library' })"`. The heading reads `Wingspan is in your library!`, above `Game 17`.
- **Back to the Library.** `verify proof add-save`, then `verify pw click "getByRole('button', { name: 'Back to the library' })"`. The listed Games include `Wingspan`.
- **Existing Tag, then close.** Open the form again, fill in a name, `verify pw click "getByRole('combobox', { name: 'Tags' })"`, `verify pw click "getByRole('option', { name: 'Birds' })"`, `verify pw press Escape`. The button `Birds` is in the field. `verify pw click "getByRole('button', { name: 'Close' })"`. The path is `/`, and the count still reads `17 games`.
- **Open by address.** `verify pw goto /games/new`, then click `Close`. The path is `/`.
- **Empty Library.** `verify seed --empty`, `verify pw goto /`. `Your library is empty` shows, and the only `Add a game` link opens the same form.
- **Proof.** Before emptying the Library, `verify db "SELECT g.name, g.min_players, g.max_players, g.difficulty, t.name AS tag FROM games g LEFT JOIN game_tags gt ON gt.game_id = g.id LEFT JOIN tags t ON t.id = gt.tag_id WHERE g.name = 'Wingspan'"` returns one row: `Wingspan`, `1`, `2`, `2.4`, `Birds`.

## Gotchas

- The confirmation is still at `/games/new`. Check the heading, not the path.
- Names are compared ignoring case, for Games and for Tags.
- A Tag that was typed but not entered is saved too.
