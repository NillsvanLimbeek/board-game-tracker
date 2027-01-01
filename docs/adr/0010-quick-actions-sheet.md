# The quick actions sheet bends UDrawer around the highlighted item

A Game's quick actions open in a `UDrawer`, with a copy of the Game's row floating above the sheet and moving along with it. The sheet asks for confirmation in place, keeping its height, rather than opening a second dialog. `UDrawer` supports neither directly, so `BaseSheet`, `BaseActionsSheet` and `BaseDeleteConfirmation` adjust it. `BaseSheet` holds what every sheet in the app shares. An Expansion's quick actions on the Game page use the same sheet. Deleting a Section on the arrange screen, or a Section or House rule on its edit screen, uses it too, without actions or a highlighted item: it then opens on the confirmation, and Cancel closes it.

## Consequences

- The drawer's container doesn't clip, so the highlighted item can sit above the sheet.
- The sheet slides by its own height plus 10rem, to take the highlighted item and its glow off the screen too.
- Tapping the handle closes even a sheet that isn't dismissible, so the handle ignores taps while something is being deleted.
- Going back is blocked while something is being deleted, but not by the sheet, which stays free of routing. Everything that passes it a `deleteItem` wraps that in `useStayWhileRunning`.
- The actions and the confirmation share one grid cell, so the sheet is always as tall as the taller one. `invisible` hides the other view, which also keeps it from taps, the focus and screen readers.
- A failed deletion shows its error in place of the warning. The error's text is smaller, to fit one line on a narrow phone, inside a line of the same height.
- The question and warning are `aria-hidden`, because the sheet's own title and description already say them to screen readers.
