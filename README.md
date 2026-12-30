# Maples and redwoods

A small private planning page for our family: a year-at-a-glance timeline of paperwork,
passport renewals and travel windows. It's hosted here so the two of us can open it from
any device.

## Why it's encrypted

The page holds personal dates and details, so the published file contains **only ciphertext**.
Opening it shows a password box; the page is decrypted in your browser and the password never
leaves your device. Without the passphrase, the file is unreadable noise.

| Part | Choice |
|---|---|
| Cipher | AES-256-GCM (authenticated encryption) |
| Key derivation | PBKDF2-HMAC-SHA-512, 600,000 iterations, random 16-byte salt |
| Nonce | Random 96-bit IV per build |
| Runtime | Browser Web Crypto API, no third-party code |
| Content Security Policy | Only the page's own scripts run (by SHA-256 hash); no outside requests, forms or scripts |

There is no public-key cryptography anywhere, which is the part that quantum computers threaten.
AES-256 and SHA-512 are the symmetric algorithms in NSA's CNSA 2.0 suite. Algorithm names are
stored in the file, so they can be changed later without breaking anything.

## Layout

```
private/            readable page (gitignored, never committed)
lock.mjs            encrypts a page into a password-locked page
docs/index.html     the locked page, served by GitHub Pages
```

## Safety guard

Run `git config core.hooksPath .githooks` once after cloning. The hooks:

- allow only known files, and only a `docs/index.html` that is real ciphertext;
- scan staged files and the branch name against a private word list kept outside the repo
  (`BLOCKLIST_FILE`, or `~/.config/maples-and-redwoods/blocklist.txt`); commits fail without it;
- accept only the commit messages "Update timeline" and "Update page".

## Updating the page

Needs Node 18 or later.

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

GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / `/docs`**.

## House rules

- Use a passphrase of 5 or more random words. The script refuses anything under 24 characters.
- Never commit the readable page, not even once. Git history is public and permanent.
- Changing the passphrase protects new versions only; old versions stay in history under the old one.
- "Remember on this device" keeps the derived key in that browser's local storage. Use it only on your own devices.
