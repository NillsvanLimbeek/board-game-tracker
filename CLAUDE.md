## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on NillsvanLimbeek/board-game-tracker (via `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the default triage labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Coding standards

Before writing or reviewing code, read `CODING_STANDARDS.md`.

## Shell

The shell is zsh, which stops a command when an unquoted pattern matches no file. Quote patterns meant for the command itself: `grep -rn "text" src --include='*.vue'`.

## Finishing work

Locally, run only the e2e specs your change touches, in one or two projects: `pnpm test:e2e search.spec.ts --project=phone-chromium`. Tests that never open a page go in a `*-api.spec.ts` file, which only the `api` project runs. CI runs all four projects. A run tests a build made at its start, so keep editing the app while it runs. Leave `frontend/e2e/` and `backend/src/db/schema.ts` until it ends: the tests load those as they go.

When a change affects what the app shows or does, call the Skill tool with `verify-board-game-tracker` after the last code change, review fixes included. Drive every changed behaviour, and report the result with the paths of the screenshots.

Once a change is implemented, reviewed and verified, call the Skill tool with `open-pr` to ship it, without asking first. The user reviews it in the PR. Only the main session ships; a subagent hands its work back to the session that started it.
