# Slow and failing saves

`verify pw route "<url>" --status=500` makes every request to a URL fail at once. Use this recipe when timing matters: the user leaves before the save ends, or taps again while it's still going. `page.route` in `run-code` can delay a request, and treat the first one differently from the second.

Replies that succeed come from the real API (`route.continue()`). Remove the routes afterwards with `verify pw run-code "async page => { await page.unrouteAll() }"`, since `verify pw unroute` only knows those of `verify pw route`.

## Leaving before the save fails

Switches a House rule off, leaves the list, and lets the save fail on the next screen:

```sh
verify seed --awkward
verify pw goto /games/1/house-rules
verify pw run-code "async page => {
  page.setDefaultTimeout(5000)
  await page.route('**/api/games/*/house-rules/*', async (route) => {
    await page.waitForTimeout(1500)
    await route.fulfill({ status: 500, json: { error: 'Nope' } })
  })
  const failed = page.waitForResponse(response => response.status() === 500)
  await page.getByRole('switch', { name: 'No snacks on the board.' }).click()
  await page.getByRole('button', { name: 'Back' }).click()
  await page.getByRole('button', { name: 'Add expansion' }).waitFor()
  await failed
}"
verify pw --raw find "save the switch"
verify proof save-failed-after-leaving
```

The Game page should say `Couldn't save the switch for a house rule. Try again.` `No matches found` means that the user isn't told (#109). Going back to the list should show the switch on.

For another save, change the URL pattern, the tap, and what the next screen waits for. The waiting before `await failed` matters: without it, the next tap can land on the screen that's being left.

## A second save that fails while the first is going

Switches on two Expansions right after each other. The first save is slow but succeeds, which replaces the list they're in, and the second fails:

```sh
verify seed --awkward
verify pw goto /games/2/condensed-rules
verify pw run-code "async page => {
  page.setDefaultTimeout(5000)
  let saves = 0
  await page.route('**/api/games/*/expansions/*', async (route) => {
    saves++
    if (saves > 1)
      return route.fulfill({ status: 500, json: { error: 'Nope' } })
    await page.waitForTimeout(1500)
    await route.continue()
  })
  const failed = page.waitForResponse(response => response.status() === 500)
  await page.getByRole('switch', { name: 'Pearlbrook', exact: true }).click()
  await page.getByRole('switch', { name: 'Pearlbrook Deluxe' }).click()
  await page.getByRole('heading', { name: 'Pearls', exact: true }).waitFor()
  await failed
}"
verify pw --raw find "save the switch"
verify proof second-save-failed
```

The page should show the Section `Pearls`, and say `Couldn't save the switch for Pearlbrook Deluxe. Try again.` The delay on the first save is what keeps the second switch on the screen long enough to tap.

## What to check

- While saving: what's disabled or shows progress, and that a second tap does no harm. Take the `proof` in between, with a delay of 5 seconds or more.
- After it failed: the error, on the screen the user is on by then, and what was typed or switched.
- After `unrouteAll`: that trying again works, with `verify db`.
