# Authentication with better-auth, sign-up closed

The app signs users in itself with better-auth (email and password), storing its user, session and account tables in D1. We chose this over putting Cloudflare Access in front of the Worker for more control over the login flow and to keep the door open for other users later. Sign-up is disabled: there is one account, and the domain has no notion of users or ownership (Games and rules have no owner). Opening sign-up and giving each user their own library are one future change, not two, because an open sign-up today would give every new account full access to the single library.

## Considered Options

- **Cloudflare Access in front of the whole Worker.** No auth code at all, but login is then outside the app and can't grow into per-user libraries.
- **Google sign-in with the Drive scope.** Would let the server reuse a refresh token for Drive imports, but Drive is only an occasional import source (ADR 0006), and a short-lived in-browser Google login per pick is enough.

## Consequences

- The auth tables are infrastructure; "User" is not a domain term.
- The offline cache (ADR 0005) stays readable without a valid session. Only edits require signing in, so an expired session never locks you out of the rules at the table.
