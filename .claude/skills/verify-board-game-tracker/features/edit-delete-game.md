# Edit or delete a Game

A user changes a Game's name, player count, Difficulty and Tags on the edit page, or deletes the Game from its quick actions sheet after confirming.

## Sub-features

- `manage-sheet` opens and dismisses the quick actions sheet.
- `manage-edit` saves changes and returns to where the user came from.
- `manage-edit-failed` keeps the form and shows an error when saving fails.
- `manage-edit-close` leaves the edit page without saving and without asking.
- `manage-delete` deletes the Game after a second tap.
- `manage-delete-failed` keeps the question open and shows an error when deleting fails.
- `manage-delete-cancel` returns from the question to the actions.
- `manage-not-found` says so when the address of a Game doesn't exist.

## How to get to it (user POV)

- `Quick actions for <name>`, the button at the end of a Game's row in the Library and in search results: both `Edit game` and `Delete game`.
- `Edit game`, the pencil at the top of the Game page: editing only.
- The address `/games/<id>/edit`.

## Driving it with verify

Preconditions: the baseline.

- **Open the sheet.** `verify pw click "getByRole('button', { name: 'Quick actions for Cascadia' })"`. A dialog `Quick actions for Cascadia` appears, and the path is `/?actions=2`.
- **Dismiss it.** `verify pw press Escape`. The dialog is gone, and the path is `/`.
- **Edit from the sheet.** Open it again and `verify pw click "getByRole('button', { name: 'Edit game' })"`. The path is `/games/2/edit`, with the Game's values filled in.
- **Taken name.** `verify pw fill "getByLabel('Name')" "hanabi"`. `This Game is already in your library` shows.
- **Failing to save.** `verify pw fill "getByLabel('Name')" "Azul"`, `verify pw route "**/api/games/*" --status=500`, then `verify pw click "getByRole('button', { name: 'Save' })"`. `Couldn't save the Game. Try again.` shows, and the path is still `/games/2/edit`. `verify pw unroute`.
- **Save.** `verify pw click "getByRole('button', { name: 'Save' })"`. The path is `/`, and the listed Games hold `Azul` in alphabetical order and no `Cascadia`.
- **Edit from the Game page.** `verify pw click "getByRole('link', { name: 'Azul' })"`, then `verify pw click "getByRole('link', { name: 'Edit game' })"`. Fill the name with `Nope` and `verify pw click "getByRole('button', { name: 'Close' })"`. The path is `/games/2`, and the heading still reads `Azul`.
- **Change and clear the player count.** The line under the name reads `1–4 players · Difficulty 1.85`. Click `Edit game`, `verify pw fill "getByLabel('Minimum players')" "4"`, and click `Save`. It reads `4 players · Difficulty 1.85`. Click `Edit game`, fill `Minimum players` and `Maximum players` with `""`, and click `Save`. It reads `Difficulty 1.85`.
- **Ask to delete.** `verify pw click "getByRole('button', { name: 'Back' })"`, `verify pw click "getByRole('button', { name: 'Quick actions for Azul' })"`, `verify pw click "getByRole('button', { name: 'Delete game' })"`. The dialog is now called `Delete Azul?`, and `verify db "SELECT name FROM games WHERE id = 2"` still returns the Game.
- **Cancel.** `verify pw click "getByRole('button', { name: 'Cancel' })"`. `Edit game` is back in the dialog.
- **Failing to delete.** Click `Delete game`, `verify proof manage-delete-ask`, `verify pw route "**/api/games/*" --status=500`, and click `Delete game` again. `Couldn't delete the Game. Try again.` shows in the dialog, which is still called `Delete Azul?`. `verify pw unroute`.
- **Delete.** Click `Delete game` once more. The dialog closes, and the listed Games no longer hold `Azul`.
- **Proof.** `verify proof manage-delete`, and `verify db "SELECT count(*) AS games FROM games"` returns 15.
- **Edit from search.** `verify pw goto "/search?q=hanabi"`, `verify pw click "getByRole('button', { name: 'Quick actions for Hanabi' })"`, then click `Edit game`. The path is `/games/14/edit`, and `Close` returns to `/search?q=hanabi`.
- **Edit by address.** `verify pw goto /games/3/edit`, then click `Close`. The path is `/`.
- **Not found.** `verify pw goto /games/99/edit`. The heading reads `Game not found`. `/games/99` shows the same.

## Gotchas

- `Delete game` names both the button that asks and the one that confirms. Check the dialog's name before the second click.
- A Tag disappears along with the last Game carrying it, on editing and on deleting.
- Deleting a Game takes its Expansions and Condensed rules along.
- On touch, the sheet also closes by swiping it down or tapping above it. `frontend/e2e/delete-game.spec.ts` covers those.
