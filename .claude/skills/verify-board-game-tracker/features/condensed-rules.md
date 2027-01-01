# Condensed rules

Each Game has a page for its Condensed rules. A user starts them with four empty Sections or by writing the first one, writes or deletes each Section on its own edit screen, jumps between Sections with the chips on top, reads the House rules that apply in between, and puts them in another order or deletes them on the arrange screen.

## Sub-features

- `rules-start` adds the Sections Setup, A turn, Scoring and End.
- `rules-failed` shows an error when starting fails.
- `rules-count` shows the number of Sections on the Game page, and of the House rules that apply.
- `rules-write` changes a Section's heading and text, with bold, italic and lists.
- `rules-add` adds a Section at the end.
- `rules-tag` makes a Section belong to an Expansion, and labels it with the name.
- `rules-hidden` leaves out the Sections of Expansions that are off, and lists those Expansions when that hides every Section.
- `rules-house` shows the House rules that apply: below their Section, or in one block at the top for the whole game.
- `rules-validate` shows an error at a missing heading.
- `rules-save-failed` keeps the text on the edit screen when saving fails.
- `rules-leave` asks before leaving the edit screen with unsaved changes.
- `rules-jump` scrolls to a Section from its chip, and marks the chip of the Section in view.
- `rules-arrange` puts the Sections in another order, by dragging or with the arrow keys.
- `rules-arrange-expansions` labels Sections with their Expansion on the arrange screen, and dims the hidden ones with the reason.
- `rules-arrange-house` counts each Section's House rules on the arrange screen, also those that are off or hidden.
- `rules-arrange-edit` opens a Section's edit screen from the arrange screen, after saving the new order.
- `rules-delete` deletes a Section from its edit screen or the arrange screen, after asking. Deleting the last one brings the start back. Its House rules move to the top, and it says so first.

## How to get to it (user POV)

- The card at the top of the Game page: `No condensed rules yet` before starting, `Condensed rules` after.
- The address `/games/<id>/condensed-rules`.
- The edit screen: the pencil (its accessible name is `Edit <heading>`), also for a hidden Section on the arrange screen, or `Add text` on a Section, `Add section` in the header, or `Start empty` before starting.
- The arrange screen: the sort icon in the header (`Arrange sections`), once there's a Section.
- The addresses `/games/<id>/condensed-rules/arrange`, `/games/<id>/condensed-rules/new` and `/games/<id>/condensed-rules/<section id>`.

## Driving it with verify

Preconditions: the baseline.

