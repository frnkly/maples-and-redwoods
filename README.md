# Maples and redwoods

A small private planning page for our family: a year-at-a-glance timeline of paperwork,
passport renewals and travel windows. It's hosted here so we can open it from any device.

## Why it's encrypted

The page holds personal dates and details, so the published file contains **only ciphertext**.

There is no public-key cryptography anywhere, which is the part that quantum computers threaten.

## Safety guard

Run `git config core.hooksPath .githooks` once after cloning. The hooks:

- allow only known files, and only a `docs/index.html` that is real ciphertext;
- scan staged files and the branch name against a private word list kept outside the repo
  (`BLOCKLIST_FILE`, or `~/.config/maples-and-redwoods/blocklist.txt`); commits fail without it;
- accept only the commit messages "Update timeline" and "Update page".

## Updating the page

Every change goes through a pull request, so start from an up-to-date `main` on a new branch.
Branch names and pull request text are public too, so keep them vague.

```sh
git switch -c update-page   # any new, vague branch name
node lock.mjs private/timeline.html docs/index.html   # prompts for the passphrase
git add docs/index.html
git commit -m "Update timeline"
git push -u origin HEAD
```

Then open a pull request into `main`. The live page updates after it's merged.
