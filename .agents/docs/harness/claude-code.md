# Claude Code adapter

`create-verification-skill`, `maintain-verification-skill` and `interrogate` come from `cursor/plugins` and use Cursor names. They link to this file, which is written for this repo: a short replacement for the upstream adapter, holding only what these three skills need.

## Verification skills

| In the skill | In this repo |
| --- | --- |
| `.cursor/skills/verify-<app>/` | `.claude/skills/verify-<app>/`, as a real directory. `.agents/skills/` holds the skills installed from other repos. |
| A read-only subagent | The `Agent` tool with `subagent_type: "Explore"`. It keeps `Bash`, so also tell it not to edit files, and check `git status` afterward. |
| Ship one PR | Leave the corrections staged. The user ships them with `/open-pr`. |

## Interrogate

It borrows steps from the **arena** and **in-your-own-words** skills, which are not installed. This table holds those steps.

| In the skill | In this repo |
| --- | --- |
| The **in-your-own-words** skill | Restate the goal and the problem it solves in your own words. The linked issue is a source too. |
| Arena Phase A step 3, the `interrogate reviewers` | Three adversaries: `model: "fable"` with `effort: "high"`, `model: "opus"` with `effort: "high"`, and one with neither, on the session's model. Use other models when the user names them. If one is unavailable, continue with at least two and say so. |
| Arena Phase A step 4, an output location for each | `isolation: "worktree"`. The worktree may start from another commit, so give each adversary the commit to check out with `git checkout --detach <sha>`, and a patch of the uncommitted changes, new files included, to apply. It then runs `pnpm install`. |
| Arena Phase B | Spawn all adversaries in one message, as `subagent_type: "general-purpose"`. If one returns nothing, continue with the rest and note the dropout. |
| Arena Phase F | Rerun each finding's command yourself, in the worktree that holds its repro. Remove the worktrees after the last rerun. |

The e2e tests use one fixed port, so two adversaries running them at once fail for that reason alone. Tell adversaries to prove findings with unit tests, scripts or the `verify-board-game-tracker` skill, which picks a free port in each worktree, and to run its `cleanup` when done.
