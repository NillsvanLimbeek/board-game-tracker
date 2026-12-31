# House rules

Each Game has a list of House rules, which works without Condensed rules too. A user writes them on their own edit screen, can give each one a Section and an Expansion, and deletes them from that screen. In the list, each one has a switch.

## Sub-features

- `house-count` shows how many House rules apply right now on the Game page, and next to the total in the list. One that's off or hidden isn't counted.
- `house-empty` explains House rules when the Game has none.
- `house-write` adds or changes a House rule, with bold, italic and lists.
- `house-section` gives a House rule a Section, or none.
- `house-expansion` gives a House rule an Expansion, or none. Choosing a Section fills it in, until the user chooses one.
- `house-hidden` dashes a House rule that's on while its Expansion or that of its Section is off, outlines its switch, and says which. The edit screen says so too.
- `house-list` groups them: the whole game first, then the Sections in their own order.
- `house-switch` switches a House rule off and on in the list, and goes back with an error when saving fails.
- `house-validate` shows an error when there is no text.
- `house-save-failed` keeps the text on the edit screen when saving fails.
- `house-leave` asks before leaving the edit screen with unsaved changes.
- `house-delete` deletes a House rule from the edit screen, after asking.
- `house-section-deleted` keeps a House rule for the whole game when its Section is deleted.

## How to get to it (user POV)

- The yellow card `House rules` on the Game page.
- The address `/games/<id>/house-rules`.
- The edit screen: `Add your first rule` on the empty screen, `Add rule` in the header, or a House rule in the list.
- The addresses `/games/<id>/house-rules/new` and `/games/<id>/house-rules/<house rule id>`.

## Driving it with verify

Preconditions: the baseline.

- **Open from the card.** `verify pw click "getByRole('link', { name: 'Cascadia' })"`, then `verify pw click "getByRole('link', { name: 'House rules' })"`. The card said `None yet · Add one`. The path is `/games/2/house-rules`, and the page says `No house rules yet`.
- **Missing text.** `verify pw click "getByRole('link', { name: 'Add your first rule' })"`, then `verify pw click "getByRole('button', { name: 'Save' })"`. `Write your rule first.` shows, and the text field has the focus.
- **Failing to save.** `verify pw type "No snacks."`, `verify pw route "**/api/games/*/house-rules" --status=500`, then `verify pw click "getByRole('button', { name: 'Save' })"`. `verify pw --raw find "Your text is still here"` finds the error. `verify pw unroute`, then `verify pw click "getByRole('button', { name: 'Try again' })"`. The path is `/games/2/house-rules`, with `No snacks.` under `Whole game`.
- **Switch it off.** `verify pw route "**/api/games/*/house-rules/*" --status=500`, then `verify pw click "getByRole('switch', { name: 'No snacks.' })"`. A toast says `Couldn't save the switch for a house rule. Try again.` and the switch is on. `verify pw unroute`, then click it again. The card says `Off · not used`, the header says `1 rule · none apply right now`, and `verify db "SELECT text, active FROM house_rules"` returns `0`. Click it once more to switch it on.
- **Give it a Section.** Start the Condensed rules (`condensed-rules.md`) first: without Sections, the edit screen has no choice. `verify pw goto /games/2/house-rules`, `verify pw click "getByRole('link', { name: 'No snacks.' })"`, `verify pw click "getByRole('group', { name: 'Section' }).getByRole('button', { name: 'Setup' })"`.
- **Leaving asks first.** `verify pw click "getByRole('button', { name: 'Cancel' })"` shows `Leave without saving?`. `verify pw click "getByRole('button', { name: 'Keep editing' })"`, then `Save`. The House rule is under `Setup`.
- **Proof.** `verify pw reload`, `verify proof house-section`, then `verify db "SELECT h.text, s.heading FROM house_rules h LEFT JOIN sections s ON s.id = h.section_id ORDER BY h.id"` returns `No snacks.` with `Setup`.
- **Give it an Expansion.** Add the Expansion `Landmarks` on the Game page (`expansions.md`) first: without any, the edit screen has no choice. On the edit screen of `No snacks.`, `verify pw click "getByRole('group', { name: 'Expansion' }).getByRole('button', { name: 'Landmarks' })"`, then `Save`. The card has the label `Landmarks`, and `verify db "SELECT text, expansion_id FROM house_rules"` returns its id.
- **Hide it.** Switch `Landmarks` off on the Game page, where the card `House rules` now says `None apply right now`. In the list, the card says `Hidden · Landmarks is off`, its switch is on but outlined, and the edit screen says `Landmarks is off, so this rule is hidden for now.`
- **Filled in from the Section.** With a Section tagged with `Landmarks` (`condensed-rules.md`) and `Landmarks` on, open `/games/2/house-rules/new` and choose that Section. `Landmarks` is chosen, with `Filled in from the section. Tap to change.` Choose `Base game`, then another Section: `Base game` stays chosen. `Cancel`, then `Discard changes`.
- **Delete its Section.** Delete `Setup` on the arrange screen (`condensed-rules.md`). The House rule is under `Whole game`, and the query returns it without a heading.
- **Delete.** `verify pw click "getByRole('link', { name: 'No snacks.' })"`, `verify pw route "**/api/games/*/house-rules/*" --status=500`, `verify pw click "getByRole('button', { name: 'Delete house rule' })"` asks `Delete this house rule?`. `verify pw click "getByRole('dialog').getByRole('button', { name: 'Delete house rule' })"` shows `Couldn't delete it. Try again.` `verify pw unroute`, then click it again. The page says `No house rules yet`, and the query returns nothing.
- **Not found.** `verify pw goto /games/2/house-rules/999`. The page says `House rule not found`.

## Gotchas

- The text field is a rich text editor, not an input: click it and use `pw type`, not `pw fill`.
- Reloading or using `pw goto` with unsaved changes opens the browser's own dialog, as in `condensed-rules.md`.
- Headless Chromium has no on-screen keyboard, so the summary that replaces the Sections and Expansions is only covered by `frontend/e2e/house-rules.spec.ts`.
