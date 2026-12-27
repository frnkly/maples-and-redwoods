// Encrypts a page into a password-locked page that is safe to host publicly.
// Usage: node lock.mjs <input.html> <output.html>
// The password is read from the PAGE_PASSWORD env var, or asked for on the terminal.
// Nothing but ciphertext, salt and IV ends up in the output.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { webcrypto as crypto, createHash } from 'node:crypto';
import { createInterface } from 'node:readline';

// Symmetric-only design, aligned with NSA CNSA 2.0 (AES-256, SHA-384/512). No public-key crypto,
// so nothing here is exposed to Shor's algorithm. Algorithm names are stored in the payload
// so they can be swapped later (crypto agility).
const ITER = 600000; // PBKDF2 iterations
const HASH = 'SHA-512';
const [, , inFile, outFile] = process.argv;
if (!inFile || !outFile) { console.error('Usage: node lock.mjs <input.html> <output.html>'); process.exit(1); }

const ask = q => new Promise(res => { const rl = createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, a => { rl.close(); res(a); }); });
const password = process.env.PAGE_PASSWORD || await ask('Password: ');
if (password.length < 24) { console.error('Use a passphrase of at least 24 characters (e.g. 5 random words).'); process.exit(1); }

const enc = new TextEncoder();
// Reuse the previous build's salt so "Remember on this device" keeps working across updates.
// The IV stays random for every build, which is what AES-GCM needs.
let salt = crypto.getRandomValues(new Uint8Array(16));
try {
  const prev = JSON.parse(readFileSync(outFile, 'utf8').match(/const P = (\{.*?\});/)[1]);
  if (prev.iter === ITER && prev.hash === HASH && prev.salt) salt = new Uint8Array(Buffer.from(prev.salt, 'base64'));
} catch (e) { /* no previous build: new salt */ }
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: HASH }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
// Content Security Policy: only the exact inline scripts below may run (by SHA-256 hash),
// and the page may not fetch, post or load anything from other sites.
const sha = t => "'sha256-" + createHash('sha256').update(t, 'utf8').digest('base64') + "'";
const scriptHashes = html => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => sha(m[1]));
const csp = hashes => `default-src 'none'; script-src ${hashes.join(' ')}; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'`;
const cspMeta = hashes => `<meta http-equiv="Content-Security-Policy" content="${csp(hashes)}">`;
let inner = readFileSync(inFile, 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/g, '');
const innerHashes = scriptHashes(inner);
if (!/<head>/i.test(inner)) { console.error('Input page needs a <head> tag.'); process.exit(1); }
inner = inner.replace(/<head>/i, m => m + '\n' + cspMeta(innerHashes));
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(inner)));
const b64 = u => Buffer.from(u).toString('base64');
const payload = JSON.stringify({ v: 2, kdf: 'PBKDF2', hash: HASH, cipher: 'AES-256-GCM', iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });

let page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><title>Family page</title>
<style>
:root{color-scheme:light dark}
@font-face{font-family:'Young Serif';font-weight:400;font-display:swap;src:url(fonts/young-serif-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:Outfit;font-weight:400;font-display:swap;src:url(fonts/outfit-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:Outfit;font-weight:600;font-display:swap;src:url(fonts/outfit-latin-600-normal.woff2) format('woff2')}
@font-face{font-family:Caveat;font-weight:700;font-display:swap;src:url(fonts/caveat-latin-700-normal.woff2) format('woff2')}
body{margin:0;min-height:100vh;display:grid;place-items:center;font:17px/1.5 Outfit,system-ui,-apple-system,sans-serif;background:#faf7f2;color:#1f2a33}
@media (prefers-color-scheme:dark){body{background:#14171b;color:#e9e6e0}input{background:#1c2026;color:inherit}}
form{width:min(360px,calc(100vw - 32px))}
h1{font-family:'Young Serif',Georgia,serif;font-weight:400;font-size:34px;line-height:1.05;margin:0 0 4px}
.sub{font-family:Caveat,'Bradley Hand',cursive;font-weight:700;font-size:22px;color:#2a7f7a;margin:0 0 16px;transform:rotate(-1.5deg);transform-origin:left}
@media (prefers-color-scheme:dark){.sub{color:#5cc2bb}}
input#p{width:100%;padding-right:76px!important;font:inherit;padding:12px 14px;border:1px solid #c9c2b6;border-radius:10px;box-sizing:border-box}
#b{margin-top:12px;width:100%;font:inherit;font-weight:600;padding:12px;border:0;border-radius:10px;background:#2a7f7a;color:#fff;cursor:pointer}
.pw{position:relative}
#t{position:absolute;border:0;font-family:inherit;right:6px;top:50%;transform:translateY(-50%);width:auto;margin:0;padding:8px 12px;min-height:36px;background:transparent;color:inherit;font-size:15px;font-weight:600;border-radius:8px}
#t:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid #4b5aa8;outline-offset:2px}
label.r{display:flex;gap:8px;align-items:center;margin-top:12px;font-size:15px}
#m{min-height:24px;margin-top:10px;font-size:15px;color:#c03d2b}
</style></head><body>
<form id="f" autocomplete="on">
<h1>Family page</h1>
<p class="sub">just for the four of us</p>
<input type="text" name="username" value="family" autocomplete="username" hidden>
<div class="pw"><input id="p" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password" required autofocus><button type="button" id="t" aria-pressed="false" aria-controls="p">Show</button></div>
<label class="r"><input id="r" type="checkbox"> Remember on this device</label>
<button id="b">Open</button>
<div id="m" role="status"></div>
</form>
<script>
{
const P = ${payload};
const u = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const K = 'fam-key-' + P.salt;
async function derive(pw) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: u(P.salt), iterations: P.iter, hash: P.hash || 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
}
async function show(key) {
  const html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u(P.iv) }, key, u(P.ct)));
  document.open(); document.write(html); document.close();
}
(async () => { // remembered key
  if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r));
  try { const raw = localStorage.getItem(K); if (raw) await show(await crypto.subtle.importKey('raw', u(raw), 'AES-GCM', false, ['decrypt'])); } catch (e) { try { localStorage.removeItem(K); } catch (_) {} }
})();
document.getElementById('t').addEventListener('click', () => {
  const p = document.getElementById('p'), t = document.getElementById('t'), show = p.type === 'password';
  p.type = show ? 'text' : 'password'; t.textContent = show ? 'Hide' : 'Show'; t.setAttribute('aria-pressed', show); p.focus();
});
document.getElementById('f').addEventListener('submit', async e => {
  e.preventDefault();
  const m = document.getElementById('m'), b = document.getElementById('b');
  m.textContent = ''; b.disabled = true; b.textContent = 'Unlocking…';
  try {
    const key = await derive(document.getElementById('p').value);
    if (document.getElementById('r').checked) {
      const raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
      try { localStorage.setItem(K, btoa(String.fromCharCode(...raw))); } catch (_) {}
    }
    await show(key);
  } catch (err) { m.textContent = 'That password didn\\'t work.'; b.disabled = false; b.textContent = 'Open'; }
});
}
</script></body></html>
`;
page = page.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + cspMeta([...scriptHashes(page), ...innerHashes]));
writeFileSync(outFile, page);
console.log('Wrote ' + outFile);
