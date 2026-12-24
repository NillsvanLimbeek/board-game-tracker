# Find a Game

The Library lists every Game alphabetically. A user narrows it down by Tag, searches it by name or Expansion, and gets back to the Game they last opened from a card at the top.

## Sub-features

- `find-list` lists and counts the Games.
- `find-tag` filters by one Tag, in the Library and in search.
- `find-search` matches names as the user types, and Games by the name of an Expansion.
- `find-none` offers to clear a search without matches.
- `find-return` restores the search after opening a result and going back.
- `find-last-opened` shows the last opened Game on top of the Library.

## How to get to it (user POV)

- The Library is the start page, `/`, and `library` in the bar at the bottom.
- The round `Search` button in the middle of that bar opens `/search`. It's missing while the Library is empty.
- A search can be opened by its address, such as `/search?q=sky`.

## Driving it with verify

Preconditions: the baseline, plus two Games to filter and match on. This only sets the scene, so it goes through the API:

```sh
verify pw eval "async () => {
  const post = (url, data) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json())
  const { id } = await post('/api/games', { name: 'Wingspan', tags: ['Birds'] })
  await post('/api/games/' + id + '/expansions', { name: 'Oceania' })
}"
verify pw reload
```

- **List.** The listed Games start with `7 Wonders Duel`, and `verify pw --raw find "17 games"` finds the count.
- **Filter by Tag.** `verify pw click "getByRole('group', { name: 'Filter by Tag' }).getByRole('button', { name: 'Birds' })"`. The listed Games are only `Wingspan`, and the count reads `1 game`.
- **Open search.** `verify pw click "getByRole('link', { name: 'Search' })"`. The path is `/search`, the field has the focus, and no Games are listed yet.
- **Match a name.** `verify pw type "sky"`. The listed Games are `Sky team`, under `Games · 1`, and the path is `/search?q=sky`.
- **Open a result and return.** `verify pw click "getByRole('link', { name: 'Sky team' })"` leads to `/games/11`. `verify pw click "getByRole('button', { name: 'Back' })"` returns to `/search?q=sky` with the same result.
- **Match an Expansion.** `verify pw fill "getByRole('textbox', { name: 'Search games' })" "oceania"`. The listed Games are `Wingspan`, with `via Oceania` below the name.
- **No match.** `verify proof find-search`, then fill the field with `zzzz`. `No games match` shows. `verify pw click "getByRole('button', { name: 'Clear search' })"` empties the field, and the path is `/search`.
- **Filter in search.** Click the `Birds` chip as above. The listed Games are `Wingspan`, and the path is `/search?tag=<id>`.
- **Cancel.** `verify pw click "getByRole('button', { name: 'Cancel' })"`. The path is `/`.
- **Last opened.** `verify pw --raw find "Last opened"` shows the card with `Sky team`, the Game opened above. `verify pw click "getByRole('link', { name: 'Open game' })"` leads to `/games/11`.
- **Proof.** The `find-search` files show the query and its result. Add `verify proof find-last-opened` on the Library.

## Gotchas

- The search page lists nothing until there is a query or a Tag.
- The Library keeps its Tag filter out of the address, while search puts it there.
- Search is fuzzy: a query with a typo can still match. Use a string like `zzzz` for no match.
- The last opened Game is kept in the browser, so it survives `verify seed` and can then point at another Game with the same id.
