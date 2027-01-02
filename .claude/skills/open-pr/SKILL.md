---
name: open-pr
description: Ship finished work as a PR, in logical commits on a pushed branch. Use when a change is implemented, reviewed and verified, or when the user asks to commit, push or open a PR.
---

Turn the finished work into a PR the user can review commit by commit. The user has approved committing, pushing, creating issues for what it leaves open (step 5), and opening the PR for all finished work, so run every step without asking. Anything they typed after the command (an issue number, a branch name, files to leave out) overrides the defaults below.

## 1. Take stock

Run `git fetch origin`, then read the full diff of everything not on `origin/main`: unpushed commits, staged, unstaged and untracked files.

Done when every changed file is marked as part of this work or as unrelated. Unrelated files stay uncommitted. If nothing belongs to this work, say so and end here.

## 2. Branch

On `main`, create the branch from the current `HEAD`, so unpushed commits come along. Name it `<issue>-<slug>` (`9-search-library`), or only `<slug>` without an issue. On any other branch, stay there.

## 3. Commit

Group the changes into **atomic** commits: each has one purpose, and passes the type check and unit tests on its own. Order them as a story for the reviewer: the fixes and refactors that make room, then the feature, then its end-to-end tests. Existing commits stay as they are.

- **Two purposes in one file:** `git add -p` needs a terminal, so write the hunks to a patch file and stage them with `git apply --cached <patch>`.
- **Message:** an imperative sentence without a type prefix, as in `git log`. Add a body only for a reason the diff doesn't show. Reference the issue with `Refs #n`, and put `Closes #n` on the commit that completes it.

Then check every commit, and lint the result:

```sh
git rebase --autostash --exec 'pnpm type-check && pnpm test:unit --run' "$(git merge-base origin/main HEAD)"
pnpm lint:check
```

When the rebase stops because a commit lacks something from a later one, amend it in and run `git rebase --continue`.

Done when all of this work is committed, every commit passes, and lint is clean. If the work itself is broken, as opposed to the grouping, stop before pushing and report the failure.

## 4. Push

Run `git push -u origin <branch>`. If step 2 took unpushed commits off `main`, then run `git branch -f main origin/main`: PRs here are rebase-merged, which would leave the old copies on the local `main`.

## 5. Create issues for what stays open

This machine also has a work account in `gh`. Run `gh auth status --active`, and if it isn't `NillsvanLimbeek`, run `gh auth switch --hostname github.com --user NillsvanLimbeek`.

A merged PR is no place to track a defect, so each one gets an issue: everything the reviews or checks turned up that this work doesn't fix, and every check only the user can do, such as on a real phone. Checks you skipped go under _Testing_, and limits chosen on purpose and conflicts with open PRs under _Known limits_.

For each, search first, with a few different words: `gh issue list --state all --search "<words>"`, and the rejected requests in `.out-of-scope/`. When nothing covers it, create one with the label `needs-triage`, plus `bug` for a defect. Write what goes wrong, the steps to see it and where it was found. If you only know it from reading the code, say so.

Done when every such defect and check has an issue number, or an entry in `.out-of-scope/`.

## 6. Open the PR

If the branch already has an open PR, update its body to cover the new commits. Otherwise create one against `main`. Pass the body with `--body-file`. The title follows the commit message style, and the body has these parts, leaving out any that would be empty:

- **Opening**, without a heading: what changes for the user or developer, in a few sentences, then `Closes #n`.
- **Reviewing by commit:** a numbered list of the commits and what to look at in each. Only with two or more commits.
- **New components:** the entries described in _Components_ in `CODING_STANDARDS.md`, for each component `pnpm components --new` lists.
- **Choices to check:** decisions the issue didn't settle, with the reason.
- **Known limits:** what the work leaves open, with the issue number from step 5 for each that has one.
- **Testing:** what you ran and its result, including failures and what you didn't run. For e2e, give only the specs you ran locally and their results; the full Playwright suite is left to CI.

## 7. Report

List the commits and any files you left out. List the issues you created, with their links, so the user can close any they don't want. Then end with the full PR URL on its own line.
