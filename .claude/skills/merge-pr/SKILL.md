---
name: merge-pr
description: Merge a PR, update the local main, and delete the PR's branch locally and on GitHub.
disable-model-invocation: true
---

Land a PR and leave the clone on an up-to-date `main`. Invoking this is the user's go-ahead to merge and to delete the PR's branch in both places, so run every step without asking again. Anything typed after the command (a PR number, a branch name, "despite the failing check") overrides the defaults below.

## 1. Pick the PR

This machine also has a work account in `gh`. Run `gh auth status --active`, and if it isn't `NillsvanLimbeek`, run `gh auth switch --hostname github.com --user NillsvanLimbeek`.

Take the PR the user named, otherwise the one for the current branch. If neither gives a PR, list the open ones and end here.

```sh
git fetch origin
gh pr view <n> --json number,title,url,state,isDraft,baseRefName,headRefName,headRefOid,mergeable,mergeStateStatus
```

Remember `headRefOid` as the **reviewed tip**: the exact commit that gets merged, and what makes the deletes in step 4 safe. If the PR is already `MERGED`, check only the `git status` condition of step 2, then go to step 3.

## 2. Merge

Merge only when all of these hold. Otherwise stop with nothing changed, and report which one failed:

- The PR is open, not a draft, targets `main`, and has no conflicts. `mergeable: UNKNOWN` means GitHub is still working it out, so ask again.
- The local branch, if there is one, points at the reviewed tip. Extra local commits are work the PR would miss.
- `git status` is clean, or the current branch is `main`. Changes on another branch may belong to the PR.
- Every check passed. Wait for running ones with `gh pr checks <n> --watch`, in the background. A docs-only PR runs only Lint.

```sh
gh pr merge <n> --rebase --match-head-commit <reviewed tip>
```

Leave out `--delete-branch`: step 4 deletes the branch after checks that flag skips.

Done when `gh pr view <n> --json state` says `MERGED`.

## 3. Update main

```sh
git switch main
git pull --rebase --autostash origin main
```

This keeps unpushed commits on `main`, on top of the merged ones. On a conflict, in the rebase or in restoring the autostash, stop and show the conflicting files.

Done when `git merge-base --is-ancestor origin/main main` succeeds and `origin/main` contains the PR's `mergeCommit`.

## 4. Delete the branch

First retarget any PR stacked on this branch, because GitHub closes a PR when its base branch is deleted: `gh pr list --base <branch>`, then `gh pr edit <m> --base main` for each.

Then delete each copy that still points at the reviewed tip:

```sh
git push --no-verify --force-with-lease=<branch>:<reviewed tip> origin --delete <branch>
git branch -D <branch>
git fetch --prune origin
```

- **`-D`:** a rebase merge gives the commits new hashes, so `-d` always refuses. Compare `git rev-parse <branch>` with the reviewed tip first; that comparison replaces the check `-d` would do.
- **A copy that moved past the reviewed tip** holds unmerged work. Keep it and report it.
- **`--no-verify`:** the pre-push hook checks code, and a delete pushes none.
- **A copy that is already gone** counts as deleted.

Done when `git branch -a --list '*<branch>'` shows only copies you kept on purpose.

## 5. Report

Give the PR's title and URL, the commit `main` is now on, which branches were deleted or kept and why, and any PRs you retargeted. If other open PRs now conflict with `main`, name them.
