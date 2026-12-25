# Condensed rules

Each Game has a page for its Condensed rules. A user starts them with four empty Sections, and jumps between Sections with the chips on top. Writing the text isn't possible in the app yet.

## Sub-features

- `rules-start` adds the Sections Setup, A turn, Scoring and End.
- `rules-failed` shows an error when starting fails.
- `rules-count` shows the number of Sections on the Game page.
- `rules-jump` scrolls to a Section from its chip, and marks the chip of the Section in view.

## How to get to it (user POV)

- The card at the top of the Game page: `No condensed rules yet` before starting, `Condensed rules` after.
- The address `/games/<id>/condensed-rules`.

## Driving it with verify

Preconditions: the baseline.

- **Open from the card.** `verify pw click "getByRole('link', { name: 'Cascadia' })"`, then `verify pw click "getByRole('link', { name: 'No condensed rules yet' })"`. The path is `/games/2/condensed-rules`, and the page says `Nothing written yet`.
- **Failing to start.** `verify pw route "**/api/games/*/condensed-rules" --status=500`, then `verify pw click "getByRole('button', { name: 'Start with sections' })"`. `Couldn't add the Sections. Try again.` shows. `verify pw unroute`.
- **Start.** `verify proof rules-before`, then `verify pw click "getByRole('button', { name: 'Start with sections' })"`. `verify pw --raw find "still empty"` shows `4 sections · 4 still empty`, and the navigation `Sections` has the chips Setup, A turn, Scoring and End.
- **Jump.** `verify pw click "getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Scoring' })"`. `verify pw --raw eval "() => document.querySelector('nav[aria-label=Sections] [aria-current=true]')?.textContent"` prints `"Scoring"`.
- **Count on the Game page.** `verify proof rules-jump`, then `verify pw click "getByRole('button', { name: 'Back' })"`. The path is `/games/2`, and the card's name is `Condensed rules 4 sections`.
- **Proof.** `verify db "SELECT s.heading, s.text FROM sections s JOIN games g ON g.id = s.game_id WHERE g.name = 'Cascadia' ORDER BY s.id"` returns the four headings in order, each with an empty text.
- **Open by address.** `verify pw goto /games/3/condensed-rules`. The page says `Nothing written yet`.

## Gotchas

- Condensed rules can be started only once per Game, and not removed. Use another Game, or `verify seed`, to start again.
- The page scrolls inside the app's column, not the window. `window.scrollY` stays 0, and `pw screenshot --full-page` shows no more than the screen: click a chip or scroll an element into view first.
- The sample Games have no Sections with text, and the app can't add any. How written text looks can't be verified through the user's path.
