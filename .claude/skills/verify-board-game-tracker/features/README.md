# board-game-tracker verification map

The maintained source for verifying what users can do in the app. Read this index, then follow the matching feature file. The words in bold in `GLOSSARY.md` (Game, Tag, Expansion, Section, House rule) are used here the same way.

## Baseline preconditions

- `verify launch` printed `READY`, and `verify doctor` has no `FAIL`. `verify` is the function defined in [`../SKILL.md`](../SKILL.md).
- The database holds the 16 sample Games from `backend/scripts/seed-local-db.ts`. All but two have a Difficulty (`Dungeon Pages: Underboss` and `Mage Knight: Ultimate Edition` don't), all but two have a player count (`Arkham Horror: The Card Game` and `Mage Knight: Ultimate Edition` don't), and none have Tags, Expansions, Sections or House rules. `Cascadia` has id 2 and `Sky team` id 11.
- The browser is at `/`, with nothing in its local storage.

## Awkward baseline

`verify launch --awkward` and `verify seed --awkward` replace the sample Games with the 4 from `scripts/awkward-library.ts`, added through the API. Recipes that need it say so. Ids count from 1 over all Games:

- **Spirit Island** (Game 1) has a long Tag, Expansions, Sections and House rules:
  - Expansions: 1 `Jagged Earth`, 2 `Jagged Earth 2` (off), 3 `The Lost Legion Expansion with Every…` (84 characters), 4 `Donaudampfschifffahrts…` (92 characters without a space), 5 `Feather & Flame` (off, without Sections or House rules).
  - Sections: 1 `Setup`, 2 `Scoring` (Expansion 3), 3 `Combat and movement` (Expansion 4), 4 `Events` (Expansion 1), 5 `Extra board` (Expansion 2, so hidden), 6 `Deep list` (11 levels), 7 `Empty step` and 8 `Empty bullet` (a list nested under an item without text), 9 with a long heading and no text.
  - House rules for the whole game: 1 `No snacks on the board.`, 2 `Play with open hands.` (off), 3 `Skip the second board.` (Expansion 2, so hidden), 8 a list of 11 levels.
  - House rules with a Section: 4 `Start with five cards.` and 5 `Shuffle the events twice.` (Expansion 1) for `Setup`, 6 `The extra board is always in play.` for the hidden `Extra board`, 7 `Count blight double.` for `Scoring` (Expansion 3, off), 9 a list under an item without text for `Empty step`.
- **Everdell** (Game 2) has only Sections of Expansions that are off: 10 `Pearls` of 6 `Pearlbrook`, and 11 `Deluxe pearls` of 7 `Pearlbrook Deluxe`. House rule 10 belongs to `Pearls`.
- **Mage Knight: Ultimate Edition — with every expansion in the box** (Game 3) has only a name.
- **Rindfleischetikettierungs…** (Game 4) has a name without a space, and a player count.

## Driving conventions

- Every recipe starts from the baseline. To get back to it: `verify seed` (or `verify seed --awkward`), `verify pw localstorage-clear`, `verify pw goto /`.
- Bullets within a recipe build on each other, in order.
- Commands are literal. Two readings return often, and are named in the recipes:
  - **the path**: `verify pw --raw eval "() => location.pathname + location.search"`
  - **the listed Games**: `verify pw --raw eval "() => [...document.querySelectorAll('[data-testid=game-name]')].map(e => e.textContent)"`

## Proof and skip reporting

- Each recipe ends in a **Proof** bullet. The standards are under _Evidence_ in `../SKILL.md`.
- Name proofs after the sub-feature ID (`verify proof add-save`).
- A feature with several entry points is verified once each of them was driven. Report the ones you skipped.
- When a path can't be reached, report the command you tried and the precondition that was missing.

## Feature entry contract

An H1 and one paragraph on what the user can do, then four H2s in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify`, `Gotchas`. Leave out implementation details: only user paths, stable handles, required state, commands and what they show.

## Features

- [Add a Game](add-game.md): the form, its errors, and the page that confirms it.
- [Find a Game](find-game.md): the Library, filtering by Tag, searching, and the last opened Game.
- [Edit or delete a Game](edit-delete-game.md): the quick actions sheet and the edit page.
- [Expansions](expansions.md): adding, switching, renaming and deleting them on the Game page.
- [Condensed rules](condensed-rules.md): starting them, writing Sections, jumping between them and arranging them.
- [House rules](house-rules.md): writing them, giving them a Section and an Expansion, switching them on and off, and deleting them.
