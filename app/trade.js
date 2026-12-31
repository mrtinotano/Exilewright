// Gear search on the official Path of Exile 2 trade site (pathofexile.com/trade2), the way Path of Building does it:
// work out what each modifier a slot can roll is worth to the build, look for listed items that have those modifiers,
// then put every item found on the build and rank them by what the calculation says they really change.
// The page cannot call the trade site itself (browsers block it, CORS): serve.py passes the calls on (/trade/...).
// Without logging in the site refuses weighted searches ("Query is too complex"), so the anonymous search asks for
// the items with the most of each of the best modifiers (or the best damage / defence of the item) and reads those;
// the weighted search itself is offered as a link that opens on the official site, where the user is logged in.
// No DOM here: optview.js is the screen.
import { affixLines, tradeItem, priceLines, classOf, needOf, haveFor, TRADE_LABELS, isCorrupted, slotType, flaskOf } from './items.js';
import { load } from './data.js';
import { englishOf } from './stats.js';

const SITE = 'https://www.pathofexile.com/trade2/search/poe2/';
// item class (items.json) -> the trade site's category
export const CATEGORY = {
  'One Hand Maces': 'weapon.onemace', 'Two Hand Maces': 'weapon.twomace', Quarterstaves: 'weapon.warstaff', Bows: 'weapon.bow', Crossbows: 'weapon.crossbow',
  Spears: 'weapon.spear', Wands: 'weapon.wand', Sceptres: 'weapon.sceptre', Staves: 'weapon.staff', Talismans: 'weapon.talisman',
  'One Hand Swords': 'weapon.onesword', 'Two Hand Swords': 'weapon.twosword', 'One Hand Axes': 'weapon.oneaxe', 'Two Hand Axes': 'weapon.twoaxe',
  Daggers: 'weapon.dagger', Flails: 'weapon.flail', Claws: 'weapon.claw', Traps: 'weapon.trap',
  Helmets: 'armour.helmet', 'Body Armours': 'armour.chest', Gloves: 'armour.gloves', Boots: 'armour.boots', Quivers: 'armour.quiver',
  Shields: 'armour.shield', 'Tower Shields': 'armour.shield', 'Crest Shields': 'armour.shield', Targes: 'armour.shield', Foci: 'armour.focus', Bucklers: 'armour.buckler', Amulets: 'accessory.amulet', Belts: 'accessory.belt', Rings: 'accessory.ring',
  'Life Flasks': 'flask.life', 'Mana Flasks': 'flask.mana', Charms: 'flask.charm', Jewels: 'jewel',   // the rest of the site's list (data/filters) is nothing a build wears: gems, waystones, relics, currency
};
// the slots a search can be for; an allocated jewel socket too ("jewel:<node id>")
export const SEARCH_SLOTS = ['weapon', 'offhand', 'helmet', 'body', 'gloves', 'boots', 'amulet', 'ring1', 'ring2', 'ring3', 'belt', 'flask1', 'flask2', 'charm1', 'charm2', 'charm3', 'charm4', 'charm5', 'charm6'];
export const STATUS = { securable: 'Instant buyout', available: 'Instant buyout or in person', any: 'Any' };
// the currencies the site prices in: the game's names and art (available.py: currency.json); `price` is the site's price
// filter, whose first option ('': no currency) is any currency worth the same in Exalted Orbs
export const MONEY = await fetch('poe2_data/available/currency.json').then(r => r.ok ? r.json() : null).catch(() => null) || { price: ['', 'exalted', 'divine', 'chaos'], currency: {} };
export const CURRENCY = MONEY.price;

// ---------- what to look for
// The modifier lines an item of class `cls` can roll, each with what its best roll adds to the build's number.
// value(items) is that number for the build wearing `items`; items: what the build wears now; slot: where the item goes.
// -> [{ hash, text, local, stats, roll, gain }] best first, only those that add something
export function wanted({ cls, slot, items, value }) {
  const memo = new Map(), at = it => { const k = JSON.stringify(it); return memo.get(k) ?? (memo.set(k, value({ ...items, [slot]: it }) || 0), memo.get(k)); };
  return affixLines(cls, items[slot]?.base).map(o => ({ ...o, gain: Math.max(...o.tries.map(x => at(x.item) - at(x.bare))) }))
    .filter(o => o.gain > 1e-9).sort((a, b) => b.gain - a.gain);
}

// ---------- the trade site
export class TradeError extends Error { constructor(msg, kind, wait) { super(msg); this.kind = kind; this.wait = wait; } }
const sleep = ms => new Promise(r => setTimeout(r, ms));
// What the site allows: [calls, seconds] windows per kind of call (it says so in every answer: "5:10:60" is 5 calls
// in 10 seconds, or 60 seconds locked out). Going over locks out for longer each time, so the planner counts its own
// calls and stays one short of every window: a short wait is slept, a long one is told to the user.
// (the exchange's: one in 5 s, as Exiled Exchange 2 starts from, till the site says)
const LIMITS = { search: [[5, 10], [15, 60], [30, 300]], fetch: [[12, 4], [16, 12]], exchange: [[2, 5]] }, sent = { search: [], fetch: [], exchange: [] };
const kindOf = path => ['search', 'fetch', 'exchange'].find(k => path.startsWith(k)) || null;
function waitFor(kind, now = Date.now()) {   // seconds until one more call of this kind fits
  let w = 0;
  for (const [n, secs] of LIMITS[kind]) {
    const m = Math.max(1, n - 1), inside = sent[kind].filter(x => x > now - secs * 1000);
    if (inside.length >= m) w = Math.max(w, (inside[inside.length - m] + secs * 1000 - now) / 1000);
  }
  return w;
}
const rules = h => (h || '').split(',').map(x => x.split(':').slice(0, 2).map(Number)).filter(([n, secs]) => n > 0 && secs > 0);
let last = 0, line = Promise.resolve();
// one call at a time, spaced out: each waits for the one asked before it (two searches at once would both find the
// gap free). A wait longer than `patience` seconds is told instead
const call = (path, body, patience) => { const r = line.then(() => callNow(path, body, patience)); line = r.catch(() => {}); return r; };
async function callNow(path, body, patience = 8) {
  const kind = kindOf(path);
  if (kind) { const w = waitFor(kind); if (w > patience) throw new TradeError('rate limit', 'wait', Math.ceil(w)); if (w > 0) await sleep(w * 1000); }
  const gap = last + 1100 - Date.now(); if (gap > 0) await sleep(gap);
  last = Date.now();
  let r;
  try { r = await fetch('trade/' + path, body ? { method: 'POST', body: JSON.stringify(body) } : undefined); }
  catch { throw new TradeError('no server', 'offline'); }
  if (kind) {
    sent[kind] = [...sent[kind].filter(x => x > last - 1800e3), last];
    const now = [...rules(r.headers.get('X-Rate-Limit-Ip')), ...rules(r.headers.get('X-Rate-Limit-Account'))];
    if (now.length) LIMITS[kind] = now;
  }
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* not the proxy: a plain file server answers 404 / 501 in HTML */ }
  if (r.status === 429) throw new TradeError(j?.error?.message || 'rate limited', 'wait', +r.headers.get('Retry-After') || 60);
  if (!j || !r.ok && !j.error) throw new TradeError(txt.slice(0, 200), r.status === 404 || r.status === 501 ? 'offline' : 'site');
  if (j.error) throw new TradeError(j.error.message || String(j.error), 'site');
  return j;
}
const cache = {};   // the site's lists (leagues, stats): asked once, and again after a day
const data = kind => (cache[kind]?.at > Date.now() - 864e5 ? cache[kind] : cache[kind] = { at: Date.now(), got: call('data/' + kind).catch(e => { delete cache[kind]; throw e; }) }).got;
export const leagues = () => data('leagues').then(j => j.result.filter(l => l.realm === 'poe2').map(l => l.id));

