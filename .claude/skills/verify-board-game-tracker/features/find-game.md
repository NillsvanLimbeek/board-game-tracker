# Find a Game

The Library lists every Game alphabetically. A user narrows it down by Tag, searches it by name or Expansion, and gets back to the Game they last opened from a card at the top.

## Sub-features

- `find-list` lists and counts the Games.
- `find-tag` filters by one Tag, in the Library and in search.
- `find-search` matches names as the user types, and Games by the name of an Expansion, and highlights the matched letters.
- `find-none` offers to clear a search without matches.
- `find-return` restores the search after opening a result and going back.
- `find-last-opened` shows the last opened Game on top of the Library.
- `find-failed` offers to try again when the Library doesn't load, in the Library and in search.

## How to get to it (user POV)

- The Library is the start page, `/`. From elsewhere, `Cancel` in search and `Back` on a Game opened from the Library lead to it.
- The round `Search` button in the bar at the bottom of the Library opens `/search`. It's missing while the Library is empty.
- A search can be opened by its address, such as `/search?q=sky`.

## Driving it with verify

Preconditions: the baseline, plus a Game with a Tag and an Expansion to filter and match on. This only sets the scene, so it goes through the API. **The highlights** are read with `verify pw --raw eval "() => [...document.querySelectorAll('[data-testid=game-row] mark')].map(e => e.textContent)"`.

```sh
verify pw eval "async () => {
  const post = (url, data) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json())
  const { id } = await post('/api/games', { name: 'Wingspan', tags: ['Birds'] })
  await post('/api/games/' + id + '/expansions', { name: 'Oceania' })
}"
verify pw reload
```

- **List.** The listed Games start with `7 Wonders Duel`, and `verify pw --raw find "17 games"` finds the count.
- **Filter by Tag.** `verify pw click "getByRole('group', { name: 'Filter by Tag' }).getByRole('button', { name: 'Birds' })"`. The listed Games are only `Wingspan`, and the count reads `1 game`. Click `All` in the same group, and it reads `17 games` again.
- **Open search.** `verify pw click "getByRole('link', { name: 'Search' })"`. The path is `/search`, the field has the focus, and no Games are listed yet.
- **Match a name.** `verify pw type "sky"`. The listed Games are `Sky team`, under `Games · 1`, the path is `/search?q=sky`, and the highlights are `Sky`.
- **Open a result and return.** `verify pw click "getByRole('link', { name: 'Sky team' })"` leads to `/games/11`. `verify pw click "getByRole('button', { name: 'Back' })"` returns to `/search?q=sky` with the same result.
- **Match an Expansion.** `verify pw fill "getByRole('textbox', { name: 'Search games' })" "oceania"`. The listed Games are `Wingspan`, with `via Oceania` below the name, and the highlights are `Oceania`, without `via`.
- **No match.** `verify proof find-search`, then fill the field with `zzzz`. `No games match` shows. `verify pw click "getByRole('button', { name: 'Clear search' })"` empties the field, and the path is `/search`.
- **Filter in search.** Click the `Birds` chip as above. The listed Games are `Wingspan`, and the path is `/search?tag=<id>`.
- **Cancel.** `verify pw click "getByRole('button', { name: 'Cancel' })"`. The path is `/`.
- **Last opened.** `verify pw --raw find "Last opened"` shows the card with `Sky team`, the Game opened above. `verify pw click "getByRole('link', { name: 'Open game' })"` leads to `/games/11`. For a Game with Condensed rules the link is `Open rules` and leads to `/games/<id>/condensed-rules`; `Back` then leads to `/games/<id>`, and from there to `/`.
- **Open by address.** `verify pw goto "/search?q=sky"`. The listed Games are `Sky team`. `Cancel` leads to `/`.
- **Failing to load.** `verify pw route "**/api/games" --status=500`, `verify pw reload`, `verify pw run-code "async page => { await page.getByText('load your library').waitFor() }"`, since it retries for a few seconds first. `verify proof find-failed`, `verify pw unroute`, then `verify pw click "getByRole('button', { name: 'Try again' })"`. The count reads `17 games`.
- **Failing to load in search.** `verify pw route "**/api/games" --status=500`, `verify pw goto "/search?q=sky"`, then wait, `unroute` and `Try again` as above. The listed Games are `Sky team`.
- **Proof.** The `find-search` files show the query and its result. Add `verify proof find-last-opened` on the Library.

## Gotchas

- The search page lists nothing until there is a query or a Tag.
- The Library keeps its Tag filter out of the address, while search puts it there. Opening a Game and going back therefore resets the Library's filter to `All`, but keeps the one in search.
- The bar at the bottom is only on the Library. Its `library` link leads nowhere else.
- Search is fuzzy: a query with a typo can still match. Use a string like `zzzz` for no match.
- The last opened Game is kept in the browser, so it survives `verify seed` and can then point at another Game with the same id.
