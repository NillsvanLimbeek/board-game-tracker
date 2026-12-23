# The app renders in one phone-width column

The app is designed for a phone. On wider screens everything renders in a centred phone-width column instead of a separate desktop layout. `App.vue` is the only place that sets the width.

## Consequences

- `transform-gpu` on the column makes it the containing block for `position: fixed`, so bottom bars and full-screen overlays stay inside it. A page that shows the bottom bar needs bottom padding to keep its last item clear of it.
- Overlays (modals, slideovers, toasts) teleport into the column, not `<body>`.
- The page scrolls inside `[data-app-content]`, so fixed elements stay put. The window never scrolls, which leaves scrolling on navigation to `useScrollRestoration` instead of the router.
- Sizes are relative to the column (`%`, container units). `vw` units and `sm:`/`md:` breakpoints follow the window, even inside the column.