// adds .id (the site's stat) to each line: "explicit.stat_<number>", the number Path of Building's data gives the
// modifier. When the site's own list can be read, a line it does not have gets none. A desecrated line is found by
// its wording in the site's "desecrated" list ("+86 to maximum Life" is "# to maximum Life"); none without that list.
// The site keeps "+#" in some lines and has its own case; it writes some "reduced" lines as "increased": the exact
// wording first, then that one (the first entry of each wording kept). note: such a line weighs the wrong way in
// the weighted search (its number is negative there); flip its weight if one ever ranks high
const shape = (s, loose) => { s = s.replace(/[+-]?\d+(\.\d+)?/g, '#').replace(/\+/g, '').replace(/\bmetres\b/g, 'metre').toLowerCase().trim();
  return loose ? s.replace(/\breduced\b/g, 'increased') : s; };
// -> { known: the site's stat ids (null when it cannot be asked), desecrated(en): the id of that desecrated line,
//      total(hash): the site's total of that stat over every line of an item ("+# total to Dexterity" for
//      "+# to Dexterity": an attribute or a resistance), when it has one }
const MOD_KINDS = ['explicit', 'crafted', 'fractured', 'desecrated'];   // the site's groups of a rolled modifier
async function statIndex() {
  let known = null;
  const des = [new Map(), new Map()], text = new Map(), totals = new Map(), worded = new Map();
  try {
    const groups = (await data('stats')).result;
    known = new Set(groups.flatMap(g => g.entries.map(e => e.id)));
    for (const e of groups.find(g => g.id === 'desecrated')?.entries || []) des.forEach((m, loose) => m.has(shape(e.text, loose)) || m.set(shape(e.text, loose), e.id));
    for (const e of groups.find(g => g.id === 'explicit')?.entries || []) text.set(e.id, shape(e.text));
    for (const g of groups.filter(g => MOD_KINDS.includes(g.id))) for (const e of g.entries) { const k = shape(e.text); (worded.get(k) ?? worded.set(k, []).get(k)).push(e.id); }
    for (const e of groups.find(g => g.id === 'pseudo')?.entries || []) if (/ total to /.test(e.text)) totals.set(shape(e.text.replace(' total to ', ' to ')), e.id);
  } catch (e) { if (!(e instanceof TradeError)) throw e; }
  const desecrated = en => des[0].get(shape(en)) || des[1].get(shape(en, 1)) || null, total = hash => totals.get(text.get('explicit.stat_' + hash)) || null;
  // the site's stats for one of priceLines' lines: a desecrated one by its wording, an attribute or a resistance as the
  // item's total of it, any other as a normal, crafted, fractured or desecrated modifier alike
  const idsOf = l => l.en ? [desecrated(l.en)].filter(Boolean) : total(l.hash) ? [total(l.hash)]
    : MOD_KINDS.map(k => `${k}.stat_${l.hash}`).filter(id => known ? known.has(id) : id.startsWith('explicit'));
  // a line the app does not know (no modifier of its data words it so: "+3 to Level of all Attack Skills"), by the
  // site's own wording of it (another language's: its English, englishOf), as any kind of modifier
  const byWords = line => worded.get(shape(line)) || worded.get(shape(englishOf(line) || '')) || [];
  return { known, desecrated, idsOf, byWords };
}
export async function withIds(wants) {
  const { known, desecrated } = await statIndex();
  return wants.map(w => { const id = w.desecrated ? desecrated(w.en) : 'explicit.stat_' + w.hash;
    return { ...w, id: w.desecrated || !known || known.has(id) ? id : null }; });
}

// the item's own numbers the site can sort by, from the local modifiers worth having
const PROP = [[/local_.*physical_damage(?!_reduction)/, 'pdps'], [/local_.*(fire|cold|lightning|chaos)_damage/, 'edps'], [/local_attack_speed|local_critical_strike/, 'dps'],
  [/physical_damage_reduction_rating|armour/, 'ar'], [/evasion/, 'ev'], [/energy_shield/, 'es']];
const propOf = w => { if (!w.local) return null; for (const [re, key] of PROP) if (w.stats.some(id => re.test(id))) return key; return null; };

// the character's level and attributes leave out what it cannot wear yet: checked on each listing read
// (fits), not asked of the site, whose requirement filters leave out every item without that requirement (rings, amulets)
const filters = (cls, price) => ({ type_filters: { filters: { category: { option: CATEGORY[cls] } } },
  ...(price?.max > 0 && { trade_filters: { filters: { price: { max: +price.max, ...(price.currency && { option: price.currency }) } } } }) });
