# Condensed rules

Each Game has a page for its Condensed rules. A user starts them with four empty Sections or by writing the first one, writes each Section on its own edit screen, and jumps between Sections with the chips on top.

## Sub-features

- `rules-start` adds the Sections Setup, A turn, Scoring and End.
- `rules-failed` shows an error when starting fails.
- `rules-count` shows the number of Sections on the Game page.
- `rules-write` changes a Section's heading and text, with bold, italic and lists.
- `rules-add` adds a Section at the end.
- `rules-save-failed` keeps the text on the edit screen when saving fails.
- `rules-leave` asks before leaving the edit screen with unsaved changes.
- `rules-jump` scrolls to a Section from its chip, and marks the chip of the Section in view.

## How to get to it (user POV)

- The card at the top of the Game page: `No condensed rules yet` before starting, `Condensed rules` after.
- The address `/games/<id>/condensed-rules`.
- The edit screen: the pencil or `Add text` on a Section, `Add section` in the header, or `Start empty` before starting.

## Driving it with verify

Preconditions: the baseline.

- **Open from the card.** `verify pw click "getByRole('link', { name: 'Cascadia' })"`, then `verify pw click "getByRole('link', { name: 'No condensed rules yet' })"`. The path is `/games/2/condensed-rules`, and the page says `Nothing written yet`.
- **Failing to start.** `verify pw route "**/api/games/*/condensed-rules" --status=500`, then `verify pw click "getByRole('button', { name: 'Start with sections' })"`. `Couldn't add the Sections. Try again.` shows. `verify pw unroute`.
- **Start.** `verify proof rules-before`, then `verify pw click "getByRole('button', { name: 'Start with sections' })"`. `verify pw --raw find "still empty"` shows `4 sections · 4 still empty`, and the navigation `Sections` has the chips Setup, A turn, Scoring and End.
- **Jump.** `verify pw click "getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Scoring' })"`. `verify pw --raw eval "() => document.querySelector('nav[aria-label=Sections] [aria-current=true]')?.textContent"` prints `"Scoring"`.
- **Count on the Game page.** `verify proof rules-jump`, then `verify pw click "getByRole('button', { name: 'Back' })"`. The path is `/games/2`, and the card's name is `Condensed rules 4 sections`.
- **Proof.** `verify db "SELECT s.heading, s.text FROM sections s JOIN games g ON g.id = s.game_id WHERE g.name = 'Cascadia' ORDER BY s.id"` returns the four headings in order, each with an empty text.
- **Write.** `verify pw goto /games/2/condensed-rules`, then `verify pw click "getByRole('link', { name: 'Add text to Setup' })"`. `verify pw click "getByRole('textbox', { name: 'Text' })"`, `verify pw click "getByRole('button', { name: 'Bold' })"`, `verify pw type "Deal tiles"`.
- **Leaving asks first.** `verify pw click "getByRole('button', { name: 'Cancel' })"` shows `Leave without saving?`. `verify pw click "getByRole('button', { name: 'Keep editing' })"`.
- **Failing to save.** `verify pw route "**/api/games/*/sections/*" --status=500`, then `verify pw click "getByRole('button', { name: 'Save' })"`. `Couldn't save. Your text is still here.` shows. `verify pw unroute`, then `verify pw click "getByRole('button', { name: 'Try again' })"`. The path is `/games/2/condensed-rules`, with `Deal tiles` in bold under Setup.
- **Add.** `verify pw click "getByRole('link', { name: 'Add section' })"`, `verify pw fill "getByRole('textbox', { name: 'Heading' })" "Habitats"`, `verify pw click "getByRole('button', { name: 'Save' })"`. The last chip is `Habitats`.
- **Proof of writing.** `verify proof rules-write`, then the query above: Setup has the text `**Deal tiles**`, and Habitats comes last.
- **Start empty.** `verify pw goto /games/4/condensed-rules`, then `verify pw click "getByRole('link', { name: 'Start empty' })"`. The path is `/games/4/condensed-rules/new`, and nothing is added until it's saved.
- **Open by address.** `verify pw goto /games/3/condensed-rules`. The page says `Nothing written yet`.

## Gotchas

- Condensed rules can be started only once per Game, and not removed. Use another Game, or `verify seed`, to start again.
- The page scrolls inside the app's column, not the window. `window.scrollY` stays 0, and `pw screenshot --full-page` shows no more than the screen: click a chip or scroll an element into view first.
- The sample Games have no Sections. Write them through the edit screen first.
- The text field is a rich text editor, not an input: click it and use `pw type`, not `pw fill`.
- Headless Chromium has no on-screen keyboard, so the toolbar's place above it is only covered by `frontend/e2e/write-section.spec.ts`.
