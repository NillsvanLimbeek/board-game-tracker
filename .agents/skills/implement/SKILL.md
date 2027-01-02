---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

Work in a **worktree of your own**, because other sessions may be using the main checkout. Create it from the main checkout, the first entry of `git worktree list`:

```sh
cd <main checkout>
git fetch origin
git worktree add --no-track -b <issue>-<slug> .claude/worktrees/<issue>-<slug> origin/main
cd .claude/worktrees/<issue>-<slug> && pnpm install --frozen-lockfile --prefer-offline
```

Tickets that belong in one PR share a worktree. If the user names an existing branch, use the worktree that has it checked out, or add one for it. Stay in the worktree you are in only when it was made for this work, as for a subagent: it is under `.claude/worktrees/`, `git status` is clean and `git log origin/main..HEAD` is empty.

Call the Skill tool with "tdd" where possible, at pre-agreed seams.

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Once done, commit your work to the worktree's branch.

Then call the Skill tool with "code-review" to review all commits made in this session. Commit any fixes on top.
