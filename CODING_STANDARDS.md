# Coding standards

## Naming

| Thing | Convention |
|---|---|
| Files & folders | `kebab-case` |
| Components | `PascalCase` |
| Functions / variables | `camelCase` |
| Constants | `SCREAMING_SNAKE_CASE` |
| Types / interfaces | `PascalCase` |
| API route segments | `kebab-case` |

- Component files (`.vue`) and their specs take the component's name: `AppShell.vue`, `AppShell.spec.ts`. Every other file is `kebab-case`, composables included (`use-scroll-restoration.ts`). Names a tool fixes (`README.md`, `index.vue` under `pages/`) keep their tool's form, and their specs follow it: `pages/index.vue` is tested by `index.spec.ts`.
- Constants are module-level values fixed at write time, such as limits and config (`MAX_RETRIES`). Other `const` bindings are variables: `camelCase`.
- Valibot schemas are `PascalCase` with a `Schema` suffix (`GameSchema`), beside the type inferred from them (`Game`).

## Comments

Code is uncommented by default. A function's name, signature and body are its documentation, as are a type's fields, a template's markup and a test's `it` description. When one is unclear, rename or extract until it reads on its own.

A comment earns its place by stating a fact the reader can't get from the code it sits on: the reason behind a choice, a gotcha, or a value that has to match one elsewhere. Test each one by deleting it: if reading the name, signature and body gives the same information back, it stays deleted. This goes for every function, exported helpers and test utils included.

Delete this one, since the name and the `post` call already say it:

```ts
/** Adds a Section to the Game with this id through the API. */
export async function createSection(request: APIRequestContext, gameId: number, section: SectionRequest): Promise<Section> {
  const response = await request.post(`/api/games/${gameId}/sections`, { data: section })
  return response.json()
}
```

Keep this one, since nothing in the loop says why it runs twice:

```ts
// The chips move along until they stick, so the first scroll can fall short.
for (let scrolls = 0; scrolls < 2; scrolls++) { /* … */ }
```

Write only that fact, in a line or two, beside the line it's about; leave out any summary of what the code does. When you edit a function, delete the comments on it that fail the test.

When the explanation outgrows that, move it to an ADR in `docs/adr/` (format in the `domain-modeling` skill) and leave only the citation in the code: `// ADR 0008`. Code that is hard to explain earns an ADR on that ground alone, even if it misses the skill's bar for one.

## Conditionals

Choose between values with `if`/`else`, returning early from a function or `computed` where there is one. A ternary is only for spots that take nothing but an expression, such as a template interpolation or a config literal.

```ts
const title = computed(() => {
  if (confirmingDelete.value)
    return `Delete ${props.name}?`

  return props.name
})
```

## Constants, types, schemas and utils

Each package keeps its constants in `src/lib/constants/`, its interfaces and type aliases in `src/lib/types/`, and its utils (plain functions, free of Vue state) in `src/lib/utils/`, one `kebab-case` file per concern (`lib/constants/query.ts`). Name each export so it reads on its own at the import site (`MAX_QUERY_RETRIES`, not `MAX_RETRIES`).

Valibot schemas used by more than one file go in `src/lib/schemas/`, laid out the same way. A schema with a single user lives in that file.

These stay where they are:

- A component's props and emits types, inside the component.
- Drizzle column selections and orderings (`TAG_COLUMNS`, `SECTION_ORDER`), beside the queries that use them.
- API contracts, in `contracts/` (ADR 0008), each inferred type beside its schema.
- The API client's route maps, beside the client in `frontend/src/api/client/` (see _API calls_).
- Test-only values, in `src/lib/test-utils/` (see _Spec files hold only tests_). Standalone scripts (`backend/scripts/`) keep theirs at the top of the script.

## Components

Pages compose; components hold the markup and logic. Keep the set of components small: **reuse before you create**.

Before creating a component, read through `src/components/` and Nuxt UI's components for one that already does the job, judging by what it renders rather than by its name. When one almost fits, extend it with a small prop or slot if it stays simple; otherwise raise the choice with the user.

A piece of template earns its own component under `src/components/` (laid out as in _Specs sit beside their unit_) when at least one of these holds:

- It has logic of its own: state, computed values, a query, event handling.
- It's used in a second place.
- It's a `v-for` item of more than one element.
- It's a substantial part of a page, such as a header, a card or an empty state, and the parent reads better without it.

Everything else stays inline, including a single use of another component with fixed props or text (`<BaseGameMessage title="Section not found" />`). Skeletons take the same test.

When you hand over finished work, run `pnpm components --new`, which lists the components added since `main`. Give the user an entry for each under _New components_, so they can judge it without reading the code:

> **`BaseExample`** (`frontend/src/components/base-example/BaseExample.vue`): what it renders, in one line.
> **Used in:** `FirstUser`, `SecondUser`
> **Closest:** `BaseSimilar` (`frontend/src/components/base-similar/BaseSimilar.vue`), what that one renders. Not extended because of these differences.

Buttons show the aim: a small set of base buttons, one per shape (size, padding and font), each taking its label and icon from the call site. A difference in colour or emphasis is a small prop on the base, such as `kind` on `BaseActionButton`.

```vue
<BasePrimaryButton label="Add a game" icon="i-lucide-plus" to="/games/new" />
```