// The searches an anonymous visitor can make, best first (at most `n`): the most of one good modifier (with at least
// one more of the others), or the highest damage / defence of the item when its local modifiers are what counts.
export function plans({ cls, wants, price, state = 'securable', n = 3 }) {
  const out = new Map();
  for (const w of wants) {
    const prop = propOf(w), key = prop || (w.id && 'stat.' + w.id);
    if (!key || out.has(key)) continue;
    const others = wants.filter(o => o.id && o !== w && !propOf(o)).slice(0, 8);
    const stats = prop ? [] : [{ type: 'and', filters: [{ id: w.id }] }, ...others.length ? [{ type: 'count', value: { min: 1 }, filters: others.map(o => ({ id: o.id })) }] : []];
    out.set(key, { key, by: prop ? null : w, prop, gain: w.gain, body: { query: { status: { option: state }, stats, filters: filters(cls, price) }, sort: { [key]: 'desc' } } });
    if (out.size >= n) break;
  }
  return [...out.values()];
}
// The search Path of Building makes: every modifier weighted by what one point of it is worth, best total first.
// The site only runs it for logged-in users.
export function weighted({ cls, wants, price, state = 'securable' }) {
  const list = wants.filter(w => w.id && w.roll > 0).slice(0, 30);
  if (!list.length) return null;
  const top = Math.max(...list.map(w => w.gain / w.roll));
  return { query: { status: { option: state }, filters: filters(cls, price),
    stats: [{ type: 'weight', value: { min: 1 }, filters: list.map(w => ({ id: w.id, value: { weight: +(100 * w.gain / w.roll / top).toPrecision(3) } })) }] }, sort: { 'statgroup.0': 'desc' } };
}
export const siteLink = (league, queryId, bulk) => (bulk ? SITE.replace('/search/', '/exchange/') : SITE) + encodeURIComponent(league) + (queryId ? '/' + queryId : '');
// that one listing alone: its base (a unique: its name), item level, every modifier, seller and price
export const listingQuery = (l, state) => ({ query: { status: { option: state }, type: l.base, ...(l.rarity === 'unique' && l.name && { name: l.name }),
  ...(l.stats?.length && { stats: [{ type: 'and', filters: l.stats.map(id => ({ id })) }] }),
  filters: { ...(l.ilvl && { type_filters: { filters: { ilvl: { min: l.ilvl, max: l.ilvl } } } }), trade_filters: { filters: { ...(l.seller && { account: { input: l.seller } }), ...(l.price && CURRENCY.includes(l.price.currency) && { price: { min: l.price.amount, max: l.price.amount, option: l.price.currency } }) } } } }, sort: { price: 'asc' } });
export const siteQuery = (league, body) => SITE + encodeURIComponent(league) + '?q=' + encodeURIComponent(JSON.stringify(body));

// ---------- reading what the site lists
const plain = s => String(s).replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1');   // "[Resistances|Fire Resistance]" -> "Fire Resistance"
const KINDS = { implicitMods: 'implicit', explicitMods: 'explicit', fracturedMods: 'fractured', desecratedMods: 'desecrated', craftedMods: 'crafted' };
// the lines of one kind: text, the site's stat and the modifiers behind it (an old-style listing only has the text)
const linesOf = (it, key) => (it[key] || []).map(m => typeof m === 'string' ? { text: plain(m), kind: KINDS[key], mods: [] } : { text: plain(m.description || ''), kind: KINDS[key],
  hash: +/(\d+)$/.exec(m.hash || '')?.[1] || 0, mods: (m.mods || []).map(x => ({ name: x.name, level: x.level, mags: (x.magnitudes || []).map(g => [+g.min, +g.max]) })) });
// -> { id, name, base, rarity, mods: [text], extra: [runes and enchants, never counted], price: { amount, currency }, seller,
//      item (for the build, null when the app does not have its base), slots, missed: [lines not counted], req: { lvl, str, dex, int } it asks }
const REQ = { 62: 'lvl', 63: 'str', 64: 'dex', 65: 'int' };   // the site's requirement types
// req: { lvl, s: the character's snapshot without the item worn there, its attributes checked (items.js needOf, haveFor) }
export const fits = (req, l) => !((l.req?.lvl || 0) > (req?.lvl ?? Infinity)) && (!req?.s || ['str', 'dex', 'int'].every(k => needOf(req.s, k, l.req?.[k] || 0, l.item) <= haveFor(req.s, k, l.item)));
console.assert(fits({ lvl: 40, s: { str: 50 } }, { req: { lvl: 30 } }) && !fits({ s: { str: 50 } }, { req: { str: 60 } }), 'fits');
export function readListing(r) {
  const it = r.item || {}, lines = Object.keys(KINDS).flatMap(k => linesOf(it, k)), name = plain(it.name || ''), base = plain(it.baseType || it.typeLine || '');
  const extra = ['enchantMods', 'runeMods'].flatMap(k => linesOf(it, k).map(l => l.text)), p = tradeItem({ name, base, lines, runes: extra });
  const quality = +(it.properties || []).find(x => /Quality/.test(x.name))?.values?.[0]?.[0]?.replace(/\D/g, '') || 0;
  if (quality && flaskOf(p?.item)) p.item.quality = quality;   // a flask's quality is in what it recovers (flaskOf): counted, unlike a weapon's or an armour's
  return { id: r.id, name, base, rarity: (it.rarity || '').toLowerCase(), ilvl: it.ilvl, mods: lines.map(l => l.text), stats: [...new Set(lines.filter(l => l.hash).map(l => `${l.kind}.stat_${l.hash}`))], extra, quality,
    price: r.listing?.price ? { amount: r.listing.price.amount, currency: r.listing.price.currency } : null, seller: r.listing?.account?.name || '',
    item: p?.item || null, slots: p?.slots || [], missed: p?.missed || [], sockets: (it.sockets || []).length,
    req: Object.fromEntries((it.requirements || []).map(q => [REQ[q.type], parseInt(q.values?.[0]?.[0])]).filter(([k, n]) => k && n > 0)) };
}

// ---------- the price check: what an item like this one is worth
// Looks for listed items like it: the same base (a unique: the same unique; a rare weapon or armour: the same kind)
// whose numbers are near its own. Its own
// damage per second or armour / evasion / energy shield (propsOf: from the copied text, quality and runes included, as
// the site counts them) stand for the lines that make them (local ones); every other line (priceLines; a unique's only
// those that can roll otherwise) is asked as a normal, crafted, fractured or desecrated modifier alike, an attribute or
// a resistance as the item's total of it (as Exiled Exchange 2 asks them). All of them at most `near` % under its own
// and with no top (range; Settings; not rounded, and a number never goes past 1 towards 0: "+1 to …" stays 1 at any
// %), all of them: one it lacks is not alike.
// Without any, only the name and base. The site sorts the listings by what they are worth whatever the currency, so the
// order is the price's: no exchange rate is needed. What the cheapest alike ones ask is the answer, as listed.
// -> { total, near (the tolerance; null: only the name and base), within (how many of its `of` lines), raised (lines whose % went up to upTo),
//      prices: [{ amount, currency }] (the cheapest alike ones, at most MANY), id (the search) }
const MANY = 10, WIDE = 30;
// one listing per seller (the site's "Collapse listings by account"), as Exiled Exchange 2 prices: one seller's ten copies
// are one price, not ten
const ONE = { trade_filters: { filters: { collapse: { option: 'true' } } } };
const around = (v, near) => { if (!v) return null; const d = Math.abs(v) * near / 100, r = x => +x.toFixed(2);
  return v > 0 ? { min: r(Math.max(v - d, Math.min(v, 1))), max: r(v + d) } : { min: r(v - d), max: r(Math.min(v + d, Math.max(v, -1))) }; };
