---
description: Commit staged changes, push the current branch, and open a pull request
---

Commit all staged changes, push them to the current branch, and open a pull request.

Follow these steps in order. If any step fails, stop and report the error.

1. Run `git status` to show what will be committed. Stop and tell me if nothing is staged, or if the current branch is `main`, since a pull request needs a separate branch.
2. Run `git diff --staged` to review the changes.
3. Write a commit message in Conventional Commits format (`type(scope): description`), based only on what is staged. Add a body explaining what changed and why, since it becomes the PR body.
4. Run `git commit` with that message. Do not stage any additional files.
5. Run `git push origin <current-branch>`, using the current branch name.
6. Run `gh pr create --fill` to open a pull request using the commit message as the PR body.

When finished, share the pull request URL.
