// Build sharing: Path of Building 2 build codes, the format pobb.in, poe.ninja, Maxroll and poe2db read and write.
// A code is base64url( zlib deflate( <PathOfBuilding2> XML ) ), see PoB's src/Classes/ImportTab.lua.
import { itemText, itemNote, parseItem, swapSet } from './items.js';
import { usedBy, manyOf, minionCount } from './calc.js';
import { enemy, spectreOf, ENEMIES } from './enemies.js';
import { t } from './i18n.js';

// Path of Building's own ids (its tree's "classes" list): not game data, only needed to talk to PoB
const POB_TREE = '1_0';   // its folder of the live game's tree (TreeData): with an older one its new passives and classes are lost
const POB_CLASS = { Ranger: 2, Duelist: 3, Shadow: 4, Huntress: 8, Warrior: 6, Mercenary: 9, Druid: 11, Witch: 1, Sorceress: 7, Monk: 10 };
const POB_ASC = { Deadeye: 'Ranger1', Pathfinder: 'Ranger3', Amazon: 'Huntress1', 'Spirit Walker': 'Huntress2', Ritualist: 'Huntress3',
  Titan: 'Warrior1', Warbringer: 'Warrior2', 'Smith of Kitava': 'Warrior3', Tactician: 'Mercenary1', Witchhunter: 'Mercenary2',
  'Gemling Legionnaire': 'Mercenary3', Oracle: 'Druid1', Shaman: 'Druid2', Infernalist: 'Witch1', 'Blood Mage': 'Witch2', Lich: 'Witch3',
  'Abyssal Lich': 'Witch3b', Stormweaver: 'Sorceress1', Chronomancer: 'Sorceress2', 'Disciple of Varashta': 'Sorceress3',
  'Martial Artist': 'Monk1', Invoker: 'Monk2', 'Acolyte of Chayula': 'Monk3', 'Master at Arms': 'Duelist1', Knight: 'Duelist2',
  Assassin: 'Shadow1', Infiltrator: 'Shadow2' };
const POB_SLOT = { weapon: 'Weapon 1', offhand: 'Weapon 2', helmet: 'Helmet', body: 'Body Armour', gloves: 'Gloves', boots: 'Boots',
  amulet: 'Amulet', ring1: 'Ring 1', ring2: 'Ring 2', ring3: 'Ring 3', belt: 'Belt', flask1: 'Flask 1', flask2: 'Flask 2', charm1: 'Charm 1', charm2: 'Charm 2', charm3: 'Charm 3', charm4: 'Charm 4', charm5: 'Charm 5', charm6: 'Charm 6',
  'swap:weapon': 'Weapon 1 Swap', 'swap:offhand': 'Weapon 2 Swap' };   // weapon set II
const rev = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [String(v), k]));
export const ASC_OF = rev(POB_ASC), SLOT_OF = rev(POB_SLOT), CLASS_OF = rev(POB_CLASS);

