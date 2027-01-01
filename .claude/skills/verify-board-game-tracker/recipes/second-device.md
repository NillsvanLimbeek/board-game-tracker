# A change on a second device

The open page keeps its Library for 30 seconds (`QUERY_STALE_TIME_MS`), and fetches it again when the user returns to the tab after that. This recipe moves the page's clock instead of waiting. The other device is the API, called through `page.request`, which the page doesn't notice.

Define this next to `verify`. It fails within 5 seconds when the app doesn't fetch:

```sh
return_to_tab() {
  verify pw run-code "async page => {
    const isLibrary = response => new URL(response.url()).pathname === '/api/games' && response.request().method() === 'GET'
    const refetched = page.waitForResponse(isLibrary, { timeout: 5000 })
    await page.clock.fastForward(31000)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    await (await refetched).finished()
  }"
}
```

## Steps

1. **Start** from the awkward baseline, with a clock that can be moved. Install it before opening the page to verify:

   ```sh
   verify seed --awkward
   verify pw run-code "async page => { await page.clock.install() }"
   verify pw goto /games/1/condensed-rules/4
   ```

2. **Get the screen into the state that matters**, such as typing in a field: `verify pw fill "getByRole('textbox', { name: 'Heading' })" "Typed here"`. Take a `proof`.
3. **Change something on the other device**, and let the page fetch it:

   ```sh
   verify pw run-code "async page => {
     const url = new URL('/api/games/1/expansions/1', page.url()).href
     const response = await page.request.patch(url, { data: { active: false } })
     if (!response.ok()) throw new Error(await response.text())
   }"
   return_to_tab
   ```

4. **Check the open screen**: what follows the change, and that what was typed is still there. Take a `proof`, then save and check what was stored with `verify db`.

Done when you've checked each of: the changed part of the screen, the typed fields, and what saving stores.

## What to try

Start each from step 1. When the `goto` there leaves an editor with unsaved changes, the browser asks first and blocks every later command: follow it with `verify pw dialog-accept`.

| Open | On the other device | The screen should show |
| --- | --- | --- |
| `/games/1/condensed-rules/4`, a Section of `Jagged Earth` | `patch` `expansions/1` with `{ active: false }` | `Jagged Earth is off, so this section is hidden for now.` |
| `/games/1/house-rules/5`, a House rule of `Jagged Earth` | the same | `Jagged Earth is off, so this rule is hidden for now.` |
| `/games/1/condensed-rules/new`, with the Expansion `Jagged Earth` chosen | `delete` `expansions/1`, without `data` | `Jagged Earth` is no longer a choice, `Base game` is chosen, and saving works |
| `/games/1/house-rules/new`, with the Expansion `Jagged Earth` chosen | the same | the same |
| `/games/1/condensed-rules/1`, with only the heading changed | `put` `sections/1` with `{ heading: 'Setup', text: 'Newer text', expansionId: null }` | `Newer text`, which is still stored after saving the heading |

The Section rows fail while #96 is open, and the last one while #131 is.

## Gotchas

- Deleting an Expansion deletes its Sections and House rules too. For a deleted Expansion, open a new one and choose the Expansion there.
- A save that fails makes the app fetch the Library as well, without `return_to_tab`.
- The clock stays installed until `cleanup`. It ticks on by itself, so the rest of the run works as usual.
