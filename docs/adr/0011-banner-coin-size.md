# A banner's coin is sized from the banner, and its text keeps clear of it

Every banner about one Game (`BaseBanner`) shows a large coin with the Game's initial, running off its right edge. Banners differ in height, so `GameCoin` sizes itself from the element it's in, with container units, instead of taking a size per banner.

## Consequences

- The coin is `min(75cqh, 54cqw)`. The width limit keeps the initial in the right-hand quarter, however tall the banner gets.
- The banner's text is at most `3/5` wide, which stays clear of the coin at any size. Change the two together.
- A banner moves the coin's centre up or down with `--coin-top`.
