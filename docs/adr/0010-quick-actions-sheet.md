# The quick actions sheet bends UDrawer around the highlighted Game

A Game's quick actions open in a `UDrawer`, with a copy of the Game's row floating above the sheet and moving along with it. The sheet asks for confirmation in place, keeping its height, rather than opening a second dialog. `UDrawer` supports neither directly, so `QuickActionsSheet` and `DeleteGameConfirmation` adjust it.

## Consequences

- The drawer's container doesn't clip, so the highlighted Game can sit above the sheet.
- The sheet slides by its own height plus 10rem, to take the highlighted Game and its glow off the screen too.
- Tapping the handle closes even a sheet that isn't dismissible, so the handle ignores taps while a Game is being deleted.
- The actions and the confirmation share one grid cell, so the sheet is always as tall as the taller one. `invisible` hides the other view, which also keeps it from taps, the focus and screen readers.
- A failed deletion shows its error in place of the warning. The error's text is smaller, to fit one line on a narrow phone, inside a line of the same height.
- The question and warning are `aria-hidden`, because the sheet's own title and description already say them to screen readers.
