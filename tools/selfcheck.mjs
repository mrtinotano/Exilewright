// Runs the app's own console.assert self-checks outside the browser: `node tools/selfcheck.mjs` from the repo's root.
// The page's modules are imported as they are, their data read from disk; exits 1 if a module fails to load or an assert fails.
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
let failed = 0, ran = 0;
const assert = console.assert;
console.assert = (ok, ...msg) => { ran++; if (!ok) { failed++; console.error('FAIL assert:', ...msg); } };

globalThis.fetch = async u => {
  const f = String(u).replace(/^\//, '');   // as serve.py: the game data from the repo, the rest from app/
  try { return new Response(await readFile(new URL((f.startsWith('poe2_data/') ? '' : 'app/') + f, root))); }
  catch { return new Response('', { status: 404 }); }
};
const mem = new Map();
globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k), key: i => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
globalThis.addEventListener = globalThis.removeEventListener = () => {};
globalThis.document = { documentElement: {}, querySelectorAll: () => [], querySelector: () => null, addEventListener() {} };

// the page's modules with self-checks (app.js and scene.js need the page itself)
for (const m of ['calc.js', 'items.js', 'enemies.js', 'trade.js', 'filter.js', 'optimize.js']) {
  try { await import(new URL('app/' + m, root)); }
  catch (e) { failed++; console.error('FAIL', m, e); }
}
console.assert = assert;
console.log(failed ? `${failed} failed` : `${ran} self-checks passed`);
if (!ran) failed = 1;   // none ran: the check itself is broken
process.exit(failed ? 1 : 0);
