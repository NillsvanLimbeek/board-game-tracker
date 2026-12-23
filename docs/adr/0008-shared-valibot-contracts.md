# API contracts are shared Valibot schemas, not Hono's AppType

The contract between the SPA and the Hono API lives in a `contracts/` workspace package as Valibot schemas and types, one set per endpoint, for requests and responses. The backend validates request bodies against them (`@hono/valibot-validator`) and types every response against them. The frontend calls the API with ofetch typed from them, and forms reuse the same request schemas. Its client has one route map per HTTP method (`frontend/src/api/client/routes-*.ts`), which ties each route to its contract types, so a call can't name an unknown route or state the wrong type. Changing the API shape therefore means editing `contracts/` on purpose, rather than following from a change to a handler or a Drizzle query, and the frontend never type-checks against backend internals.

## Considered Options

- **Hono RPC (`hc<AppType>`).** Request and response types inferred end to end from the routes, with no response types to write. Rejected: response shapes would follow whatever a handler returns, often Drizzle row types, and importing `AppType` pulls the backend's type graph (Drizzle, Workers types) into the frontend.
- **ofetch with types inferred from `AppType` (`InferResponseType`).** Keeps ofetch but has the same coupling. Rejected for the same reason.

## Consequences

- `AppType` is not exported. The backend has a single contract: `contracts/`.
- Responses are checked only at compile time. The frontend does not parse them at runtime, because the SPA and the API are deployed together as one Worker (ADR 0004).
