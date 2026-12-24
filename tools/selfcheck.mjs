// Runs the app's own console.assert self-checks outside the browser: `node tools/selfcheck.mjs` from the repo's root.
// The page's modules are imported as they are, their data read from disk; exits 1 if a module fails to load or an assert fails.
import { readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
let failed = 0, ran = 0;
console.assert = (ok, ...msg) => { ran++; if (!ok) { failed++; console.error('FAIL assert:', ...msg); } };

globalThis.fetch = async u => {
  const f = String(u).replace(/^\//, '');   // as serve.py: the game data from the repo, the rest from app/
  try { return new Response(await readFile(new URL((f.startsWith('poe2_data/') ? '' : 'app/') + f, root))); }
  catch { return new Response('', { status: 404 }); }
};
const mem = new Map();
globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) };
globalThis.addEventListener = globalThis.removeEventListener = () => {};
globalThis.document = { documentElement: {}, querySelectorAll: () => [], addEventListener() {} };

// the page's modules with self-checks (app.js and scene.js need the page itself)
for (const m of ['calc.js', 'items.js', 'enemies.js', 'trade.js', 'filter.js', 'optimize.js', 'share.js']) {
  try { await import(new URL('app/' + m, root)); }
  catch (e) { failed++; console.error('FAIL', m, e); }
}
// every stat id the app reads is one the game's data still has: a patch renames them, and a renamed one silently does nothing
// (1.0 left dozens so). tools/gone_stats.txt: the known ones it reads and the data lacks (its own keys, stats of old items);
// `node tools/selfcheck.mjs --gone` writes it again once the new ones are looked at
ran++;
const dir = new URL('poe2_data/available/', root), have = new Set(), gone = new Set();
for (const f of await readdir(dir)) if (/^[a-z_]+\.json$/.test(f)) for (const [k] of (await readFile(new URL(f, dir), 'utf8')).matchAll(/[\w%+-]{8,}/g)) have.add(k);
for (const f of await readdir(new URL('app/', root))) if (f.endsWith('.js')) {
  const src = (await readFile(new URL('app/' + f, root), 'utf8')).replace(/(^|\s)\/\/.*$/gm, '');
  for (const [, , k] of src.matchAll(/(['"])([a-z\d%][\w%+-]*_[\w%+-]*)\1/gi)) if (k.split('_').length > 2 && !have.has(k)) gone.add(k);
}
const list = new URL('tools/gone_stats.txt', root);
if (process.argv.includes('--gone')) await writeFile(list, [...gone].sort().join('\n') + '\n');
const known = new Set((await readFile(list, 'utf8')).split(/\r?\n/)), fresh = [...gone].filter(k => !known.has(k));
if (fresh.length) { failed++; console.error('FAIL stat ids the data no longer has:', fresh.join(', ')); }
// a module's function used by another file that does not import it (the Skills tab stopped so on 2026-12-23: uniqueBeast):
// names exported by one, called or read in another as a free name. note: by the text, so a local or a word of a text with
// that name anywhere in the file hides it; it is for the names long enough to be nobody else's
ran++;
const code = new Map(), exporter = new Map();
for (const f of await readdir(new URL('app/', root))) if (f.endsWith('.js')) {
  const s = (await readFile(new URL('app/' + f, root), 'utf8')).replace(/(^|\s)\/\/.*$/gm, ''); code.set(f, s);
  for (const m of s.matchAll(/^export (?:async )?(?:const|let|function\*?|class) (\w{6,})/gm)) exporter.set(m[1], f);
}
const loose = [];
for (const [f, s] of code) for (const [n, from] of exporter) if (f !== from && new RegExp(`(?<![\\w$.'"\`-])${n}\\(`).test(s) && !new RegExp(`(import|const|let|function|class)\\b[^;=()]*\\b${n}\\b|[,{(]\\s*${n}\\s*[,})=]|as ${n}\\b`).test(s)) loose.push(`${n} (${from}) in ${f}`);
if (loose.length) { failed++; console.error('FAIL used without importing it:', loose.join(', ')); }
// the states scene.js asks itself for (meIs.X()) that it does not have: the fight stops at the first one
const scene = await readFile(new URL('app/scene.js', root), 'utf8');
const stateless = [...new Set([...scene.matchAll(/\bmeIs\.(\w+)\(/g)].map(m => m[1]))].filter(k => !new RegExp(`[ ,{]${k}(?:: |\\(|,)`).test(scene));
if (stateless.length) { failed++; console.error('FAIL states scene.js does not have:', stateless.join(', ')); }
console.log(failed ? `${failed} failed` : `${ran} self-checks passed`);
if (!ran) failed = 1;   // none ran: the check itself is broken
process.exit(failed ? 1 : 0);