// ---------- code <-> XML
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
function b64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_');
}
const unb64 = s => Uint8Array.from(atob(s.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const encode = async xml => b64(await pipe(new TextEncoder().encode(xml), new CompressionStream('deflate')));
export const decode = async code => new TextDecoder().decode(await pipe(unb64(code), new DecompressionStream('deflate')));

const x = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// PoB's <PlayerStat> list, filled with this app's own numbers (PoB recomputes them on load; pobb.in shows them and
// refuses a <Build> with no children). Values the data cannot give (null) are left out.
function playerStats(c) {
  if (!c) return '';
  const r = c.res || {}, rows = [['Str', c.attrs?.str], ['Dex', c.attrs?.dex], ['Int', c.attrs?.int], ['Life', c.life], ['Mana', c.mana],
    ['EnergyShield', c.es], ['Spirit', c.spirit], ['Armour', c.armour], ['Evasion', c.evasion],
    ...['Fire', 'Cold', 'Lightning', 'Chaos'].map(k => [k + 'Resist', r[k.toLowerCase()]?.capped])];
  return rows.filter(([, v]) => v != null && Number.isFinite(+v)).map(([k, v]) => `<PlayerStat stat="${k}" value="${v}"/>`).join('');
}

// ctx: { stats(b): calc.js character(), N: tree nodes, gems: gems.json, clsOf(asc), ascStart(asc), classRoot(asc), roots: Set of class start ids, maxSockets }
export function toXML(b, ctx) {
  const cls = ctx.clsOf(b.asc), st = ctx.ascStart(b.asc), set1 = b.set1 || [], set2 = b.set2 || [];
  const nodes = [...new Set([...b.nodes, ...st ? [st] : [], ...b.ascNodes, ...set1, ...set2])];
  const attr = k => Object.entries(b.attrs || {}).filter(([, v]) => v === k).map(([id]) => id).join(',');
  // PoB keeps set I in Weapon 1 / 2 and set II in their Swap slots, whichever is in hand (useSecondWeaponSet)
  const hand = b.wset === 2, inHand = Object.entries(b.items || {}).map(([s, it]) => [hand && /^(weapon|offhand)$/.test(s) ? 'swap:' + s : s, it]);
  const items = [...inHand, ...Object.entries(b.swap || {}).map(([s, it]) => [hand ? s : 'swap:' + s, it])].map(([slot, it]) => [slot, itemText(it)]).filter(([, txt]) => txt);
  const iid = Object.fromEntries(items.map(([slot], i) => [slot, i + 1]));
  const byName = Object.fromEntries(ctx.gems.map(g => [g.name, g]));
  // The monsters of its Spectres and tamed Beasts: Path of Building keeps a list of each in <Build> and gives the gem none
  // that is not there. It knows a monster by its Spectre variety's id, and only some of those with one name: all of the name
  // are listed, the gem's own first (it leaves out the ids it does not know, and takes the first when the gem's is not there)
  const herd = [['Spectre: {0}', 'Spectre'], ['Companion: {0}', 'BeastCompanion']].flatMap(([n, tag]) => { const own = b.gems.filter(g => g.name === n).map(g => spectreOf(g.spectre)).filter(Boolean);
    return [...new Set([...own, ...ENEMIES.filter(m => own.some(o => o.en === m.en))].map(m => m.id))].map(id => `<${tag} id="${x(id)}"/>`); }).join('');
  const gem = (name, level, quality = 0, count = 1, who = '') => `<Gem nameSpec="${x(who ? name.replace('{0}', enemy(who)?.en) : name)}"${byName[name] ? ` gemId="${x(byName[name].id)}"` : ''} level="${level}" quality="${quality}" count="${count}"${who ? ` skillMinion="${x(who)}"` : ''} enabled="true"/>`;   // who: the monster a Spectre or a tamed Beast is
  const jewels = items.filter(([s]) => s.startsWith('jewel:'));
  return `<?xml version="1.0" encoding="UTF-8"?>
<PathOfBuilding2>
<Build level="${b.level}" targetVersion="0_1" className="${x(cls)}" ascendClassName="${x(b.asc === cls ? 'None' : b.asc)}" mainSocketGroup="1" viewMode="TREE">${playerStats(ctx.stats?.(b))}${herd}</Build>
<Tree activeSpec="1"><Spec title="${x(b.name)}" treeVersion="${POB_TREE}" classInternalId="${POB_CLASS[cls] ?? ''}" ascendancyInternalId="${POB_ASC[b.asc] ?? ''}" nodes="${nodes.join(',')}" masteryEffects="">
${[[1, set1], [2, set2]].filter(([, s]) => s.length).map(([k, s]) => `<WeaponSet${k} nodes="${s.join(',')}"/>`).join('')}
<Sockets>${jewels.map(([s]) => `<Socket nodeId="${s.slice(6)}" itemId="${iid[s]}"/>`).join('')}</Sockets>
<Overrides><AttributeOverride strNodes="${attr('str')}" dexNodes="${attr('dex')}" intNodes="${attr('int')}"/></Overrides>
</Spec></Tree>
<Skills activeSkillSet="1"><SkillSet id="1">
${b.gems.map((g, i) => usedBy(b, i) ? null : `<Skill enabled="${g.enabled !== false}" slot="" mainActiveSkill="1">${gem(g.name, g.level ?? 20, g.quality, manyOf(g) ? minionCount(g) : 1, spectreOf(g.spectre)?.id)}${
   b.gems.filter((x, k) => usedBy(b, k) === g).map(x => gem(x.name, x.level ?? 20, x.quality)).join('')}${(g.supports || []).filter(Boolean).map(s => gem(s, 1)).join('')}</Skill>`).filter(Boolean).join('\n')}
</SkillSet></Skills>
<Items activeItemSet="1">
${items.map(([s, txt]) => `<Item id="${iid[s]}">${x(txt)}</Item>`).join('\n')}
<ItemSet id="1" useSecondWeaponSet="${hand}">${items.filter(([s]) => POB_SLOT[s]).map(([s]) => `<Slot name="${POB_SLOT[s]}" itemId="${iid[s]}"/>`).join('')}</ItemSet>
</Items>
<Notes>${x(b.notes)}</Notes>
<Config activeConfigSet="1"><ConfigSet id="1" title="Default">${(ctx.quests || []).map(q => {
    const n = ctx.questPick(b, q);   // as PoB keeps them: a reward is on unless it says false, a choice is its option's own text
    return q.pick ? n ? `<Input name="${x(q.key)}" string="${x(q.options[n - 1].text)}"/>` : '' : n ? '' : `<Input name="${x(q.key)}" boolean="false"/>`;
  }).join('')}</ConfigSet></Config>
</PathOfBuilding2>`;
}

// self-check: a tamed Beast's code lists its monster for Path of Building by its Spectre variety's id, and names it
{ const z = ENEMIES.find(m => m.en === 'Zekoa, the Headcrusher' && m.spectre_of), s = z && toXML({ name: '', asc: '', level: 1, nodes: [], ascNodes: [], items: {}, gems: [{ name: 'Companion: {0}', spectre: z.id }] }, { clsOf: () => '', ascStart: () => null, gems: [] });
  console.assert(!z || s.includes(`<BeastCompanion id="${z.spectre_of}"/>`) && s.includes(`nameSpec="Companion: ${z.en}"`) && s.includes(`skillMinion="${z.spectre_of}"`), 'a Beast in a Path of Building code', s); }

// -> { build, warn: [what could not be read], specs: [each tree's title], active: the open one's index }; at: the tree to
// read (an index of specs), else the one Path of Building had open
export function fromXML(xml, ctx, blank, at) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml'), root = doc.documentElement;
  if (doc.querySelector('parsererror') || root.nodeName !== 'PathOfBuilding2') throw new Error('not a Path of Building 2 build');
  const kids = (el, name) => el ? [...el.children].filter(c => c.nodeName === name) : [];
  const ids = s => (s || '').split(',').map(v => v.trim()).filter(v => ctx.N[v]);
  const warn = [], b = blank();
  const build = kids(root, 'Build')[0], tree = kids(root, 'Tree')[0];
  b.level = Math.min(100, Math.max(1, +build?.getAttribute('level') || 1));
  const specs = kids(tree, 'Spec'), openSpec = Math.max(0, specs.indexOf(specs[(+tree?.getAttribute('activeSpec') || 1) - 1])), spec = specs[at ?? openSpec];
  // ascendancy: PoB's internal id, else the names; a build without one has the base class alone
  const asc = ASC_OF[spec?.getAttribute('ascendancyInternalId')] || build?.getAttribute('ascendClassName');
  const cls = CLASS_OF[spec?.getAttribute('classInternalId')] || build?.getAttribute('className');
  b.asc = ctx.ascs.find(a => a.name === asc)?.name || ctx.ascs.find(a => a.class === cls)?.class || b.asc;
  b.name = spec?.getAttribute('title') || b.asc;
  if (spec) {
    const sets = [1, 2].map(k => new Set(ids(kids(spec, 'WeaponSet' + k)[0]?.getAttribute('nodes'))));
    const main = [], ascN = [];
    for (const id of ids(spec.getAttribute('nodes'))) {
      const n = ctx.N[id];
      if (n.ascendancy) { if (n.ascendancy === b.asc && !n.ascendancy_start) ascN.push(id); }
      else if (sets[0].has(id) || sets[1].has(id) || ctx.roots.has(id)) continue;
      else main.push(id);
    }
    const start = ctx.classRoot(b.asc);
    b.nodes = main.length || sets[0].size || sets[1].size ? [start, ...main] : [];
    b.ascNodes = ascN; b.set1 = [...sets[0]]; b.set2 = [...sets[1]];
    const ov = spec.querySelector('Overrides > AttributeOverride');
    b.attrs = {};
    if (ov) for (const k of ['str', 'dex', 'int']) for (const id of ids(ov.getAttribute(k + 'Nodes'))) b.attrs[id] = k;
  }
  // skills: each active gem of a group gets that group's supports
  const byId = Object.fromEntries(ctx.gems.map(g => [g.id, g])), byName = Object.fromEntries(ctx.gems.map(g => [g.name.toLowerCase(), g]));
  const skills = kids(root, 'Skills')[0], set = kids(skills, 'SkillSet');
  const active = set.find(s => s.getAttribute('id') === skills.getAttribute('activeSkillSet')) || set[0] || skills;
  b.gems = [];
  for (const sk of kids(active, 'Skill')) {
    const gs = kids(sk, 'Gem').map(e => {
      const g = byId[e.getAttribute('gemId')] || byName[(e.getAttribute('nameSpec') || '').toLowerCase()];
      if (!g) warn.push(e.getAttribute('nameSpec') || e.getAttribute('gemId'));
      return g && { g, level: +e.getAttribute('level') || 20, quality: +e.getAttribute('quality') || 0, count: Math.floor(+e.getAttribute('count')) || 1, spectre: /\{0\}/.test(g.name) && enemy(e.getAttribute('skillMinion'))?.id };
    }).filter(Boolean);
    const sup = gs.filter(o => o.g.kind === 'support').map(o => o.g.name).slice(0, ctx.maxSockets);
    // a skill the tree or an item grants comes twice from an imported character: as the game lists it, and as PoB adds it
    const again = sk.getAttribute('source') ? b.gems.map(g => g.name) : [];
    // a meta gem and the skills in it are one group (Mortar Cannon and its Cluster Grenade): those skills go in it
    const act = gs.filter(o => o.g.kind !== 'support' && !again.includes(o.g.name)), meta = act.find(o => o.g.tags?.includes('meta'));
    const metaN = meta && b.gems.filter(x => x.name === meta.g.name).length;   // the build's second meta gem of that name, or third...
    for (const o of act)
      b.gems.push({ name: o.g.name, level: o.level, ...o.quality ? { quality: o.quality } : {}, ...o.count > 1 && manyOf(o.g) ? { count: Math.min(o.count, 99) } : {}, ...o.spectre && { spectre: o.spectre }, sockets: Math.min(ctx.maxSockets, Math.max(2, sup.length + (o === meta ? act.length - 1 : 0))),
        supports: [...sup], ...meta && o !== meta && { meta: meta.g.name, ...metaN && { metaN } }, ...sk.getAttribute('enabled') === 'false' && { enabled: false } });
  }
  // items: the active item set's slots, and the tree's jewel sockets
  const itemsEl = kids(root, 'Items')[0], text = {};
  for (const it of kids(itemsEl, 'Item')) text[it.getAttribute('id')] = it.textContent;
  const isets = kids(itemsEl, 'ItemSet'), iset = isets.find(s => s.getAttribute('id') === itemsEl?.getAttribute('activeItemSet')) || isets[0];
  const place = [...kids(iset, 'Slot').map(s => [SLOT_OF[s.getAttribute('name')], s.getAttribute('itemId')]),
    ...spec ? kids(kids(spec, 'Sockets')[0], 'Socket').map(s => ['jewel:' + s.getAttribute('nodeId'), s.getAttribute('itemId')]) : []];
  b.items = {}; delete b.swap;
  for (const [slot, id] of place) {
    if (!slot || !text[id]) continue;
    const r = parseItem(text[id]);
    if (!r) { warn.push(text[id].split('\n').map(l => l.trim()).filter(Boolean).slice(1, 3).join(' ')); continue; }
    const it = r.name ? { ...r.item, name: r.name } : r.item;   // a rare's name, written back on export
    if (slot.startsWith('swap:')) (b.swap ||= {})[slot.slice(5)] = it; else b.items[slot] = it;
    warn.push(...r.missed);
  }
  b.wset = 1; if (iset?.getAttribute('useSecondWeaponSet') === 'true' || iset?.getAttribute('weaponSet') === '2') swapSet(b, 2);   // (newer Path of Building: weaponSet)
  b.notes = kids(root, 'Notes')[0]?.textContent.trim() || '';
  // the level is the build's own, and so are its campaign rewards (the active <ConfigSet>, written as in toXML)
  b.lvl = b.level;
  const config = kids(root, 'Config')[0], sets = kids(config, 'ConfigSet'), flat = s => (s || '').replace(/\s+/g, ' ').trim();
  const input = Object.fromEntries(kids(sets.find(s => s.getAttribute('id') === config.getAttribute('activeConfigSet')) || sets[0] || config, 'Input').map(e => [e.getAttribute('name'), e]));
  b.quests = {};
  for (const q of ctx.quests || []) b.quests[q.key] = q.pick ? q.options.findIndex(o => flat(o.text) === flat(input[q.key]?.getAttribute('string'))) + 1
    : +(input[q.key]?.getAttribute('boolean') !== 'false');
  // the states its player says hold (Path of Building's conditionLowLife, conditionEnemyChilled, multiplierNearbyEnemies):
  // the planner's conditions (b.conds, by condKey); names of letters and digits only, a number or true
  for (const [k, e] of Object.entries(input)) { const m = k.match(/^(condition|multiplier)(Enemy)?([A-Z][A-Za-z0-9]*)$/), n = +e.getAttribute('number');
    if (m && (e.getAttribute('boolean') === 'true' || m[1] === 'multiplier' && Number.isFinite(n) && n > 0)) (b.conds ||= {})[m[1] === 'multiplier' ? '#' + (m[2] || '') + m[3] : (m[2] ? 'enemy:' : '') + m[3]] = m[1] === 'multiplier' ? n : true; }   // (calc.js condKey)
  return { build: b, warn, specs: specs.map(s => s.getAttribute('title') || ''), active: openSpec,
    granted: [...doc.querySelectorAll('Skill[source]')].map(s => s.querySelector('Gem')?.getAttribute('nameSpec')) };   // the tree's and items' skills, in Path of Building's order
}

// ---------- the game's answer for a character, as Path of Building 2 keeps the last one it imported (serve.py pob?character):
// its gear and gems by their names, also those of a patch Path of Building does not know yet (its own file leaves them out)
const API_SLOT = { Weapon: 'weapon', Offhand: 'offhand', Weapon2: 'swap:weapon', Offhand2: 'swap:offhand', Helm: 'helmet', BodyArmour: 'body',
  Gloves: 'gloves', Boots: 'boots', Amulet: 'amulet', Ring: 'ring1', Ring2: 'ring2', Ring3: 'ring3', Belt: 'belt' };   // Path of Building's ImportTab slotMap
const plain = s => String(s ?? '').replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1');   // the game's markup: "[Sword|Two Hand Sword]" -> "Two Hand Sword"
const modLines = (mods, tag) => (mods || []).flatMap(m => plain(m?.description ?? m).split('\n')).map(l => l.trim()).filter(Boolean).map(l => tag ? `${l} (${tag})` : l);
// an item as the game's own text (Ctrl+C), which parseItem reads: names, then blocks of runes, implicits and modifiers
export function apiItemText(it) {
  const q = it.properties?.find(p => plain(p.name) === 'Quality')?.values?.[0]?.[0], block = a => a.length ? ['--------', ...a] : [];
  return [`Rarity: ${it.rarity || ['Normal', 'Magic', 'Rare', 'Unique'][it.frameType] || 'Normal'}`, ...it.name ? [plain(it.name)] : [], plain(it.typeLine),
    '--------', `Item Level: ${it.ilvl || 1}`, ...q ? [`Quality: ${q} (augmented)`] : [],
    ...block([...it.sockets?.length ? ['Sockets: ' + it.sockets.map(() => 'S').join(' ')] : [], ...(it.socketedItems || []).map(r => 'Rune: ' + plain(r.typeLine))]),
    ...block([...modLines(it.enchantMods, 'enchant'), ...modLines(it.runeMods, 'rune')]), ...block(modLines(it.implicitMods, 'implicit')),
    ...block([...modLines(it.fracturedMods, 'fractured'), ...modLines(it.explicitMods), ...modLines(it.mutatedMods), ...modLines(it.desecratedMods, 'desecrated'), ...modLines(it.craftedMods, 'crafted')]),
    ...it.corrupted ? ['--------', 'Corrupted'] : []].join('\n');
}
export function fromCharacter(j, ctx, blank) {
  const c = j?.character || j, P = c?.passives, warn = [], b = blank();
  if (!c || !Array.isArray(c.equipment) || !P) throw new Error('not a character');
  b.name = plain(c.name) || b.name; b.level = b.lvl = Math.min(100, Math.max(1, +c.level || 1));
  b.gameLvl = b.lvl;   // the game's own: the panel does not call it too low for the passives (the quests' points of 1.0 are not in the data)
  const cls = ASC_OF[c.class] || c.class;   // the ascendancy by its id ('Duelist2') or name, else the class's name
  b.asc = ctx.ascs.find(a => a.name === cls)?.name || ctx.ascs.find(a => a.class === cls)?.class || b.asc;
  // the tree as fromXML takes it: the weapon sets' passives apart (specialisations set1, set2), and the attributes chosen
  const has = x => ctx.N[x], sets = [1, 2].map(k => new Set((P.specialisations?.['set' + k] || []).map(String).filter(has))), main = [], ascN = [];
  for (const id of (P.hashes || []).map(String).filter(has)) {
    const n = ctx.N[id];
    if (n.ascendancy) { if (n.ascendancy === b.asc && !n.ascendancy_start) ascN.push(id); }
    else if (!sets[0].has(id) && !sets[1].has(id) && !ctx.roots.has(id)) main.push(id);
  }
  b.nodes = main.length || sets[0].size || sets[1].size ? [ctx.classRoot(b.asc), ...main] : [];
  b.ascNodes = ascN; b.set1 = [...sets[0]]; b.set2 = [...sets[1]]; b.attrs = {};
  for (const [id, o] of Object.entries(P.skill_overrides || {})) { const k = o?.id?.match(/^generic_attribute_(str|dex|int)/)?.[1]; if (k && has(id)) b.attrs[id] = k; }
  // the gems in the skill slots, left to right, each with the supports in it; a meta gem's skills go in it (fromXML)
  const byName = Object.fromEntries(ctx.gems.map(g => [g.name.toLowerCase(), g])), gem = n => byName[plain(n).toLowerCase()] || byName[plain(n).toLowerCase().replace(/ support$/, '')];
  const prop = (s, name) => parseInt(s.properties?.find(p => plain(p.name) === name)?.values?.[0]?.[0]) || 0;
  b.gems = [];
  for (const s of [...c.skills || []].sort((x, y) => (x.x ?? 1e3) - (y.x ?? 1e3))) {
    const g = gem(s.typeLine);
    if (!g) { warn.push(plain(s.typeLine)); continue; }
    const parts = (s.socketedItems || []).map(x => ({ x, g: gem(x.typeLine) })).filter(o => o.g || void warn.push(plain(o.x.typeLine)));
    const sup = parts.filter(o => o.g.kind === 'support').map(o => o.g.name).slice(0, ctx.maxSockets), inner = parts.filter(o => o.g.kind !== 'support');
    const metaN = inner.length && b.gems.filter(x => x.name === g.name).length, one = (x, o, n) => ({ name: o.name, level: prop(x, 'Level') || 1,
      ...prop(x, 'Quality') ? { quality: prop(x, 'Quality') } : {}, sockets: Math.min(ctx.maxSockets, Math.max(2, n, sup.length)), supports: [...sup] });
    b.gems.push(one(s, g, s.gemSockets?.length || 0));
    for (const o of inner) b.gems.push({ ...one(o.x, o.g, 0), meta: g.name, ...metaN && { metaN } });
  }
  // the gear: flasks then charms in the belt's row, the jewels by the game's order of the tree's sockets (PassiveJewelSlots)
  b.items = {}; delete b.swap;
  for (const it of [...c.equipment, ...c.jewels || []]) {
    const at = ctx.jewelSlots?.[it.x], slot = it.inventoryId === 'Flask' ? (it.x > 1 ? 'charm' + (it.x - 1) : 'flask' + (it.x + 1))
      : it.inventoryId === 'PassiveJewels' ? at && 'jewel:' + at : API_SLOT[it.inventoryId];
    if (!slot) continue;
    const r = parseItem(apiItemText(it));
    if (!r) { warn.push([it.name, it.typeLine].filter(Boolean).map(plain).join(' ')); continue; }
    const o = r.name ? { ...r.item, name: r.name } : r.item;
    if (slot.startsWith('swap:')) (b.swap ||= {})[slot.slice(5)] = o; else b.items[slot] = o;
    warn.push(...r.missed);
  }
  b.wset = 1;
  // the campaign's rewards: those whose lines the character's reward stats hold (quest_stats), the earliest first, as
  // Path of Building 2 reads them (ImportQuestRewardConfig); one stat several quests give (Spirit) goes by its total
  const key = l => plain(l).toLowerCase().trim().replace(/\d+(\.\d+)?/g, '#'), val = l => +(plain(l).match(/\d+(\.\d+)?/)?.[0] || 0), tot = {}, took = new Set();
  for (const l of P.quest_stats || []) tot[key(l)] = (tot[key(l)] || 0) + val(l);
  const quests = ctx.quests || [], one = quests.filter(q => !q.pick && q.options.length === 1 && !q.options[0].text.trim().includes('\n'));
  for (const k of new Set(one.map(q => key(q.options[0].text)))) {
    const qs = one.filter(q => key(q.options[0].text) === k);
    if (qs.length > 1) for (let m = 1; m < 1 << qs.length; m++)
      if (qs.reduce((t, q, i) => t + (m >> i & 1) * val(q.options[0].text), 0) === tot[k]) { qs.forEach((q, i) => m >> i & 1 && took.add(q.key)); tot[k] = 0; break; }
  }
  const fits = text => { const ls = text.split('\n').map(l => l.trim()).filter(Boolean); if (!ls.every(l => (tot[key(l)] || 0) >= val(l))) return false; ls.forEach(l => tot[key(l)] -= val(l)); return true; };
  const got = Object.fromEntries(quests.map(q => [q.key, q.pick ? q.options.findIndex(o => fits(o.text)) + 1 : +(took.has(q.key) || fits(q.options[0].text))]));
  if (P.quest_stats) b.quests = got;   // no list in the answer: counted from the level (an empty one is none taken: Spirit only from a passive)
  return { build: b, warn, specs: [], active: 0, granted: [] };
}

// ---------- the game's own build planner (0.5): a .build JSON file, read from Documents/My Games/Path of Exile 2/BuildPlanner
// Layout as Path of Building 2 writes it (src/Modules/BuildExportPoE2.lua). The file has no levels, attributes or items:
// gem levels and the gear go in as notes the planner shows.
const INVENTORY = {   // game InventoryId + position, from PoB's generated src/Data/InventorySlots.lua
  weapon: ['Weapon1', 0], offhand: ['Offhand1', 0], helmet: ['Helm1', 0], body: ['BodyArmour1', 0], gloves: ['Gloves1', 0],
  boots: ['Boots1', 0], amulet: ['Amulet1', 0], ring1: ['Ring1', 0], ring2: ['Ring2', 0], belt: ['Belt1', 0],
  flask1: ['Flask1', 0], flask2: ['Flask1', 1], charm1: ['Flask1', 2], charm2: ['Flask1', 3], charm3: ['Flask1', 4] };
export const TREE_VERSION = '1.0';
export function toBuildFile(b, ctx, en = false) {   // en: in English, not the page's language
  const st = ctx.ascStart(b.asc), byName = Object.fromEntries(ctx.gems.map(g => [g.name, g]));
  // the game's ascendancy id is the one in its start node's id (AscendancyWitch1Start__ -> Witch1)
  const ascendancy = ctx.N[st]?.id.match(/^Ascendancy(.+?)Start/)?.[1] || POB_ASC[b.asc];
  const set = {};
  for (const [k, s] of [[1, b.set1], [2, b.set2]]) for (const id of s || []) set[id] = k;
  const passives = [...new Set([...b.nodes, ...st ? [st] : [], ...b.ascNodes, ...Object.keys(set)])]
    .filter(id => ctx.N[id]?.id).map(id => ({ id: ctx.N[id].id, weapon_set: set[id] || 0 }));
  const skills = b.gems.filter(g => byName[g.name]).map(g => {
    const sup = (g.supports || []).filter(n => byName[n]).map(n => byName[n].id);
    return { id: byName[g.name].id, additional_text: (en ? 'Level' : t('Level')) + ' ' + (g.level ?? 20), ...sup.length ? { support_skills: sup } : {} };
  });
  const inventory_slots = Object.entries(b.items || {}).filter(([slot]) => INVENTORY[slot])
    .map(([slot, it]) => ({ inventory_id: INVENTORY[slot][0], slot_x: INVENTORY[slot][1], ...it.unique && { unique_name: it.unique }, additional_text: itemNote(it, en) }))
    .filter(s => s.additional_text || s.unique_name);   // a unique by its name, as the official format has it
  return JSON.stringify({ name: b.name || (en ? 'Unnamed' : t('Unnamed')), ...ascendancy ? { ascendancy } : {}, ...b.notes ? { description: b.notes } : {},
    passives, skills, inventory_slots }, null, 2);
}
export const buildFileName = b => (b.name || 'Unnamed').replace(/[\\/:*?"<>|\x00-\x1f]/g, '-') + ` [${TREE_VERSION}].build`;

// ---------- sites (through serve.py: browsers block them from this page)
export const SITES = [
  { id: 'pobbin', name: 'pobb.in', home: 'https://pobb.in/' },
  { id: 'poeninja', name: 'poe.ninja', home: 'https://poe.ninja/poe2/pob' },
  { id: 'maxroll', name: 'Maxroll', home: 'https://maxroll.gg/poe2/planner' },
  { id: 'poe2db', name: 'poe2db', home: 'https://poe2db.tw/pob/' },
];
export async function upload(site, code) {
  const r = await fetch('/share/upload?site=' + site, { method: 'POST', body: code });
  const out = (await r.text()).trim();
  if (!r.ok || !/^https:\/\//.test(out)) throw new Error(out || r.statusText);
  return out;
}
export async function download(link) {
  const r = await fetch('/share/download?url=' + encodeURIComponent(link));
  if (!r.ok) throw new Error((await r.text()) || r.statusText);
  return (await r.text()).trim();
}