// at least the % under it, with no top (more of it is no less like it, and can ask less), as Exiled Exchange 2
// searches. A negative number keeps both ends: which way is better there is the line's own
const range = (v, near) => { const r = around(v, near); return r && v > 0 ? { min: r.min } : r; };
console.assert(JSON.stringify(range(30, 10)) === '{"min":27}' && range(-43, 10).max === -38.7 && range(0, 10) === null, 'range');
console.assert(around(1, 50).min === 1 && around(-43, 10).max === -38.7 && around(-1, 90).max === -1 && around(30, 10).min === 27, 'around');
// the lowest of the steps 5 by 5 over `near` (up to WIDE, which finds something) that finds something: `at` asked
// about half the steps each time, since a wider % finds all a narrower one does
async function lowest(near, at) {
  const steps = [];
  for (let p = near + 5; p < WIDE; p += 5) steps.push(p);
  steps.push(WIDE);
  let lo = 0, hi = steps.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (await at(steps[m])) hi = m; else lo = m + 1; }
  return steps[hi];
}
lowest(10, async p => p >= 20).then(p => console.assert(p === 20, 'lowest'));
// the numbers the site filters weapons and armour by, from the item's text in English (none in another language)
export function propsOf(text) {
  const avg = re => [...(text.match(re)?.[1] || '').matchAll(/(\d+)-(\d+)/g)].reduce((s, m) => s + (+m[1] + +m[2]) / 2, 0);
  const one = re => +(text.match(re)?.[1] || 0), aps = one(/^Attacks per Second: ([\d.]+)/m);
  const p = { pdps: avg(/^Physical Damage: (.+)$/m) * aps, edps: avg(/^Elemental Damage: (.+)$/m) * aps,
    ar: one(/^Armour: (\d+)/m), ev: one(/^Evasion Rating: (\d+)/m), es: one(/^Energy Shield: (\d+)/m) };
  return Object.fromEntries(Object.entries(p).filter(([, v]) => v > 0).map(([k, v]) => [k, Math.round(v * 10) / 10]));
}
console.assert(JSON.stringify(propsOf('Physical Damage: 280-615 (augmented)\nAttacks per Second: 1.40')) === '{"pdps":626.5}', 'propsOf');
// what the cheapest listings of search s ask (at most MANY), but those skip(item) says to leave out
async function cheapest(s, skip = () => false) {
  const ids = (s.result || []).slice(0, MANY);
  return ids.length ? ((await call(`fetch?ids=${ids.join()}&query=${encodeURIComponent(s.id)}`)).result || []).filter(r => r?.listing?.price && !skip(r.item)).map(r => r.listing.price) : [];
}
// an unidentified item (sold so, since its modifiers are a gamble): the unidentified ones of its base and rarity listed,
// of its item level or more (a higher one can roll better modifiers; a unique's does not matter), corrupted or not as
// it is (English text only: else either). -> as priceOf
export async function priceUnid({ league, item, rarity, ilvl, corrupted, state = 'available' }) {
  const s = await call('search?league=' + encodeURIComponent(league), { query: { status: { option: state }, type: item.base, filters: {
    type_filters: { filters: { rarity: { option: rarity === 'normal' || !rarity ? 'nonunique' : rarity }, ...ilvl && rarity !== 'unique' && { ilvl: { min: ilvl } } } },
    misc_filters: { filters: { identified: { option: 'false' }, ...corrupted != null && { corrupted: { option: String(corrupted) } } } }, ...ONE } }, sort: { price: 'asc' } });
  return { total: s.total, prices: await cheapest(s), id: s.id, ilvl: rarity !== 'unique' && ilvl };
}
// what else an item like it must be, as Exiled Exchange 2 asks: a non-unique one no unique (of its base); not
// corrupted when it is not (a corrupted one: either, as corruption can add or spoil); not mirrored nor sanctified
// unless it is (a non-unique); at least its rune sockets when corrupted (the only way past its base's); at least its
// quality where quality is worth something: a flask's over 20, a charm's 10 or more, a weapon's or armour's over 20
// but on a rare one (whose crafting is done)
const QUALITY = { Charms: 10, 'Life Flasks': 21, 'Mana Flasks': 21 };
function sameAs(r) {
  const unique = !!r.item.unique, cls = classOf(r.item), q = r.item.quality || 0, cat = CATEGORY[cls] || '';
  const atQ = q >= (QUALITY[cls] ?? (/^(weapon|armour)\./.test(cat) && r.rarity !== 'rare' ? 21 : Infinity));
  return {
    type_filters: { ...!unique && { rarity: { option: 'nonunique' } }, ...atQ && { quality: { min: q } } },
    misc_filters: { ...!r.corrupted && { corrupted: { option: 'false' } }, ...!unique && !r.mirrored && { mirrored: { option: 'false' } },
      ...!unique && !r.sanctified && !r.corrupted && { sanctified: { option: 'false' } } },
    equipment_filters: { ...r.corrupted && r.sockets && { rune_sockets: { min: r.sockets } } } };
}
// The site turns down a search with too many filters ("Query is too complex", and each one counts, not only the
// modifiers: 2026-12-31): a line is asked once (explicitOnly), all of them as "and", which it takes more of than a
// count, and a search it still turns down goes without its misc filters, checked on the listings read instead (notAlike)
const lineStats = (lines, k, value) => [{ ...k < lines.length || lines.some(l => l.ids.length > 1) ? { type: 'count', value: { min: k } } : { type: 'and' },
  filters: lines.flatMap((l, i) => { const v = value(l, i); return l.ids.map(id => ({ id, ...v && { value: v } })); }) }];
