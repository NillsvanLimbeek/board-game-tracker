# Per-game plugins, no generic tracking

Tracking is done only through per-game plugins (e.g. Gearlocs × Tyrants for Too Many Bones, campaign progress for Gloomhaven). There is deliberately no generic tracking model (characters, bosses, victories, campaigns) in core and no generic fallback plugin: the games tracked differ too much for a shared model to fit any of them well. A Game without a plugin has rules, house rules and rulebooks only, and no notes or progress.

## Consequences

Tracking for a new game, including print-and-play, requires writing a plugin. How plugins are built, attached and stored is decided in ADR 0012.
