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
6. When in doubt, leave it out.
