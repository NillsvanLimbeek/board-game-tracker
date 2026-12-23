# Offline reading, online editing

The server (D1, and R2 for Rulebooks) is the source of truth. Each device keeps a read-only cache of everything: the whole library, Condensed rules, House rules and every Rulebook, including those of Expansions that are not Active, so rules can be looked up at the table without signal. Every change, including toggling Active expansions or switching a House rule on or off, needs a connection and goes straight to the server. Rules are read at the table but written at a desk, so full offline editing with sync and conflict resolution isn't worth building.

## Considered Options

- **Offline editing with sync.** Rejected: conflict handling across devices for a single user who rarely edits at the table.
- **Online only.** Rejected: rules must be readable at the table regardless of signal.
- **Caching only Games marked "available offline".** Rejected: the whole library is a few hundred MB, and a missing PDF would only be noticed at the table.
- **Per-device Active expansions and House rule toggles.** Would work offline, but devices would disagree about what's in play. Rejected in favour of one shared state.

## Consequences

The app should call `navigator.storage.persist()` and be installed to the home screen so the cache is not evicted. Losing the cache costs nothing but a re-download.

Game plugin data is the exception: it's written at the table, so it's saved on the device first (ADR 0012).