- **Open from the card.** `verify pw click "getByRole('link', { name: 'Cascadia' })"`, then `verify pw click "getByRole('link', { name: 'No condensed rules yet' })"`. The path is `/games/2/condensed-rules`, and the page says `Nothing written yet`.
- **Failing to start.** `verify pw route "**/api/games/*/condensed-rules" --status=500`, then `verify pw click "getByRole('button', { name: 'Start with sections' })"`. `Couldn't add the Sections. Try again.` shows. `verify pw unroute`.
- **Start.** `verify proof rules-before`, then `verify pw click "getByRole('button', { name: 'Start with sections' })"`. `verify pw --raw find "still empty"` shows `4 sections · 4 still empty`, and the navigation `Sections` has the chips Setup, A turn, Scoring and End.
- **Jump.** `verify pw click "getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Scoring' })"`. `verify pw --raw eval "() => document.querySelector('nav[aria-label=Sections] [aria-current=true]')?.textContent"` prints `"Scoring"`.
- **Count on the Game page.** `verify proof rules-jump`, then `verify pw click "getByRole('button', { name: 'Back' })"`. The path is `/games/2`, and the card's name is `Condensed rules 4 sections`.
- **Proof.** `verify db "SELECT s.heading, s.text FROM sections s JOIN games g ON g.id = s.game_id WHERE g.name = 'Cascadia' ORDER BY s.position, s.id"` returns the four headings in order, each with an empty text.
- **Write.** `verify pw goto /games/2/condensed-rules`, then `verify pw click "getByRole('link', { name: 'Add text to Setup' })"`. `verify pw click "getByRole('textbox', { name: 'Text' })"`, `verify pw click "getByRole('button', { name: 'Bold' })"`, `verify pw type "Deal tiles"`.
- **Leaving asks first.** `verify pw click "getByRole('button', { name: 'Cancel' })"` shows `Leave without saving?`. `verify pw click "getByRole('button', { name: 'Keep editing' })"`.
- **Failing to save.** `verify pw route "**/api/games/*/sections/*" --status=500`, then `verify pw click "getByRole('button', { name: 'Save' })"`. `Couldn't save. Your text is still here.` shows; look for it with `verify pw --raw find "Your text is still here"`. `verify pw unroute`, then `verify pw click "getByRole('button', { name: 'Try again' })"`. The path is `/games/2/condensed-rules`, with `Deal tiles` in bold under Setup.
- **Missing heading.** `verify pw click "getByRole('link', { name: 'Add section' })"`, then `verify pw click "getByRole('button', { name: 'Save' })"`. `verify pw --raw find "Add a heading"` finds the error, and the path is still `/games/2/condensed-rules/new`.
- **Add.** `verify pw fill "getByRole('textbox', { name: 'Heading' })" "Habitats"`, `verify pw click "getByRole('button', { name: 'Save' })"`. The last chip is `Habitats`.
- **Change a heading, with italic and a list.** `verify pw click "getByRole('link', { name: 'Edit A turn' })"`, `verify pw fill "getByRole('textbox', { name: 'Heading' })" "Your turn"`, `verify pw click "getByRole('textbox', { name: 'Text' })"`, `verify pw click "getByRole('button', { name: 'Italic' })"`, `verify pw type "Draft"`, `verify pw click "getByRole('button', { name: 'Italic' })"`, `verify pw press Enter`, `verify pw click "getByRole('button', { name: 'Bulleted list' })"`, `verify pw type "Pick a tile"`.
- **Going back asks too.** `verify pw go-back` shows `Leave without saving?`, and the path stays. Click `Keep editing`, then `Save`. The second chip is `Your turn`.
- **Discard.** `verify pw click "getByRole('link', { name: 'Edit Your turn' })"`, fill the heading with `Nope`, click `Cancel`, then `verify pw click "getByRole('button', { name: 'Discard changes' })"`. The path is `/games/2/condensed-rules`, and the second chip is still `Your turn`.
- **Proof of writing.** `verify pw reload`, `verify proof rules-write`, then the query above: Setup has the text `**Deal tiles**`, Your turn has `*Draft*`, an empty line and `- Pick a tile`, and Habitats comes last.
- **Tag with an Expansion.** Add the Expansion `Landmarks` on the Game page (`expansions.md`) first: without any, the edit screen has no choice. `verify pw goto /games/2/condensed-rules`, `verify pw click "getByRole('link', { name: 'Edit Habitats' })"`, `verify pw click "getByRole('group', { name: 'Expansion' }).getByRole('button', { name: 'Landmarks' })"`, then `Save`. `Landmarks` shows beside the heading, also after `verify pw reload`.
- **Hide.** `verify pw goto /games/2`, `verify pw click "getByRole('switch', { name: 'Landmarks' })"`. The card counts one Section less. Click it: `Habitats` is gone from the page and the chips.
- **Choose an Expansion that's off.** `verify pw click "getByRole('link', { name: 'Add section' })"`, `verify pw click "getByRole('group', { name: 'Expansion' }).getByRole('button', { name: 'Landmarks' })"`. `Landmarks is off, so this section is hidden for now.` shows. `Cancel`, then `Discard changes`.
- **Every Section hidden.** On a Game whose Sections all belong to Expansions that are off, the page says `Every section is from an expansion that's off`, and the subtitle and the card end in `all hidden`. A switch there shows its Sections. With `verify pw route "**/api/games/*/expansions/*" --status=500` it goes back, with a toast that names the Expansion. `verify pw unroute`, and switch `Landmarks` on again on the Game page.
- **Arrange.** `verify pw goto /games/2/condensed-rules`, `verify pw click "getByRole('link', { name: 'Arrange sections' })"`. The title is `Arrange`. Then `verify pw click "getByRole('button', { name: 'Move Setup' })"` and `verify pw press ArrowDown`. `verify pw --raw find "moved to position"` shows `Setup moved to position 2 of 5`. To drag instead of pressing the arrow key: `verify pw run-code "async page => { const from = await page.getByRole('button', { name: 'Move Setup' }).boundingBox(); const to = await page.getByRole('button', { name: 'Move Your turn' }).boundingBox(); await page.mouse.move(from.x + 20, from.y + 30); await page.mouse.down(); await page.mouse.move(to.x + 20, to.y + 30, { steps: 10 }); await page.waitForTimeout(300) }"`. `verify proof rules-dragging` shows the lifted row with `Moving to position 2`. Let go with `verify pw run-code "async page => { await page.mouse.up() }"`.
- **Narrow phone.** `verify pw resize 320 800`, then `verify pw goto /games/2/condensed-rules`. The header button reads `Add`, its accessible name is still `Add section`, and the buttons stay 20px from the edges. On the arrange screen, `Arrange` isn't cut off. `verify pw resize 390 844` brings back `Add section`.
- **Failing to save the order.** `verify pw route "**/condensed-rules/order" --status=500`, then `verify pw click "getByRole('button', { name: 'Done' })"`. `Couldn't save the order.` shows. `verify pw click "getByRole('button', { name: 'Cancel' })"` asks `Leave without saving?`; click `Keep editing`. `verify pw unroute`, then click `Try again`. The path is `/games/2/condensed-rules`, and the first chips are Your turn and Setup.
- **Proof of arranging.** `verify pw reload`, `verify proof rules-arrange`, then the query above returns the headings in the new order.
- **Expansions while arranging.** Give a Section the Expansion `Landmarks` and switch it off on the Game page. On the arrange screen its row is dimmed, with `Hidden · Landmarks is off`. Switched on, the row has the label `Landmarks`.
- **Edit while arranging.** On the arrange screen, `verify pw click "getByRole('button', { name: 'Edit Setup' })"`. A new order is saved first, or `Couldn't save the order.` shows, where `Try again` opens the edit screen too. `Save` and `Cancel` on the edit screen lead back to the arrange screen.
- **Delete while arranging.** On the arrange screen, `verify pw click "getByRole('button', { name: 'Delete Scoring' })"` asks `Delete Scoring?`. `verify pw route "**/api/games/*/sections/*" --status=500`, then `verify pw click "getByRole('button', { name: 'Delete section' })"`. `Couldn't delete the Section. Try again.` shows. `verify pw unroute`, then click `Delete section` again. The row is gone, and the path is still `/games/2/condensed-rules/arrange`. `verify proof rules-delete`, then the query above no longer returns `Scoring`.
- **Delete while editing.** On a Section's edit screen, `verify pw click "getByRole('button', { name: 'Delete section' })"` asks about its saved heading, such as `Delete End?`. `verify pw route "**/api/games/*/sections/*" --status=500`, then `verify pw click "getByRole('dialog').getByRole('button', { name: 'Delete section' })"`. `Couldn't delete it. Try again.` shows. `verify pw unroute`, then click it again. It leads back to the Condensed rules or the arrange screen, wherever the edit screen was opened from, without asking about unsaved changes.
- **House rules.** On a Game with the Sections Setup and End, write the House rule `No snacks.` for the whole game and `Start with five.` for Setup (`house-rules.md`). `verify pw goto /games/<id>/condensed-rules`. `No snacks.` is in the block `House rules · Whole game` at the top, `Start with five.` in a yellow note below Setup, and the subtitle ends in `2 house rules`. The card on the Game page says `2 sections · 2 house rules inside`. `verify proof rules-house`.
- **A House rule that's off.** Switch `Start with five.` off in the list of House rules. It's gone from the Condensed rules, and both counts say `1 house rule`. On the arrange screen, the line under Setup still ends in `1 house rule`.
- **Delete a Section with House rules.** On the arrange screen or Setup's edit screen, deleting Setup says `Its 1 house rule isn't lost: it moves to the whole-game house rules at the top. This can't be undone.` Confirm, and switch `Start with five.` on again. It's in the block at the top.
- **Delete the last one.** On a Game with a single Section, deleting it on the arrange screen or its edit screen leads to `/games/<id>/condensed-rules`, which says `Nothing written yet`. `Back` there leads to the Game page, with the card `No condensed rules yet`.
- **Start empty.** `verify pw goto /games/4/condensed-rules`, then `verify pw click "getByRole('link', { name: 'Start empty' })"`. The path is `/games/4/condensed-rules/new`, and nothing is added until it's saved.
- **Open by address.** `verify pw goto /games/3/condensed-rules`. The page says `Nothing written yet`.
- **Not found.** `verify pw goto /games/2/condensed-rules/999`. The page says `Section not found`.

## Gotchas

- Reloading or using `pw goto` with unsaved changes opens the browser's own dialog, which blocks every later command. `verify pw dialog-accept` leaves the page, `verify pw dialog-dismiss` stays.
- The route in _Failing to save_ only fails changes. Adding a Section fails with `**/api/games/*/sections`.
- Condensed rules can't be started while the Game has Sections. Use another Game, delete them all on the arrange screen, or `verify seed`, to start again.
- The page scrolls inside the app's column, not the window. `window.scrollY` stays 0, and `pw screenshot --full-page` shows no more than the screen: click a chip or scroll an element into view first.
- The sample Games have no Sections. Write them through the edit screen first.
- The text field is a rich text editor, not an input: click it and use `pw type`, not `pw fill`.
- Headless Chromium has no on-screen keyboard, so the toolbar's place above it is only covered by `frontend/e2e/write-section.spec.ts`.
