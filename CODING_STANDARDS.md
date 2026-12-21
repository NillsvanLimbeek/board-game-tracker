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

- Component files (`.vue`) and their specs take the component's name: `AppShell.vue`, `AppShell.spec.ts`. Every other file is `kebab-case`, composables included (`use-scroll-restoration.ts`). Names a tool fixes (`__tests__`, `README.md`, `index.vue` under `pages/`) keep their tool's form, and their specs follow it: `pages/index.vue` is tested by `index.spec.ts`.
- Constants are module-level values fixed at write time, such as limits and config (`MAX_RETRIES`). Other `const` bindings are variables: `camelCase`.
- Valibot schemas are `PascalCase` with a `Schema` suffix (`GameSchema`), beside the type inferred from them (`Game`).

## Constants and types

Each package keeps its constants in `src/lib/constants/` and its interfaces and type aliases in `src/lib/types/`, one `kebab-case` file per concern (`lib/constants/query.ts`). Name each export so it reads on its own at the import site (`MAX_QUERY_RETRIES`, not `MAX_RETRIES`).

These stay where they are:

- A component's props and emits types, inside the component.
- API contracts, in `shared/` (ADR 0008), each inferred type beside its schema.
- Test-only values, in the test's `utils/` folder (see _Spec files hold only tests_). Standalone scripts (`backend/scripts/`) keep theirs at the top of the script.

## Tests

### Spec files hold only tests

A spec file reads as a list of behaviours: `describe` and `it` blocks, the hooks around them, and the test state they share (`vi.fn()` mocks, stubs set up in `beforeEach`), so a reader sees what each test runs under.

Helpers that build inputs, mount components or inspect results live in a `utils/` folder inside the same `__tests__/` folder (`frontend/e2e/utils/` for Playwright), and the spec imports them. Helpers used by tests in more than one folder live in `frontend/src/__tests__/utils/`.
