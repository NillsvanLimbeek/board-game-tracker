# Expansions

On the Game page, a user lists the Expansions they own, switches each on or off for play, and renames or deletes them.

## Sub-features

- `expansion-add` adds one, switched on, at the end of the list.
- `expansion-validate` refuses an empty name or one this Game already has.
- `expansion-switch` turns one on or off, and remembers it.
- `expansion-rename` renames one in its row.
- `expansion-delete` deletes one after a second tap.
- `expansion-count` shows how many Sections and House rules each one has.
- `expansion-delete-sections` deletes its Sections and House rules too, and says how many first. Other House rules in those Sections stay, for the whole game, and it says so.
- `expansion-failed` shows an error when saving or deleting fails, keeping the typed name or the open question, and moving a switch back.

## How to get to it (user POV)

- Open a Game from the Library, from search or from the `Last opened` card. The list is under `Expansions owned`.
- The address `/games/<id>`.

## Driving it with verify

Preconditions: the baseline. **The rows** are read with `verify pw --raw eval "() => [...document.querySelectorAll('[data-testid=expansion-name]')].map(e => e.textContent)"`.

- **Open the Game.** `verify pw click "getByRole('link', { name: 'Cascadia' })"`. The rows are only `Base game`, which has no switch.
- **Empty name.** `verify pw click "getByRole('button', { name: 'Add expansion' })"`, `verify pw click "getByRole('button', { name: 'Add', exact: true })"`. `Enter a name` shows. `verify pw click "getByRole('button', { name: 'Cancel' })"`.
- **Add.** `verify pw click "getByRole('button', { name: 'Add expansion' })"`, `verify pw fill "getByRole('textbox', { name: 'Expansion name' })" "Landmarks"`, `verify pw click "getByRole('button', { name: 'Add', exact: true })"`. The rows are `Base game` and `Landmarks`.
- **Taken name.** Add `landmarks` the same way. `This Game already has this Expansion` shows. `verify pw click "getByRole('button', { name: 'Cancel' })"` closes the form.
- **Switch off.** `verify pw click "getByRole('switch', { name: 'Landmarks' })"`, then `verify pw reload`. `verify pw --raw eval "e => e.getAttribute('aria-checked')" "getByRole('switch', { name: 'Landmarks' })"` prints `"false"`.
- **Rename.** `verify pw click "getByRole('button', { name: 'Quick actions for Landmarks' })"`, `verify pw click "getByRole('button', { name: 'Rename' })"`, fill `Expansion name` with `Rivers`, `verify pw click "getByRole('button', { name: 'Save' })"`. The rows are `Base game` and `Rivers`.
- **Check what is stored.** `verify proof expansion-rename`, and `verify db "SELECT name, active FROM expansions"` returns `Rivers` with `active` 0.
- **Failing to switch.** `verify pw route "**/api/games/*/expansions/*" --status=500`, `verify pw click "getByRole('switch', { name: 'Rivers' })"`. A toast says `Couldn't save the switch for Rivers. Try again.`, and `aria-checked` is `"false"` again. Leave the route on for the next two.
- **Failing to rename.** Rename `Rivers` to `Lagoons` as above. `Couldn't rename the Expansion. Try again.` shows, with `Lagoons` still in the field. `verify pw click "getByRole('button', { name: 'Cancel' })"`.
- **Failing to delete.** `verify pw click "getByRole('button', { name: 'Quick actions for Rivers' })"`, then `verify pw click "getByRole('button', { name: 'Delete expansion' })"` twice. `Couldn't delete the Expansion. Try again.` shows in the dialog `Delete Rivers?`. `verify pw click "getByRole('button', { name: 'Cancel' })"` returns to the actions, and `verify pw press Escape` closes them. `verify pw unroute`.
- **Failing to add.** `verify pw route "**/api/games/*/expansions" --status=500`, then add `Lakes`. `Couldn't add the Expansion. Try again.` shows, with `Lakes` still in the field. `verify pw unroute`, click `Add` again, and the row appears.
- **Delete.** `verify pw click "getByRole('button', { name: 'Quick actions for Rivers' })"`, then `verify pw click "getByRole('button', { name: 'Delete expansion' })"` twice. In between, the dialog is called `Delete Rivers?`. The rows are `Base game` and `Lakes`.
- **Proof.** `verify proof expansion-delete`, and `verify db "SELECT name, active FROM expansions"` returns only `Lakes`, with `active` 1.
- **Count and delete with Sections.** Tag a Section of this Game with `Lakes` (_Tag with an Expansion_ in `condensed-rules.md`), then go back to the Game page. `verify pw --raw find "rule"` shows `+1 rule` in the row of `Lakes`. Delete `Lakes` as above. In between, the dialog says `Its 1 section will be deleted too. This can't be undone.` `verify db "SELECT heading FROM sections WHERE expansion_id IS NOT NULL"` returns nothing.
- **Delete with House rules.** Give one House rule the Expansion `Lakes`, and another one only a Section of `Lakes` (`house-rules.md`). Before deleting, the dialog says `Its 1 section and 1 house rule will be deleted too. 1 other house rule in its sections isn't lost: it moves to the whole-game house rules at the top. This can't be undone.` Afterwards only the second one is left, under `Whole game`.

## Gotchas

- Use `exact: true` for `Add`, which is also part of `Add expansion`.
- The switch moves before the change is saved. Only `reload` or `db` proves that it was.
- `active` is stored as 1 or 0.
