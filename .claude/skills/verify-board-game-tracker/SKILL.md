---
name: verify-board-game-tracker
description: Launch the board-game-tracker web app on its own port and database, drive it in a real browser like a user, and save proof. Use when a change to the frontend, the API or the database schema needs to be shown working in the running app, before and after a refactor that should keep the app looking the same, when asked to verify, try out or screenshot a feature, or to reproduce a bug.
---

# Verify board-game-tracker

The app is a phone-width Vue SPA with a Hono API and a D1 (SQLite) database, all served by one Vite dev server. There is no login. The browser is the surface to verify. The API under `/api/games` is only a second view of what the browser stored.

`scripts/verify.ts` does the launching, driving and cleaning up. Start every Bash call from the repo root with this function, since shell functions don't persist between calls:

```sh
verify() { .claude/skills/verify-board-game-tracker/scripts/verify.ts "$@"; }
```

A run goes: `launch`, `doctor`, drive a feature from [`features/README.md`](features/README.md), `proof`, `cleanup`. For a refactor that should keep the app looking the same, go by [Compare the look](#compare-the-look) instead.

This doesn't replace the e2e specs (`pnpm test:e2e <spec>`), which guard behaviour in CI.

## Launch

```sh
verify launch                      # 16 sample Games
verify launch "Brass" "Cascadia"   # only these Games, with ids from 1
verify launch --empty              # an empty Library
verify launch --awkward            # a few Games whose data is hard to show
```

This migrates and seeds a new database in `backend/.wrangler/verify-state/`, starts Vite on the first free port from 5373, and opens headless Chromium as a Pixel 7. It takes about 5 seconds. The app is usable once it prints `READY <url>, evidence in <directory>/`: by then the page is served and `GET /api/games` has read the database.

Prerequisites: `pnpm install`, and once `pnpm --filter frontend exec playwright install chromium`.

**When to use `--awkward`.** Verify with the awkward data, on top of the tidy baseline, when a change touches how names, Tags, Expansions, Sections, House rules or their Markdown are shown, edited or searched. It holds long and unbroken names, Expansions with overlapping names, Expansions that are on and off, and deeply nested lists. [`features/README.md`](features/README.md#awkward-baseline) lists it with its ids.

**Isolation.** The instance runs beside the user's `pnpm dev` (port 5173, `backend/.wrangler/state/`), which you leave alone. Each checkout holds one instance, and a second `launch` refuses. For two at once, use two git worktrees. The e2e tests can run beside it: they test a build, with their own port and database.

The server serves the working tree with hot reload, so source edits show without a relaunch. Relaunch after adding a migration or changing dependencies.

## Doctor

```sh
verify doctor
```

Read-only. It checks that the server is the process `launch` started, holds the port, serves this app, answers the API, has every migration, and that the browser session is open. It also prints which commit is served. Run it after `launch`, and first whenever something looks off. On a `FAIL`, run `cleanup` and `launch` again. If the server itself broke, read `server.log` in the evidence directory.

## Drive

`verify pw <command>` runs a Playwright CLI command in this run's browser. `verify pw --help` lists them all. The ones you need:

```sh
verify pw goto /search                                          # a path is resolved against this run's URL
verify pw click "getByRole('link', { name: 'Add a game' })"
verify pw fill "getByLabel('Name')" "Wingspan"                  # replaces the field's text
verify pw type "sky"                                            # types into the focused element
verify pw press Escape
verify pw --raw snapshot                                        # the page as an ARIA tree
verify pw --raw snapshot "getByRole('dialog')"                  # only a part of it
verify pw --raw find "Games ·"                                  # the lines around a text
verify pw --raw eval "() => location.pathname + location.search"
verify pw --raw eval "() => [...document.querySelectorAll('[data-testid=game-name]')].map(e => e.textContent)"
verify pw route "**/api/games" --status=500                     # make requests fail; undo with `unroute`
verify pw console                                               # errors the page logged
```

- Target by role and accessible name, then by label, then by `data-testid` (`game-name`, `game-row`, `library-count`, `hero-card`, `expansion-name`, `picked-tag`). Refs such as `e15` change with every page.
- A target that isn't there exits with 1 straight away. For something that appears late, wait for it: `verify pw run-code "async page => { await page.getByText('Birds').first().waitFor() }"`.
- `find` exits with 0 also when it prints `No matches found`. Read its output. It searches the ARIA tree line by line, so a sentence that is partly bold or otherwise split over elements only matches by one of its parts.

`verify seed` takes the same arguments as `launch` and replaces everything in this run's database while the server keeps running. Follow it with `verify pw reload`, because the page caches the Games.

### With a second device, or a slow or failing save

Two recipes cover what a single tidy device never shows. Read the one that applies before scripting it yourself:

- [`recipes/second-device.md`](recipes/second-device.md): when the change touches a screen that stays open while the Library is fetched again, such as an editor, a sheet or a list with switches.
- [`recipes/slow-and-failing-saves.md`](recipes/slow-and-failing-saves.md): when the change touches a save, or what shows its progress or error.

## Evidence

```sh
verify proof add-game-added
verify db "SELECT name, difficulty FROM games WHERE name = 'Wingspan'"
```

`proof <name>` saves `<name>.png`, `<name>.aria.yml` and `<name>.api.json` (what `GET /api/games` returns). `db` runs a query on a read-only connection. Everything lands in `test-results/verify/<launch time>/` (not committed), beside `commands.log`, which records every `pw`, `seed` and `db` command with its output, and `server.log`.

A proof holds up when:

- **It takes the user's path.** Reach the feature with the clicks and typing a user would do. The API and `seed` may set up the starting point and make the changes of another device. The behaviour being proven happens in the browser.
- **It shows the action and its result.** Take a `proof` before and after the action that matters.
- **It checks what was stored.** After a change, confirm it with `db` and with `pw reload`: the UI updates its cached Games before refetching them.
- **It fakes only the circumstances.** Use `pw route` to delay a request or make it fail, and `page.clock` to let time pass. Every response that succeeds comes from the real API.
- **You looked at it.** Open the screenshot with `Read` before reporting it. The small pill at the bottom centre is Vue DevTools, which only the dev server adds.

Report which feature and entry point you drove, the evidence directory, and anything you couldn't reach.

## Compare the look

For a refactor that should keep the app looking the same:

```sh
verify launch
verify styles before   # on the old code
# …change the code…
verify styles after    # on the new code; prints what differs per screen
```

Each takes about 20 seconds. It records the position, size and computed styles of every element on the screens in `scripts/style-screens.ts`, and again with every button hovered and with every button disabled. When the change is already made, commit it, and bring back the old frontend for `before` with `git restore --source=<old commit> --staged --worktree frontend/src`. Afterwards, `git restore --staged --worktree frontend/src` returns to the change.

- Both replace this run's data with the awkward Library. `verify seed` puts the sample Games back.
- The recordings and a screenshot of each screen stay in `test-results/verify/styles/` through `cleanup`, until the next `before` or `after` replaces them.
- `after` exits with 1 when a screen differs or failed. The refactor kept the look once it prints `0 screen(s) differ, 0 failed`, or once you can name the reason for each difference that's left.
- `FAIL <screen>` means that the screen wasn't reached, so nothing is known about its look. Fix its steps in `scripts/style-screens.ts` when the app's texts changed on purpose, and record `before` again.
- A screen or state that the refactor touches and the list misses needs an entry there first, before recording `before`.

## Cleanup

```sh
verify cleanup
```

Closes this run's browser, stops the process group `launch` started, deletes the database, and confirms the port is free. The evidence stays, and its files are listed. Run it after every run, failed ones too. Don't stop anything by name (`pkill node`, `pw kill-all`, `pw close-all`): the user's own dev server is a `node` process too.
