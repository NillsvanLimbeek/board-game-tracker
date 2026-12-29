# board-game-tracker verification map

The maintained source for verifying what users can do in the app. Read this index, then follow the matching feature file. The words in bold in `GLOSSARY.md` (Game, Tag, Expansion, Section, House rule) are used here the same way.

## Baseline preconditions

- `verify launch` printed `READY`, and `verify doctor` has no `FAIL`. `verify` is the function defined in [`../SKILL.md`](../SKILL.md).
- The database holds the 16 sample Games from `backend/scripts/seed-local-db.ts`. All but two have a Difficulty (`Dungeon Pages: Underboss` and `Mage Knight: Ultimate Edition` don't), all but two have a player count (`Arkham Horror: The Card Game` and `Mage Knight: Ultimate Edition` don't), and none have Tags, Expansions, Sections or House rules. `Cascadia` has id 2 and `Sky team` id 11.
- The browser is at `/`, with nothing in its local storage.

## Driving conventions

- Every recipe starts from the baseline. To get back to it: `verify seed`, `verify pw localstorage-clear`, `verify pw goto /`.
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
