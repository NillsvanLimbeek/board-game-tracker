# Game plugins are workspace packages that core knows nothing about

Game plugins extend the app without changing it. Each one is a package in this pnpm workspace, built and deployed with the app. Dependencies run one way: core offers fixed places where a plugin can appear, and removing a plugin's package and its registration leaves a working app. Nothing is built yet. The packages below are created together with the first plugin.

- **Packages.** `ui/` holds the colours, fonts and game-agnostic components. `plugin-kit/` holds the contract: what a plugin provides, and what it gets from core. Each plugin is a package under `plugins/`. It may import `ui`, `plugin-kit` and `contracts`, never `frontend`, `backend` or another plugin.
- **Places.** A plugin gets a card on the Game page and its own screen below the Game's URL, whose code loads when it's opened. It adds nothing to the dashboard, the bottom bar or search.
- **Core data.** A plugin can read its Game and the Active expansions, and never writes core data. Whether it uses the Active expansions is up to the plugin.
- **Attaching.** A Game can have several plugins, attached by hand. Each plugin lists the names of the Game it's made for, and the app only suggests it when the names match.
- **Storage.** Core stores one JSON document per attached plugin without knowing what's in it. The plugin defines the document's schema, and reads its own older formats.
- **Offline.** Unlike the rest of the app (ADR 0005), plugin data is written at the table. It's saved on the device first and sent to the server once there's a connection. The newest save wins.

## Considered Options

- **Plugins installed at runtime.** Rejected: a stable public API, versioning and sandboxing are of no use when the plugins are all written by the person who maintains the app.
- **Plugins as folders inside `frontend/`.** Simpler, and they could use its components directly. Rejected because nothing would stop a plugin and core from importing each other's internals.
- **UI components in `contracts/`.** Rejected: `contracts/` holds the API contracts (ADR 0008), which the backend imports too.
- **Tables per plugin.** Queryable and strictly typed. Rejected: every plugin would bring migrations, routes and contracts, and leave its tables behind when removed. The data is small, and only its own plugin reads it.
- **Finding the Game by its name alone.** Rejected: names are typed by hand, so renaming a Game would silently disconnect its plugin.
- **Plugin data online only, like everything else.** Rejected: losing signal during a game could lose a character sheet.

## Consequences

- When two devices change the same plugin's data, the older save is lost.
- Detaching a plugin keeps its data. Deleting the Game deletes it, and the confirmation has to say so.
- A plugin that can't read its data shows an error and never overwrites it.
- Nuxt UI only scans `frontend/` for icons to bundle, so icons used in other packages have to be listed in `icon.clientBundle.icons`, or they don't show offline. Tailwind needs an `@source` for each of those packages.
- The offline cache has to include the code of every plugin screen, also those never opened.
- Plugins can't share data. A campaign plugin that needs another plugin's data (Gearlocs, Tyrants) reopens this.
