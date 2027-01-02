---
name: merge-pr
description: Merge a PR, update the local main, and delete the PR's branch, locally and on GitHub, with its agent worktree.
disable-model-invocation: true
---

Land a PR and leave the clone on an up-to-date `main`. Invoking this is the user's go-ahead to merge and to delete the PR's branch in both places and its agent worktree, so run every step without asking again. Anything typed after the command (a PR number, a branch name, "despite the failing check") overrides the defaults below.

## 1. Pick the PR

This machine also has a work account in `gh`. Run `gh auth status --active`, and if it isn't `NillsvanLimbeek`, run `gh auth switch --hostname github.com --user NillsvanLimbeek`.

Take the PR the user named, otherwise the one for the current branch. If neither gives a PR, list the open ones and end here. With several PRs, take each through steps 2 to 4 before starting the next, so every one is tested against the `main` the previous one left.

```sh
git fetch origin
gh pr view <n> --json number,title,url,state,isDraft,baseRefName,headRefName,headRefOid,mergeable,mergeStateStatus
```

Remember `headRefOid` as the **reviewed tip**: the exact commit that gets merged, and what makes the deletes in step 4 safe. If the PR is already `MERGED`, check only the `git status` condition of step 2, then go to step 3.

## 2. Merge

Merge only when all of these hold. Otherwise leave this PR as it is, and report which one failed:

- The PR is open, not a draft, targets `main`, and has no conflicts. `mergeable: UNKNOWN` means GitHub is still working it out, so ask again.
- The local branch, if there is one, points at the reviewed tip. Extra local commits are work the PR would miss.
- `git status` is clean, or the current branch is `main`. Changes on another branch may belong to the PR.
- Every check passed. Wait for running ones with `gh pr checks <n> --watch`, in the background. A docs-only PR runs only Lint.
- The PR passes **combined** with the current `main`. Its own checks ran against `main` as it was then, so they stay green when a later merge breaks them, such as a new lint rule. After a `git fetch origin`, `git merge-base --is-ancestor origin/main <reviewed tip>` succeeding means the branch already contains `main`, and its checks cover this. Otherwise test it in a temporary worktree, which can run while CI does:

```sh
dir="$(mktemp -d)/combined"
git worktree add --detach "$dir" <reviewed tip>
(cd "$dir" && git rebase origin/main && pnpm install --frozen-lockfile --prefer-offline && .githooks/pre-push)
echo "combined: exit $?"
git worktree remove --force "$dir"
```

When only the combined test fails, name the PR on `main` that caused it and propose a fix. Pushing one needs the user's go-ahead, since it adds code they haven't reviewed. The fix makes a new reviewed tip, so check every condition again.

Once they all hold, merge:

```sh
gh pr merge <n> --rebase --match-head-commit <reviewed tip>
```

Leave out `--delete-branch`: step 4 deletes the branch after checks that flag skips.

Done when `gh pr view <n> --json state` says `MERGED`.

## 3. Update main

Run steps 3 and 4 from the main checkout, the first entry of `git worktree list`, since the PR's own worktree is about to go:

```sh
cd <main checkout>
git switch main
git pull --rebase --autostash origin main
```

This keeps unpushed commits on `main`, on top of the merged ones. If the main checkout is on a branch other than the PR's, another session may be working there: leave it on that branch, update `main` with `git fetch origin main:main` instead, and report it. On a conflict, in the rebase or in restoring the autostash, stop and show the conflicting files.

Done when `git merge-base --is-ancestor origin/main main` succeeds and `origin/main` contains the PR's `mergeCommit`.

## 4. Delete the branch and its worktree

First retarget any PR stacked on this branch, because GitHub closes a PR when its base branch is deleted: `gh pr list --base <branch>`, then `gh pr edit <m> --base main` for each.

Next remove the agent worktree that has the branch checked out, if `git worktree list` shows one under `.claude/worktrees/`. Git refuses to delete a branch while a worktree has it checked out.

```sh
git -C <worktree> status --short --ignored
pgrep -fl <worktree>
git worktree remove <worktree>
git branch -d worktree-<worktree folder name>
```

- **Remove it** when the branch points at the reviewed tip, the status lists only ignored, generated files (`node_modules`, `dist`, `.wrangler`, `migrations`, test reports), and `pgrep` finds no process. Otherwise keep the worktree and its local branch, and report what is in it.
- **`worktree-*` branch:** an agent worktree starts on this branch, which stays behind when the agent switches to the PR branch. `-d` keeps it if it holds unmerged commits.

Then delete each copy of the branch that still points at the reviewed tip:

```sh
git push --no-verify --force-with-lease=<branch>:<reviewed tip> origin --delete <branch>
git branch -D <branch>
git fetch --prune origin
```

- **`-D`:** a rebase merge gives the commits new hashes, so `-d` always refuses. Compare `git rev-parse <branch>` with the reviewed tip first; that comparison replaces the check `-d` would do.
- **A copy that moved past the reviewed tip** holds unmerged work. Keep it and report it.
- **`--no-verify`:** the pre-push hook checks code, and a delete pushes none.
- **A copy that is already gone** counts as deleted.

Done when `git branch -a --list '*<branch>'` shows only copies you kept on purpose, and `git worktree list` shows the PR's worktree only if you kept it on purpose.

## 5. Report

Give the PR's title and URL, the commit `main` is now on, which branches and worktrees were deleted or kept and why, and any PRs you retargeted. Say whether the combined test ran; it leaves e2e to the CI run on `main`. If other open PRs now conflict with `main`, name them.

Then follow the runs on `main` to the end, since they are the first to run e2e on the merged PRs together. Each merge starts its own, so for every PR's `mergeCommit`, list them with `gh run list --commit <sha> --json databaseId,workflowName,status` (they take a few seconds to appear) and run `gh run watch <id> --exit-status` in the background.

Done when every run has finished and the user has its result. For a failed run, give its URL, the failing job and the error from `gh run view <id> --log-failed`, and say whether the merged code or something else, such as the setup, caused it. If a rerun would pass, the cause still needs an issue: name the one that covers it, or create one labelled `bug` and `needs-triage`.
