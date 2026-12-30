# Rules for this repository

This repo is **public**. It publishes an encrypted family page.

1. No personal or sensitive information may ever appear in an unencrypted file (README, scripts,
   comments, config, filenames) or in git metadata (commit messages, branch names, tags,
   PR titles or bodies, issue text).
2. Commit messages are intentionally vague, such as "Update timeline". Do not make them more
   descriptive.
3. Only ciphertext produced by `lock.mjs` is published, in `docs/index.html`. The readable page lives
   in `private/` (gitignored) and is never committed, staged or pasted anywhere public.
4. Before any commit, run `git config core.hooksPath .githooks` once so the pre-commit allowlist
   is active. If the hook blocks a file, do not bypass it with `--no-verify`; ask the owner.
5. Commits need `BLOCKLIST_FILE` pointing at the owner's private word list (never in this repo).
   The commit-msg hook only accepts "Update timeline" or "Update page".
6. Every change goes through a pull request, including routine page updates. Never push directly to
   `main`.
7. When in doubt, leave it out.

## Before opening a pull request

1. Review your own complete change against the base branch. Use this repo's code review skill if it
   has one, otherwise any code review skill or command you have. Failing that, read the diff by hand
   for correctness, security, privacy, performance, maintainability, tests and docs, and whether it
   does what was asked.
2. Verify each finding against the code and fix the real ones. Then run the relevant checks and
   review the fixes.
3. If a serious finding is left unfixed, ask the owner before opening the pull request.
4. Say in the pull request description how the change was reviewed and what was left open. The
   description is public, so rule 1 above applies: describe a sensitive finding to the owner
   privately, not there.