For a `v-for`, the parent keeps the loop, and the item becomes a component that takes the item as a prop.

```vue
<GameRow v-for="game in sortedGames" :key="game.id" :game="game" />
```

Every component under `src/components/` is registered globally (Nuxt UI's Vite plugin, which also keeps `components.d.ts` up to date), so templates use it by name with no import.

### Repeated looks become base components

When the same look (a set of classes, such as the square icon button) turns up in a second place, extract it into a component named `Base…`. Keep a component that only carries a look free of **Games**, API calls and routing: take what it shows through props and slots, and emit what happens. It can then move to the `ui/` package unchanged once **Game plugins** need it (ADR 0012).

When reviewing, search all of `src/` for look-alikes of each piece of markup or logic the diff adds, since the first copy is often in a file the diff doesn't touch. Report the paths of the copies you find.

### Props are a named interface

Declare a component's props as an interface named `Props` in its `<script setup>`, and pass that to `defineProps`, even for a single prop.

```ts
interface Props {
  game: Game
  gameCount?: number
}

defineProps<Props>()
```

### Dynamic classes use object syntax

Bind conditional classes with Vue's object syntax: each key is a set of classes, each value the condition that applies it. An either/or gets one key per side. Classes that always apply go in the static `class`; a class computed by a function sits beside the object in an array.

```vue
<span
  class="grid place-items-center"
  :class="[
    tileColorClass(game.id),
    {
      'size-44 text-8xl': size === 'hero',
      'size-16 text-3xl': size === 'row',
    },
  ]"
>
```

### Icons come from Lucide, through `UIcon`

Draw icons with `UIcon`, or with a component's own icon prop (`icon`, `leading-icon`), from the bundled Lucide collection. Don't write them as inline `<svg>`. Illustrations, such as the drawing in an empty state, do stay inline.

```vue
<UButton icon="i-lucide-plus">
  Add
</UButton>
```

Write the name out in full in a `.vue` file. The build bundles the icons it finds there; one it misses, such as a name in a `.ts` file or one put together at runtime, is fetched from the Iconify API and doesn't show offline (ADR 0005).

## API calls

The frontend calls the API with `get`, `post`, `put`, `patch` and `del` from `@/api/client`. Each accepts only the routes in its own map (`routes-get.ts`, …), so a new endpoint starts there, with its types from `contracts/`. Write routes out in full, and type an id as `${number}`: `${string}` would match the routes nested below it too.

```ts
export interface ApiPutRoutes {
  [route: `/api/games/${number}`]: {
    body: UpdateGameRequest
    response: UpdateGameResponse
  }
}
```

A resource's queries and mutations share one file (`api/games/games.ts`) and call the client directly. Move the calls to a `games.api.ts` beside it once they convert data or are used outside a query or mutation.

Write a mutation that changes something in the Library with `useLibraryMutation`, which updates the cached Games and refetches them. It takes the call and `updateGames`, the change to make to the cached list. Wrap a delete in `ignoreNotFound`.

```ts
return useLibraryMutation({
  mutationFn: id => ignoreNotFound(del(`/api/games/${id}`)),
  updateGames: (games, _data, id) => games.filter(game => game.id !== id),
})
```

## Editors

While an editor is open, the fields the user hasn't changed follow the newest saved version, and the fields they have changed keep what was typed. Everything around the fields, such as choices, counts and warnings, reads the current Game. The reasons are in ADR 0014.

## Backend routes

Register each route as its own statement on a named app, with a blank line between routes, so each one reads on its own. Mounting sub-apps in `src/index.ts` works the same way (`app.route('/games', gamesRoute)`).

```ts
export const gamesRoute = createApp()

gamesRoute.get('/', async (c) => { /* … */ })

gamesRoute.post('/', async (c) => { /* … */ })
```

Hono's docs chain routes to infer types for its RPC client, which this project doesn't use (ADR 0008).

## Tests

### Specs sit beside their unit

Each component lives in a `kebab-case` folder named after it, with its spec beside it:

```
components/game-row/
  GameRow.vue
  GameRow.spec.ts
```

Composables, utils and other modules take the same layout when they get their first spec (`composables/use-scroll-restoration/use-scroll-restoration.ts`).

Each module folder has an `index.ts` barrel (`export * from './games'`), so the rest of the app imports the folder: `@/api/games`. The spec beside the module imports the module file itself (`./games`). Component folders have no barrel, since components are global (see _Components_); a component's spec imports it from its file (`./GameRow.vue`).

Pages keep their place, because `vue-router/vite` turns every `.vue` file under `src/pages/` into a route and every folder into a path segment. A page's spec sits beside it: `pages/index.vue`, `pages/index.spec.ts`.

End-to-end tests live in `frontend/e2e/`.

### Spec files hold only tests

A spec file reads as a list of behaviours: `describe` and `it` blocks, the hooks around them, and the test state they share (`vi.fn()` mocks, stubs set up in `beforeEach`), so a reader sees what each test runs under.

Helpers that build inputs, mount components or inspect results live in `src/lib/test-utils/`, one `kebab-case` file per concern (`mount-dashboard.ts`), and the spec imports them. Every spec draws from this one folder, so check it for an existing helper before writing a new one. Test-only components (fixtures) go in `src/lib/test-utils/fixtures/`. Playwright helpers live in `frontend/e2e/utils/`.