console.assert(JSON.stringify(lineStats([{ ids: ['a'] }, { ids: ['b'] }], 2, () => null)) === '[{"type":"and","filters":[{"id":"a"},{"id":"b"}]}]'
  && lineStats([{ ids: ['a'] }, { ids: ['b'] }], 1, () => null)[0].value.min === 1 && lineStats([{ ids: ['a', 'b'] }], 1, () => null)[0].type === 'count', 'lineStats');
const tooMany = e => e instanceof TradeError && /too complex/i.test(e.message);
const notAlike = (also, it) => (also.corrupted && it.corrupted) || (also.mirrored && (it.mirrored || it.duplicated)) || (also.sanctified && it.sanctified);
// r: parseItem's (its item, rarity, corrupted...)
// ---------- the trade site's bulk exchange: a stackable item, as Exiled Exchange 2 prices it
const BULK = await fetch('poe2_data/available/bulk.json').then(r => r.ok ? r.json() : []).catch(() => []);
// the copied text's lines, and those before its first separator (its names)
const heads = text => { const lines = text.split('\n').map(l => l.trim()), sep = lines.findIndex(l => /^-{4,}$/.test(l)); return [lines, lines.slice(0, sep < 0 ? lines.length : sep)]; };
// by its name in every language; "Uncut Skill Gem (Level 19)" also as "uncut skill gem|19", for a copied text with the
// name and its "Level: 19" on lines apart
// note: which of the two the game copies for an uncut gem has not been seen; both are read
const BULK_BY = new Map(BULK.flatMap(b => Object.entries(b).filter(([k]) => k.startsWith('name')).flatMap(([, n]) => {
  const m = n.toLowerCase().match(/^(.+?)\s*[(（]\D*(\d+)\D*[)）]$/);
  return [[n.toLowerCase(), b], ...m ? [[m[1] + '|' + m[2], b]] : []];
})));
// the copied text -> { id (the exchange's), name (English), name_<lang>..., stack } when the exchange lists it, else null: its name
// among the lines before the first separator, in any language; its stack the first "label: n/m" line ("Stack Size: 12/40")
export function bulkOf(text) {
  const [lines, head] = heads(text), lvl = propNums(lines).gem_level, b = head.map(l => BULK_BY.get(l.toLowerCase()) || BULK_BY.get(l.toLowerCase() + '|' + lvl)).find(Boolean); if (!b) return null;
  const n = lines.map(l => l.match(/^[^:：]+[:：]\s*([\d.,\s]+?)\s*\/\s*[\d.,\s]+$/)?.[1]).find(Boolean);   // \s: a thousands space too
  return { ...b, stack: n ? +n.replace(/\D/g, '') || 1 : 1 };
}
// what it goes for there in each currency paid (Exalted, Chaos and Divine Orbs), none turned into another: the site's
// market is thin and its sellers do not agree across currencies (an uncut gem at 20 exalted and at 1 divine at once).
// asks: what its sellers ask, the cheapest of each currency. bids, for one of those three orbs only (its own sellers
// are the fewest: nobody may sell divines for chaos there) and when asked for (bids): what the sellers of the other two give
// for it, the most of each
// -> { total, id (the exchange search), asks, bids: [{ pay, get, stock, currency }] (asks: `get` of it for `pay` of
//      currency; bids: `pay` of currency for `get` of it; stock: what the one offering has of what is handed over) }
const PAID = ['exalted', 'chaos', 'divine'];
// an exchange answer -> the best offer of each currency (bid: the offers are of the currency, for the item)
function tops(s, curs, bid) {
  const offers = Object.values(s?.result || {}).flatMap(r => r?.listing?.offers || []).map(({ exchange: x, item: i }) => bid
    ? { pay: i.amount, get: x.amount, stock: i.stock, currency: i.currency } : { pay: x.amount, get: i.amount, stock: i.stock, currency: x.currency });
  return curs.map(c => offers.filter(o => o.currency === c).sort((a, b) => (a.pay / a.get - b.pay / b.get) * (bid ? -1 : 1))[0]).filter(Boolean);
}
{ const o = (cur, pay, get, c2) => ({ exchange: { currency: cur, amount: pay }, item: { currency: c2, amount: get, stock: 9 } }), rate = l => l.map(x => [x.currency, x.pay, x.get]).join(' ');
  console.assert(rate(tops({ result: { a: { listing: { offers: [o('exalted', 480, 1), o('chaos', 24, 2)] } }, b: { listing: { offers: [o('exalted', 900, 2)] } }, c: null } }, PAID)) === 'exalted,900,2 chaos,24,2'
    && rate(tops({ result: { a: { listing: { offers: [o('divine', 1, 100, 'exalted')] } }, b: { listing: { offers: [o('divine', 10, 1, 'exalted'), o('divine', 2, 21, 'chaos')] } } } }, PAID, true)) === 'exalted,100,1 chaos,21,2'
    && !tops(null, PAID).length, 'tops'); }
export async function priceBulk({ league, id, state = 'available', bids = true }) {
  const curs = PAID.filter(c => c !== id), ask = (have, want) => call('exchange?league=' + encodeURIComponent(league), { engine: 'new', query: { status: { option: state === 'any' ? 'any' : 'online' }, have, want }, sort: { have: 'asc' } });
  const s = await ask(curs, [id]), b = bids && PAID.includes(id) ? await ask([id], curs).catch(() => null) : null;   // the asks are shown without the bids when those cannot be had
  return { total: (s.total || 0) + (b?.total || 0), id: s.id, asks: tops(s, curs), bids: tops(b, curs, true) };
}
// ---------- what the game's own Currency Exchange trades it at, which the trade site does not say: poe2scout's public
// API (api.poe2scout.com/swagger, through serve.py /scout). An answer is kept ten minutes; none after five seconds is none
const scouted = {};
function scout(league, id = '') {
  const k = league + '|' + id;
  if (!(scouted[k]?.at > Date.now() - 6e5)) scouted[k] = { at: Date.now(), got: fetch(`scout?league=${encodeURIComponent(league)}&id=${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(5000) })
    .then(r => r.ok ? r.json() : null).catch(() => null).then(j => { if (!j) delete scouted[k]; return j; }) };
  return scouted[k].got;
}
// refs: the league's reference currencies (each worth RelativePrice of the first of them); item: one item's prices in
// that same currency, the newest first (not needed for one of the three orbs: it is among refs)
// -> how many of each orb one of it is worth there ({ exalted, chaos, divine }, its own left out), or null: its newest
//    price is over a day old, or something is missing
function worth(refs, item, id, now = Date.now()) {
  const rate = Object.fromEntries((refs || []).map(r => [r.ApiId, r.RelativePrice])), log = item?.PriceLogs?.find(Boolean);
  const own = PAID.includes(id) ? rate[id] : log && Date.parse(log.Time) > now - 864e5 ? log.Price : 0;
  return own > 0 && PAID.every(c => rate[c] > 0) ? Object.fromEntries(PAID.filter(c => c !== id).map(c => [c, own / rate[c]])) : null;
}
{ const refs = [['exalted', 1], ['chaos', 35], ['divine', 560]].map(([ApiId, RelativePrice]) => ({ ApiId, RelativePrice })), at = Date.parse('2026-11-24T20:00:00Z');
  const item = { PriceLogs: [null, { Price: 70, Time: '2026-11-24T12:00:00.0000000Z' }] };
  console.assert(JSON.stringify(worth(refs, null, 'divine')) === '{"exalted":560,"chaos":16}' && JSON.stringify(worth(refs, item, 'ward-rune', at)) === '{"exalted":70,"chaos":2,"divine":0.125}'
    && worth(refs, item, 'ward-rune', at + 864e5) === null && worth(refs, null, 'ward-rune') === null && worth(null, item, 'divine') === null, 'worth'); }
// The site's "Exalted Orb Equivalent" goes by its own rates, which let through what is dearer (3 Chaos Orbs under 5
// exalted): each listing's price checked again at poe2scout's. A currency it has no rate for, or no answer: as the site said
async function capOf(league, price) {
  if (!(price?.max > 0) || price.currency) return () => true;
  const rate = Object.fromEntries(((await scout(league)) || []).map(r => [r.ApiId, r.RelativePrice]));
  return l => !(rate.exalted > 0 && rate[l.price?.currency] > 0) || l.price.amount * rate[l.price.currency] / rate.exalted <= price.max + 1e-9;
}
export const exchangeOf = async (league, id) => worth(...await Promise.all([scout(league), PAID.includes(id) ? null : scout(league, id)]), id);
// ---------- a skill gem and a waystone: the trade site's own filters of them (its level and quality; a waystone's tier
// and what it gives: item rarity, pack size, waystone drop chance...), from the "label: number" lines of the copied
// text, in the game's words of each language (TRADE_LABELS)
const GEMS = await load('gems.json').catch(() => []);
const GEM_BY = new Map(GEMS.flatMap(g => Object.entries(g).filter(([k]) => k === 'name' || k.startsWith('name_')).map(([, n]) => [n.replace(/<[^>]*>\{?|\}$/g, '').toLowerCase(), g])));
const LABEL = Object.values(TRADE_LABELS).flatMap(ls => Object.entries(ls).map(([f, l]) => [l.toLowerCase(), f]));
// every "label: number" line the trade site has a filter for -> { filter: number } ("Item Rarity: +29% (augmented)" -> map_iir: 29)
const propNums = lines => Object.fromEntries(lines.map(l => l.match(/^(.+?)\s*[:：]\s*\+?(-?\d+)/)).filter(Boolean)
  .map(m => [LABEL.find(([l]) => l === m[1].toLowerCase())?.[1], +m[2]]).filter(([f]) => f));
const quality = lines => +(lines.map(l => l.match(/^Quality: \+?(\d+)|^[^:：]+[:：]\s*\+(\d+)% \(augmented\)$/)?.slice(1).find(Boolean)).find(Boolean) || 0);
// the copied text -> { name (English), names (of each language), level, quality, corrupted } when it is a gem, else null
export function gemOf(text) {
  const [lines, head] = heads(text), g = head.map(l => GEM_BY.get(l.toLowerCase())).find(Boolean); if (!g) return null;
  return { name: g.name, names: g, level: propNums(lines).gem_level || 0, quality: quality(lines), corrupted: isCorrupted(text) };
}
// the copied text -> { name (its base, "Waystone (Tier 15)"), names, props: { map_iir, map_packsize... }, corrupted } when it is
// a waystone with something of its own (its rarity, pack size... raised: a rare or magic one), else null (a plain one is
// priced as what stacks, as the many like it are)
export function wayOf(text) {
  const [lines, head] = heads(text), b = head.map(l => BULK_BY.get(l.toLowerCase())).find(Boolean); if (!b?.name.startsWith('Waystone')) return null;
  const props = propNums(lines); delete props.gem_level;
  return Object.keys(props).some(f => f !== 'map_revives' && props[f] > 0) ? { name: b.name, names: b, props, corrupted: isCorrupted(text) } : null;
}
console.assert(!BULK.length || bulkOf('Item Class: Uncut Skill Gems\nRarity: Currency\nUncut Skill Gem\n--------\nLevel: 19\n--------\nItem Level: 19')?.id === 'uncut-skill-gem-19'
  && bulkOf('Rarity: Currency\nUncut Skill Gem (Level 19)\n--------\nItem Level: 19')?.id === 'uncut-skill-gem-19' && bulkOf('Rarity: Currency\nDivine Orb\n--------\nStack Size: 3/10')?.stack === 3, 'bulkOf');
// the cheapest ones like a gem: its level and quality or more, corrupted or not as it is. -> as priceOf
export async function priceGem({ league, name, level, quality: q, corrupted, state = 'available' }) {
  const s = await call('search?league=' + encodeURIComponent(league), { query: { status: { option: state }, type: name, filters: {
    ...q && { type_filters: { filters: { quality: { min: q } } } },
    misc_filters: { filters: { ...level && { gem_level: { min: level } }, corrupted: { option: String(!!corrupted) } } }, ...ONE } }, sort: { price: 'asc' } });
  return { total: s.total, prices: await cheapest(s), id: s.id };
}
// the cheapest waystones of its tier that give at least `near` % under each of its numbers (revives: as many or more),
// corrupted or not as it is (a corrupted one can no longer be crafted). -> as priceOf
export async function priceWay({ league, name, props, corrupted, state = 'available', near = 10 }) {
  const map = Object.fromEntries(Object.entries(props).filter(([, v]) => v > 0).map(([f, v]) => [f, f === 'map_revives' ? { min: v } : range(v, near)]));
  const s = await call('search?league=' + encodeURIComponent(league), { query: { status: { option: state }, type: name, filters: {
    map_filters: { filters: map }, misc_filters: { filters: { corrupted: { option: String(!!corrupted) } } }, ...ONE } }, sort: { price: 'asc' } });
  return { total: s.total, prices: await cheapest(s), id: s.id, near };
}
export async function priceOf({ league, r, text = '', state = 'available', near = 10, deep = false }) {
  const item = r.item;
  const props = propsOf(text);
  const { desecrated, idsOf, byWords } = await statIndex();
  const unknown = (r.missed || []).map(l => ({ text: l, ids: byWords(l), value: +(l.match(/[+-]?\d+(\.\d+)?/)?.[0] || 0) })).filter(l => l.ids.length);
  const lines = [...unknown, ...priceLines(item).filter(l => l.varies && !(l.local && Object.keys(props).length))
    .map(l => ({ ...l, ids: idsOf(l) }))]
    .map(l => ({ ...l, ids: explicitOnly(l.ids) })).filter(l => l.ids.length).slice(0, 8), n = lines.length;
  // a rare weapon or armour whose damage or defence is asked: any base of its kind, as Exiled Exchange 2 asks (the
  // base gives nothing more than those); a ring, amulet or belt keeps its base, whose own line is not asked
  const cat = !item.unique && Object.keys(props).length && CATEGORY[classOf(item)];
  const query = { status: { option: state }, ...(!cat && { type: item.base }), ...(item.unique && { name: item.unique }) };
  const also = sameAs(r), group = (k, f) => Object.keys(f).length ? { [k]: { filters: f } } : {};
  const filters = { ...group('type_filters', { ...also.type_filters, ...cat && { category: { option: cat } } }),
    ...group('equipment_filters', { ...also.equipment_filters, ...Object.fromEntries(Object.entries(props).map(([k, v]) => [k, range(v, near)])) }),
    ...group('misc_filters', also.misc_filters), ...ONE };
  // at least k of its lines, each of any kind (normal, crafted, fractured or desecrated: explicitOnly), line i
  // at most pct(i) % under its number. Cheapest first
  const ask = (k, pct) => call('search?league=' + encodeURIComponent(league), { query: { ...query, filters,
    stats: k ? lineStats(lines, k, (l, i) => range(l.value, pct(i))) : [] },
    sort: { price: 'asc' } }, deep ? 65 : 8);   // a thorough search waits its turn
  const search = (k, pct) => ask(k, pct).catch(e => {
    if (!tooMany(e) || !filters.misc_filters) throw e;
    delete filters.misc_filters; return ask(k, pct); });
  // all of them within the %; nothing, and `deep` (Settings): one line at a time, its % alone raised 5 by 5 up to WIDE,
  // then every line at the % it found something with. Still nothing: any one line left out. Then there is none.
  // Fewer searches (the site lets a few through at a time): all of them at WIDE first (nothing even so: no line alone
  // finds any), each line at WIDE (nothing: one search spent on it), and its lowest step halving the steps left
  let s = await search(n, () => near), k = n, wide = {}, pct = () => near;
  if (!s.total && n && deep) {
    if (near < WIDE && (await search(n, () => WIDE)).total) for (const [i, l] of lines.entries()) {
      if (!around(l.value, near)) continue;
      const at = async p => (await search(n, j => j === i ? p : near)).total;
      if (n > 1 && !await at(WIDE)) continue;   // one line: the search before asked just that
      wide[i] = await lowest(near, at);
    }
    if (Object.keys(wide).length) s = await search(n, pct = i => wide[i] || near);
    else if (n > 1) s = await search(k = n - 1, pct);
  }
  // a listing with a skill level line this one does not have ("+3 to Level of all Attack Skills", by the site's stat
  // number and wording) can be many times dearer: never one of the prices shown. note: only those, as every rare alike
  // has some other line, and which other ones raise a price this much is no table's
  const ours = new Set([...priceLines(item).map(l => l.hash ? String(l.hash) : l.en && desecrated(l.en)?.split('_').pop()), ...unknown.flatMap(l => l.ids.map(id => id.split('_').pop()))].filter(Boolean));
  const more = it => notAlike(also.misc_filters, it || {}) || ['explicitMods', 'fracturedMods', 'craftedMods', 'desecratedMods'].flatMap(k => it?.[k] || [])
    .some(m => m.hash && !ours.has(/(\d+)$/.exec(m.hash)?.[1]) && /\bto Level of\b/i.test(m.description || ''));
  const sided = n || Object.keys(props).length;
  // what the cheapest alike ones ask (as Exiled Exchange 2 lists them): no range worked out of them
  const prices = await cheapest(s, more);
  const raised = Object.values(wide);
  return { total: s.total, near: sided ? near : null, within: k, of: n, raised: raised.length, upTo: Math.max(0, ...raised), prices, id: s.id };
}

// ---------- the search
// Runs the searches, reads the first `per` items of each and rates them: value(items) with the item in `slot`.
// tick(text key, args): progress. -> { found: [{ ...listing, value, plan }] best first, searches: [{ plan, id, total }],
// unread (listed items the app has no base for), errors: [TradeError] }
export async function findGear({ league, cls, slot, items, value, wants, price, req, state, per = 10, tick }) {
  const todo = plans({ cls, wants, price, state }), out = { found: [], searches: [], unread: 0, errors: [] }, seen = new Set(), cap = await capOf(league, price);
  for (const plan of todo) {
    tick?.('Searching the trade site ({0} of {1})…', out.searches.length + out.errors.length + 1, todo.length);
    if (!await search(out, seen, { league, slot, items, value, per, req, cap, tick }, plan) && out.errors.at(-1)?.kind !== 'site') break;   // the site turned this search down: the others may still run
  }
  out.found.sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
  return out;
}
// The lines of an item (priceLines, or picked by hand: { hash | en (desecrated), value }) as the site's conditions:
// every one of them as any kind of modifier (the explicit stat finds them all: explicitOnly; one worded only as desecrated
// also as the others worded so: byWords), each at least its number (a negative one, or 0: just having it): one count
// of all their ids, at least one a line. -> { stats, n, left }
async function asLines(lines) {
  const { idsOf, byWords } = await statIndex();
  const asked = lines.map(l => ({ ...l, ids: explicitOnly([...new Set([...idsOf(l), ...l.en ? byWords(l.en) : []])]) })).filter(l => l.ids.length);
  return { left: lines.length - asked.length, n: asked.length,
    stats: asked.length ? lineStats(asked, asked.length, l => l.value > 0 && { min: Math.round(l.value * 100) / 100 }) : [] };
}
// the site's explicit stat finds crafted, fractured and desecrated modifiers too (a 'not explicit' search with any of
// them finds none): asked as well, a count counts the line twice
const explicitOnly = ids => ids.filter(id => id.startsWith('explicit.') || !ids.includes('explicit.' + id.split('.').pop()));
console.assert(JSON.stringify(explicitOnly(['explicit.stat_1', 'crafted.stat_1', 'desecrated.stat_2'])) === '["explicit.stat_1","desecrated.stat_2"]', 'explicitOnly');
// the best the price lets through first: the dearest under it, and down from there (an anonymous search cannot sort
// by the modifiers themselves: "Query is too complex")
const DEAREST = { price: 'desc' };
// Items better than `item`, from the Equipment tab: every line it has (asLines), of its kind of item (`base`: of its
// base; a unique: that unique; neither: READ of its base and then READ of any, so that what its base alone finds is
// never missing), up to the price: all of them when READ are enough, else READ spread over their prices (the 10
// dearest left out a cheaper one that asking for one more line found). Which of them is better is for the build to
// say (items.js lists those, cheapest first). note: its implicits and runes are
// not asked: the data has no trade stat for them.
// -> { found: [listing], body (the search, to open on the site), left (lines the site has no stat for), more (listed
// ones of the widest search not read, at least) }
// A rare has at most 6 modifiers, so asking for all of them is asking for a twin of it (2 gloves of a whole league had
// one's 6 lines, none as high). Nothing found: at least one fewer of them, then two, never under 2 (fewer -> those counts)
const fewer = n => [n - 1, n - 2].filter(k => k >= 2);
const atLeast = (stats, k) => [{ ...stats[0], type: 'count', value: { min: k } }];
console.assert(JSON.stringify(fewer(6)) === '[5,4]' && fewer(2).length === 0, 'fewer');
const lineKey = l => l.hash ?? 'd:' + l.en;
const READ = 30;   // listings read per kind of item: 3 fetches of 10 (the site lets 50 fetches through in 5 minutes)
// m of a list, spread over it from its first to its last (all of it when they fit)
const spread = (a, m) => a.length <= m || m < 2 ? a.slice(0, m) : Array.from({ length: m }, (_, i) => a[Math.round(i * (a.length - 1) / (m - 1))]);
console.assert(spread([1, 2, 3, 4, 5, 6, 7], 3).join() === '1,4,7' && spread([1, 2], 3).join() === '1,2' && spread([1, 2, 3], 1).join() === '1', 'spread');
export async function findBetter({ league, item, base, skip = [], price, req, state, tick }) {   // skip: lines left out (lineKey)
  const { stats, n, left } = await asLines(priceLines(item).filter(l => l.varies && !skip.includes(String(lineKey(l)))));
  const body = { query: { status: { option: state }, type: item.base, ...item.unique && { name: item.unique },
    stats, filters: filters(classOf(item), price) }, sort: DEAREST };
  tick?.('Searching the trade site ({0} of {1})…', 1, 1);
  // those with every line first; fewer than READ of them: the rest from those with one line less, then two (each
  // search's own listings read with it, 10 a fetch)
  const groups = [], seen = new Set();
  const url = 'search?league=' + encodeURIComponent(league);
  let s, need = 0, full = 0, cap = 0, more = 0;
  const take = () => { const ids = spread((s.result || []).filter(id => !seen.has(id)), cap - seen.size); ids.forEach(id => seen.add(id)); if (ids.length) groups.push({ ids, q: s.id }); more = Math.max(more, (s.total || 0) - seen.size); };
  for (const own of base || item.unique || classOf(item) === 'Charms' ? [true] : [true, false]) {   // a charm of another base is another charm
    if (!own) delete body.query.type;
    body.query.stats = stats; cap = seen.size + READ; s = await call(url, body); const had = seen.size; take(); full += seen.size - had;
    for (const k of fewer(n)) { if (seen.size >= cap) break; body.query.stats = atLeast(stats, k); need = k; s = await call(url, body); take(); }
  }
  const found = [], ok = await capOf(league, price);
  tick?.('Reading {0} items…', seen.size);
  for (const { ids, q } of groups) for (let i = 0; i < ids.length; i += 10)
    found.push(...((await call(`fetch?ids=${ids.slice(i, i + 10).join()}&query=${q}`)).result || []).map(r => r && readListing(r)).filter(l => l?.item && fits(req, l) && ok(l)));
  return { found, body, left, more, ...need && seen.size > full && { need, of: n, full } };
}
// one search: its first `per` listings not read yet, each rated with the item on the build; false when it failed
async function search(out, seen, { league, slot, items, value, per, req, cap, tick }, plan) {
  try {
    const s = await call('search?league=' + encodeURIComponent(league), plan.body);
    out.searches.push({ plan, id: s.id, total: s.total });
    const ids = (s.result || []).filter(id => !seen.has(id)).slice(0, per);
    if (!ids.length) return true;
    ids.forEach(id => seen.add(id));
    tick?.('Reading {0} items…', ids.length);
    for (const r of (await call(`fetch?ids=${ids.join()}&query=${encodeURIComponent(s.id)}`)).result || []) {
      const l = r && readListing(r);
      if (!l || !fits(req, l) || !cap(l)) continue;
      if (!l.item || !l.slots.includes(slotType(slot))) { out.unread++; continue; }
      out.found.push({ ...l, value: value({ ...items, [slot]: l.item }), plan });
    }
    return true;
  } catch (e) {
    if (!(e instanceof TradeError)) throw e;
    out.errors.push(e); return false;
  }
}
// Items with the lines picked by hand (the Optimizer's Chosen modifiers: asLines); a unique: that unique. The first
// `per` down from the dearest under the price, read and rated. -> findGear's answer, with body (the search, to open on
// the site) and left (lines the site has no stat for)
export async function findLike({ league, cls, unique, base, slot, items, value, lines, price, req, state, tick }) {
  const { stats, n, left } = await asLines(lines);
  const body = { query: { status: { option: state }, ...unique && { name: unique, type: base }, stats, filters: filters(cls, price) }, sort: DEAREST };
  const out = { found: [], searches: [], unread: 0, errors: [], body, left }, cap = await capOf(league, price);
  await search(out, new Set(), { league, slot, items, value, per: 10, req, cap, tick }, { body });
  for (const k of fewer(n)) { if (out.found.length || out.errors.length || out.searches.at(-1)?.total) break; body.query.stats = atLeast(stats, k); out.need = k; out.of = n;
    await search(out, new Set(), { league, slot, items, value, per: 10, req, cap, tick }, { body }); }
  out.found.reverse();
  return out;
}
