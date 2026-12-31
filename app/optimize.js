// "What should I take to get the most X": the passive tree path and the support gems that raise one number of the
// build the most (a skill's damage or speed, toughness, life, energy shield...). Both searches try changes and keep
// what the calculation (calc.js) says is best, so they only see what the planner calculates: a passive or support
// whose effect is conditional or not modelled counts as nothing.
// No DOM here: optview.js is the screen, app.js owns the build.
import { skill, ailDot, ailUptime, ailChanceOf, usedBy, curseLimit, character, recovery, attributes, supportKnown, metaAdds, subDamage, subsOf, dotSum, typeSets, fitsGem, skillWindow, windowStats, offHand, reservation, perId } from './calc.js';
import { typical, hitChanceExact, playerTakes, K, TYPES, enemyTakes, playerHitChance, MAP, leechRes } from './enemies.js';
import { profile } from './skillfx.js';
import { SK } from './skilldata.js';
import { newItem, sameItems } from './items.js';
import { GEM, SUPPORTS, colour } from './skills.js';

// ---------- objectives
// skill: needs a skill of the build. dec: decimals when shown. unit: printed after the number
// short: its name under the skill's own name (the Optimizer's list of objectives); inv: the number shown is 1 / the score
// (a cooldown: the shorter the better, so the searches raise its inverse)
export const OBJECTIVES = {
  dps: { label: 'Skill damage per second', short: 'Damage per Second', skill: true },
  mix: { label: 'Damage and toughness (balanced)', skill: true },
  speed: { label: 'Skill uses per second', short: 'Uses per second', skill: true, dec: 2 },
  dur: { label: 'Skill duration', short: 'Duration', skill: true, dec: 2, unit: ' s' },
  area: { label: 'Skill radius', short: 'Radius', skill: true, dec: 1, unit: ' m' },
  cd: { label: 'Skill cooldown', short: 'Cooldown time', skill: true, dec: 2, unit: ' s', inv: true },
  tough: { label: 'Toughness', dec: 1 },
  life: { label: 'Life' }, es: { label: 'Energy Shield' }, pool: { label: 'Life + Energy Shield' },
  mana: { label: 'Mana' }, spirit: { label: 'Spirit' }, armour: { label: 'Armour' }, evasion: { label: 'Evasion' },
  res: { label: 'Resistances (sum, up to their maximum)', unit: '%' }, move: { label: 'Movement speed', unit: '%' },
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// Toughness: how many hits of a normal monster of the character's level it takes to bring the character down; above
// the highest map's area level (MAP.tiers), of that level, as no monster it meets is higher (a level 100 Gas Arrow
// Infiltrator's 541 evasion counted against an accuracy of 4011, not the 1964 of its test map, and its boss hit it 15 times).
// 40% of the hits are physical and 15% each fire, cold, lightning and chaos (monsters differ: a fixed mix that makes
// every defence count). Evasion (hits that miss), block, armour and resistances are in; ailments and critical hits are
// not (Wind Dancer's more evasion at its most stages is: calc.js windEva). Chaos damage removes twice as much energy shield. The mana that takes damage before life (Mind Over Matter, the tree's share) counts too (calc.js manaPool).
// Recovery (sum given): the life regenerated and leeched a second (s: the skill whose hits leech) against what a pack of
// the Simulator's test map deals a second (monsters.json map.run: its monsters, each the yardstick one, whose hit
// enemies.js enemyStats scales by its attack time, so a hit is a second): the hits count 1 + rec / (rec + damage) times,
// twice at most. ponytail: a burst bigger than the pool kills whatever comes back (Ice Shot leeching 80,000 a second, its
// toughness counted without that bound, gave up its damage and evasion for it and died 7 times in the test), so recovery
// is worth up to one more pool (a skill's dps as calc.js gives it: one that needs charges, Eviscerate, leeches as if used
// at its attack speed)
export const PACK = (P => P.length ? P.reduce((n, p) => n + p.count + (p.extra || []).reduce((m, e) => m + e[1], 0), 0) / P.length : 1)(MAP.run?.packs || []);
const MIX = { physical: .4, fire: .15, cold: .15, lightning: .15, chaos: .15 };
// blows: the hits a test on the Simulator's map landed (scene.js stats.hits: by type, their damage before your defences and its
// squares; their accuracy, whether they can be blocked and the share of the mana they found), in place of that mix: a hit of all the
// types it came with at once, each as big as those that dealt most of it.
// And the bleeding, poison and ignite each of them left, which armour does nothing against (Whirling Blades with armour in place of
// evasion: hit 15 times a run, not 5, for as much damage, and 5,100 over time, not 1,300; it died as often with 4 times the toughness)
// Bleeding and poison go past the energy shield: the pool lasts until they alone empty the life, or all of it is gone, whichever is first
// ponytail: what the ground deals is left out
// The test map's boss kills with physical hits of over 1,000, where armour does little: a Pestilent Volley Acolyte with 8 times the
// toughness against the mix died there as often
export function toughness(c, sum, s, blows) {
  const m = typical(Math.min(c.level, MAP.tiers.at(-1)?.level ?? c.level)), life = c.life || 0;
  if (!m.damage) return life + c.es;
  const count = e => blows?.[e]?.[1] ? blows[e][0] ** 2 / blows[e][1] : 0, most = Math.max(...TYPES.map(count)), of = e => most ? count(e) / most : MIX[e], size = e => most ? blows[e][1] / blows[e][0] : m.damage;
  const M = (k, v) => blows?.[k]?.[1] > 0 ? blows[k][0] / blows[k][1] : v, mana = (c.manaPool || 0) * M('mana', 1);
  const lost = TYPES.reduce((s, type) => !of(type) ? s : s + of(type) * playerTakes(c, type, size(type)) / ((life + mana + c.es / (type === 'chaos' ? 2 : 1)) || 1), 0);   // share of the pool an average hit removes
  const dot = type => most && blows['dot ' + type] ? playerTakes(c, type, blows['dot ' + type][0] / most, false) : 0, over = TYPES.reduce((s, type) => s + dot(type), 0) / ((life + mana + c.es) || 1);
  const past = c.uDef?.dotEs ? 0 : TYPES.reduce((s, type) => s + (['physical', 'chaos'].includes(type) || c.uDef?.doubt ? dot(type) : 0), 0) / ((life + mana) || 1);   // (Decree of Loyalty: none; The Black Doubt: all of it)
  const lands = hitChanceExact(M('accuracy', m.accuracy), c.evasion * (1 + (c.windEva || 0) / 100), c.evadeMax) / 100 * (1 - M('block', 1) * clamp(c.block || 0, 0, c.blockMax ?? K.player_max_block ?? 50) / 100 * (1 - (c.blockTaken || 0) / 100));
  const k = Math.max(lost + over, past) * lands; if (!(k > 0)) return 0;
  const r = sum && recovery(c, sum), rec = r && life > 1 ? (r.lifeRegen || 0) + leeched(s, 'life') * (r.recMore ?? 1) : 0;   // (Chaos Inoculation's one life: nothing to recover)
  return (1 + rec / (rec + PACK * k * (life + mana + c.es) || 1)) / k;
}
{ const c = { level: 80, life: 1000, es: 500, evasion: 2000, armour: 3000, res: {} }, m = typical(Math.min(80, MAP.tiers.at(-1)?.level ?? 80)).damage;
  console.assert(Math.abs(toughness(c, null, null, Object.fromEntries(TYPES.map(e => [e, [MIX[e] * m, MIX[e] * m * m]]))) / toughness(c) - MIX.physical) < 1e-9, 'toughness: the mix given as blows');
  const hit = { physical: [m, m * m] }, bled = { ...hit, 'dot physical': [m, 1] }, gain = b => toughness({ ...c, armour: 30000 }, null, null, b) / toughness(c, null, null, b);
  console.assert(toughness(c, null, null, bled) < toughness(c, null, null, hit) && gain(bled) < gain(hit), 'toughness: armour does nothing against the bleeding');
  const deep = { ...hit, 'dot physical': [3 * m, 1] }, more = (x, b) => toughness({ ...c, ...x }, null, null, b) / toughness(c, null, null, b);
  console.assert(Math.abs(more({ es: 1500 }, deep) - 1) < 1e-9 && more({ es: 1500 }, hit) > 1.1 && more({ life: 2000 }, deep) > 1.9, 'toughness: energy shield does nothing against the bleeding that alone empties the life'); }
// life or mana (r) a skill's hits leech a second, as the simulator (scene.js leech): of the damage of the types it leeches
// (and a spell's whole), its increase, each hit counted up to leech_max_damage
// less the leech resistance of the Simulator's test map's monsters (92% at area level 80: the scene's d.stat.leechRes); the
// build creator counted it out and kept Sunder's mana to its leech, then ran out of mana in the test
export const leeched = (s, r, res = leechRes(MAP.tiers.at(-1)?.level || 1)) => { const x = s?.leech?.[r], mid = e => s.hits?.[e] ? (s.hits[e][0] + s.hits[e][1]) / 2 : 0;
  return !x || !(s.avg > 0) || !(s.dps > 0) ? 0 : s.dps * (x.of.reduce((n, e) => n + mid(e), 0) * x.phys + s.avg * x.all) / 100 / s.avg * x.more * Math.min(1, K.leech_max_damage / s.perHit) * (1 - res); };
console.assert(leeched({ leech: { life: { of: ['physical'], phys: 10, all: 0, more: 1 } }, hits: { physical: [50, 150] }, avg: 100, dps: 1000, perHit: 100 }, 'life', 0) === 100, 'leeched: 10% of the physical damage a second');
// hits and damage over time of a skill, per second (null: the skill deals no damage the app can work out); a gem with no
// damage of its own, what the skills it sets off deal (calc.js subDamage: Ancestral Cry's Volcanic Steps and Eruption).
// g.sub: only that one of them (the Optimizer's choice: a build for Volcanic Steps), per hit if it has no rate of its own;
// g.all: the gem's own and each of them at once, by their geometric mean (the build creator's "All of them": none left at nothing)
// The enemy the planner's damage is against: null, as the game's skill window (no resistances, no armour) less what the
// build's curses and Exposure take from them (NO_FOE), or the Simulator's enemy when the player ticks it (app.js useFoe:
// { name, st: enemies.js enemyStats })
let FOE = () => null;
export const useFoe = f => { FOE = f; };
export const foe = () => FOE();
// what s deals per second to that enemy: its hits by the enemy's resistances (less the skill's penetration) and armour,
// an attack's chance to hit by the enemy's evasion in place of the window's estimate; its damage over time by its resistances
export function versus(z, st) {
  const H = Object.entries(z.hits || {}), raw = H.reduce((t, [, [lo, hi]]) => t + lo + hi, 0);
  const k = raw ? H.reduce((t, [el, [lo, hi]]) => t + enemyTakes(st, el, lo, true, z.pen?.[el]) + enemyTakes(st, el, hi, true, z.pen?.[el]), 0) / raw : 1;
  const hit = st.evasion != null && z.hitAt?.[0][1] > 0 ? playerHitChance(z.accuracy, st.evasion) / z.hitAt[0][1] : 1;   // no evasion given (NO_FOE): the window's chance
  return (z.dps || 0) * k * hit + Object.entries(z.dot || {}).reduce((t, [el, x]) => t + enemyTakes(st, el, x, false), 0);
}
console.assert(versus({ dps: 1000, hits: { lightning: [10, 30] }, pen: { lightning: 20 }, dot: { fire: 100 } }, { res: { lightning: 75, fire: 0 }, armour: 0 }) === 550, 'versus: resistances, penetration and damage over time');
// the Simulator's enemy as build b leaves it: its resistances and armour lowered by the build's curses, as the scene's
// defence() (each by its effect and the enemy's, enemies.js curseEffect; up to the curse limit, in the build's order; not
// one that cannot apply to a monster of its level); while the Conditions hold it Exposed, by the build's Exposure (each
// element the highest of its skills' and supports', else the game's 30%, plus the tree's extra, by the enemy's
// expoEffect), and Frozen or Ignited, by the tree's resistance those states apply (Deep Freeze). ponytail: marks, consumed
// by the hit they help, are the scene's alone
const ELEM = ['fire', 'cold', 'lightning'], EXPO_RES = 30, NO_FOE = { res: { fire: 0, cold: 0, lightning: 0, chaos: 0 }, armour: 0 };   // keywords.json Exposure: -30% by default, as scene.js EXPO
// with no Simulator's enemy: the window's, of no resistances or armour, as the build's curses and Exposure leave it (null: untouched)
function lowered(b, sum) { const st = cursedFoe(NO_FOE, b, sum); return st === NO_FOE ? null : st; }
// (only a gem that can: its data, a support's, or the stats of the build name it; one of the other weapon set or of
// Summon Squire has stats of its own)
const EXPOSES = ['all_exposure_on_hit_magnitude', 'active_skill_all_elemental_exposure_magnitude', 'skill_base_oil_exposure_-_to_total_elemental_resistance', 'inflict_exposure_for_x_ms_on_ignite', 'inflict_exposure_for_x_ms_on_shock', 'support_apply_exposure_for_X_ms_on_freeze'];
const canExpose = perId(n => { const t = JSON.stringify([SK.skills[n], SK.supports?.[n]]); return EXPOSES.some(k => t.includes(k)); });
function cursedFoe(st, b, sum) {
  const C = b ? b.gems.filter(h => GEM[h.name]?.types?.includes('AppliesCurse')).map(h => skill(h, b, sum, true).curse).filter(c => c && !(c.maxLevel && st.level > c.maxLevel)).slice(0, curseLimit(sum)) : [];
  const on = k => !!b?.conds?.['enemy:' + k], X = {};
  const any = on('Exposed') && (EXPOSES.some(k => sum[k]) || b.gems.some(h => h.wset || h.name === 'Summon Squire'));
  if (on('Exposed')) for (const h of b.gems) { const E = (any || [h.name, ...h.supports || []].some(canExpose)) && skill(h, b, sum, true).ail?.expo; if (!E) continue;
    const put = (els, m) => { for (const e of els) X[e] = Math.max(X[e] || 0, Math.abs(m) * E.effect); };
    if (E.hit) put(ELEM, E.hit); if (E.skill) put(ELEM, E.skill); if (E.onIgnite) put(['fire'], EXPO_RES); if (E.onShock) put(['lightning'], EXPO_RES); if (E.onFreeze) put(ELEM, EXPO_RES); }
  const S = { fire: on('Ignited') ? sum?.['ignites_apply_fire_resistance_+'] || 0 : 0, cold: on('Frozen') ? sum?.['freeze_applies_cold_resistance_+'] || 0 : 0 };
  if (!C.length && !Object.keys(X).length && !S.fire && !S.cold) return st;
  const all = f => C.reduce((t, c) => t + (f(c) || 0) * (c.effect ?? 1) * (st.curseEffect ?? 1), 0), ex = sum?.['exposure_you_inflict_lowers_affected_resistance_by_extra_%'] || 0;
  return { ...st, armour: Math.max(0, st.armour - all(c => c.armour)), res: Object.fromEntries(Object.entries(st.res).map(([e, r]) => [e, r + all(c => c.res[e]) - (X[e] ? (X[e] + ex) * (st.expoEffect ?? 1) : 0) + (S[e] || 0)])) };
}
// self-check: Frost Bomb's Exposure lowers the Simulator's enemy's elemental resistances only while it is Exposed, by its effect on it
{ const b = { gems: [{ name: 'Spark', level: 20, supports: [] }, { name: 'Frost Bomb', level: 20, supports: [] }], items: {} }, st = { level: 82, res: { fire: 50, cold: 50, lightning: 50, chaos: 20 }, armour: 0, expoEffect: .5 };
  const x = cursedFoe(st, { ...b, conds: { 'enemy:Exposed': true } }, {}).res;
  console.assert(cursedFoe(st, b, {}) === st && x.lightning === 35 && x.cold === 35 && x.chaos === 20, 'optimize.js: Exposure', x); }
// Energy (keywords.json; the scene's gainEnergy): a meta gem that gains it per the enemy's Power when the skill you use
// Hits, Critically Hits, Shocks or Ignites (Cast on Critical, Cast on Shock, Cast on Ignite, Elemental Invocation, Fire
// Spell on Hit, Thundergod's Wrath: its stats' centienergy, more by its increased Energy) triggers each spell put in it
// each time that spell's own Energy reaches 1 per its perMs ms of the spell's use time (modifiers to it count double).
// What those spells deal per second while you use s, against the Simulator's enemy F (its Power by its rarity, as the
// scene's). ponytail: Freeze (a buildup), kills and the gains not per Power (dodge, block, casts, charms) are the scene's alone
const POWER = { normal: 1, magic: 2, rare: 5, unique: 20 };
export function triggeredBy(s, g, b, sum, F) {
  if (!F || !b?.gems || s.triggered || !(s.speed > 0) || s.avg == null) return [];
  const hits = s.speed * (s.hitAt ? s.hitAt[0][1] / 100 : 1), melee = GEM[g.name]?.tags?.includes('melee') && s.attack;
  const ev = { hit: hits, melee_hit: melee ? hits : 0, crit: hits * (s.crit || 0) / 100, shock: hits * ailChanceOf(s, b, 'shock', F.st.ail), ignite: hits * ailChanceOf(s, b, 'ignite', F.st.ail) };
  const out = [];
  for (const [i, m] of b.gems.entries()) {
    if (m === g || usedBy(b, i)) continue;
    const M = skill(m, b, sum), st = M.stats || {}, R = Object.entries(st).flatMap(([k, x]) => { const r = k.match(/_gain_X_centienergy_per_monster_power_on_(\w+)$/); return r ? [[k.startsWith('cast_lightning_spell_on_hit') ? 'melee_hit' : r[1], x]] : []; });
    const gain = R.reduce((t, [e, x]) => t + x / 100 * (ev[e] || 0), 0) * (POWER[F.rarity] || 1) * (1 + ((st['energy_generated_+%'] || 0) + (sum['energy_generated_+%'] || 0)) / 100)
      * (1 + (st['ascendancy_energy_generated_+%_final'] || 0) / 100) * (sum.energy_generation_is_doubled ? 2 : 1) * (1 + (s.stats?.['active_skill_energy_generated_+%_final'] || 0) / 100);
    if (!(gain > 0)) continue;
    for (const [j, h] of b.gems.entries()) {
      if (usedBy(b, j) !== m) continue;
      const t = skill(h, b, sum), b0 = t.castTime > 0 && 1000 / t.castTime;
      if (t.avg == null || !(t.speed > 0) || !t.spell) continue;
      const ms = 1000 * (b0 ? 1 / (b0 * Math.max(.1, 2 * t.speed / b0 - 1)) : 1 / t.speed), need = ms / (st.generic_ongoing_trigger_1_maximum_energy_per_Xms_total_cast_time || 10) * (1 - (sum['trigger_skills_refund_half_energy_spent_chance_%'] || 0) / 200);
      const rnd = M.finals || {}, rate = gain / need, z = { ...t, dps: t.perHit * rate * (1 + ((rnd['support_randomise_higher_damage_+%_final'] || 0) + (rnd['support_randomise_lower_damage_+%_final'] || 0)) / 200), dot: {} };   // Fluke, Ixchel's Torment: its damage at random between its two, as the scene's (on average their middle)
      out.push({ name: h.name, meta: m.name, rate, dps: versus(z, cursedFoe(F.st, b, sum)) });
    }
  }
  return out;
}
// Elemental Infusions (keywords.json; the scene's siphon, infTake and infPart): with Siphon Elements on, a skill that
// consumes an Infusion gets that element's from its own Shocks and Ignites (Siphon's chance each) and, against the
// Simulator's enemy, its Freezes (its chance per the enemy's Power; Freezes as its buildup builds them: none while Frozen,
// its threshold higher after one). Of its uses, the share that consume one (up to all; the chance of one more and the
// chance not to consume one counted) use the part the Infusion brings: in place of the skill's (Spark's circle, Comet's
// blast, Ice Nova's, as the scene's) or besides it. ponytail: other skills' Remnants (Orb of Storms, Living Bomb, Snap),
// Runic Extraction and Verisium are the scene's; a Remnant counts as picked up
const SIPHON = { lightning: ['shock', 'shocking'], fire: ['ignite', 'igniting'], cold: ['freeze', 'freezing'] }, INSTEAD = new Set(['Spark', 'Comet', 'Ice Nova']);
export function infused(s, g, b, sum, F) {
  const sg = b?.gems?.find(h => h.name === 'Siphon Elements'), E = sg && s.avg != null && !s.triggered && s.speed > 0 ? profile(GEM[g.name]).infuses : [];
  if (!E?.length) return [];
  const st = skill(sg, b, sum).stats || {}, hits = s.speed * (s.hitAt ? s.hitAt[0][1] / 100 : 1), A = s.ail || {}, G = K.game || {};
  const freezes = () => {   // per second, a Freeze locking its bar (FreezeThresholdModifier) for FreezeModifierDuration from when it starts
    const c = s.hits?.cold, r = c && !A.never?.freeze ? hits * (c[0] + c[1]) / 2 * (G.FreezeDamageScale || 0) * (A.freeze || 1) / Math.max(1, F.st.ailPoise || 1) : 0;
    if (!(r > 0)) return 0;
    const T = (G.FreezeDuration || 0) * (A.freezeTime || 1), L = Math.max(0, (G.FreezeModifierDuration || 0) - T), k = 1 + (G.FreezeThresholdModifier || 0) / 100;
    return 1 / (T + (r / k * L >= 1 ? k / r : L + (1 - r / k * L) / r)); };
  const parts = subsOf(g, s), out = [];
  for (const el of E) {
    const [a, v] = SIPHON[el] || [], c = (st[`infusion_remnants_%_chance_to_spawn_${el}_infusion_on_${v}_an_enemy`] || 0) / 100;
    const ev = a === 'freeze' ? F ? freezes() * (POWER[F.rarity] || 1) : 0 : hits * ailChanceOf(s, b, a, F?.st.ail);
    const C = el[0].toUpperCase() + el.slice(1), X = (parts.find(y => y.key.includes(C + 'Infus')) || parts.find(y => /Infus/.test(y.key) && !/(Cold|Fire|Lightning)Infus/.test(y.key)) || parts.find(y => /Secondary|Ground|Beam/.test(y.key)))?.s;
    const p = Math.min(1, c * ev * (1 + (sum['additional_infusion_gain_chance_%'] || 0) / 100) / (s.speed * (1 - (sum['chance_to_not_consume_infusion_%'] || 0) / 100)));
    if (X && p > 0) out.push({ el, p, s: X, instead: INSTEAD.has(g.name) });
  }
  return out;
}
// a skill's more damage when it consumes an enemy's state (Glacial Cascade's Freeze, Biting Frost) or against one (Leap
// Slam's fully broken armour), as calc.js ailments() reads them and the scene's hits pay them: while the build's
// Conditions hold that state of the enemy (enemy:Frozen...). A consumed one cannot be inflicted again for 1 s
// (keywords.json Consume; the scene's IMMUNE): at most one use a second gets it. Its unique / non-unique-only ones
// against the Simulator's enemy alone. ponytail: the stun a consumed state adds is the scene's
export const STATE_COND = { freeze: 'Frozen', shock: 'Shocked', ignite: 'Ignited', armour: 'ArmourFullyBroken', stun: 'HeavyStunned', bleed: 'Bleeding', poison: 'Poisoned', chill: 'Chilled',
  electrocute: 'Electrocuted', pin: 'Pinned', immobilised: 'Immobilised', curse: 'Cursed', mark: 'Marked' };
export function stateMore(s, b, F) {
  const A = s.ail || {}, has = k => !!b?.conds?.['enemy:' + STATE_COND[k]], fits = u => u == null || F && (F.rarity === 'unique') === u;
  const H = Object.entries(s.hits || {}), raw = H.reduce((t, [, [lo, hi]]) => t + lo + hi, 0), phys = raw ? (s.hits.physical?.[0] + s.hits.physical?.[1] || 0) / raw : 0;
  let k = 1;
  for (const [st, c] of Object.entries(A.consume || {})) if (has(st)) k *= 1 + ((c.any || 0) + (F ? c[F.rarity === 'unique' ? 'unique' : 'non_unique'] || 0 : 0)) / 100 * Math.min(1, 1 / (s.speed || 1));
  for (const [st, pct, u, ph] of A.vs || []) if (has(st) && fits(u)) k *= 1 + pct / 100 * (ph ? phys : 1);
  return k;
}
// the Skills tab's: what damage() counts besides the skill window's DPS, and why (null: nothing)
export function extras(s, g, b, sum) {
  if (s.dps == null || s.triggered) return null;
  const F = FOE(), I = infused(s, g, b, sum, F), k = stateMore(s, b, F), T = F ? triggeredBy(s, g, b, sum, F) : [], P = perUse(g, s, b).map(y => ({ ...y, k: stateMore(y.s, b, F) }));
  const L = !F && lowered(b, sum);
  if (!I.length && k === 1 && !T.length && !P.length && !F && !L) return null;
  return { v: damage(s, g, b, sum), I, k, T, P, F, L };
}
// the parts every use of the skill deals to its target besides its own hit, as the scene fires them: Glacial Cascade's
// final spike, Rolling Slam's second slam, Siege Cascade's bolts' explosion, Shield Charge's hit on the enemy it crashes
// into, Explosive Spear's lodged spear exploding, Earthquake's Jagged Ground erupting (at most its patches each Detonation
// Time, as the scene), Earthshatter's spike shattered by the build's Warcry (spikeShare); each with its own more damage against a state. The scene's others are
// not: under a condition (a Shock consumed, Perfect Timing, a Frenzy Charge spent...), over time (grounds, orbs), on
// other enemies (Lightning Spear's bolts), past the target (Stampede's slam) or in place of a hit (Rapid Assault's
// last stab). ponytail: Explosive Spear's Frenzy-charged cross (in place of its explosion) is not counted
const PER_USE = new Set(['GlacialCascadeLastSpikePlayer', 'RollingSlamSecondSlamPlayer', 'SiegeCascadeExplodePlayer', 'ShieldChargeFinalConePlayer', 'ExplosiveSpearExplodePlayer']);
// ...and those the scene fires when the target is in a state, which they consume (Siphoning Strike's shockwave on a
// Shocked enemy, Fragmentation Rounds' shrapnel on a Frozen one...): while the build's Conditions hold it, at most one
// use a second (keywords.json Consume: it cannot be inflicted again for 1 s), as stateMore
export const PART_STATE = { SiphoningStrikePulsePlayer: ['shock'], FragmentationRoundsFreezeShatterPlayer: ['freeze'], SnipeFrozenExplosionPlayer: ['freeze'], ShockchainArrowExplosionPlayer: ['shock', 'electrocute'],
  ElementalSunderingFirePlayer: ['ignite'], ElementalSunderingLightningPlayer: ['shock'] };
// Earthshatter: a Warcry shatters the spikes left since the one before (the scene's trial cries once one has an enemy
// by it): each cooldown of the build's quickest Warcry, those of its uses then, up to its most spikes and those still
// standing (its duration). ponytail: the Warcry's base cooldown, no cooldown recovery nor Endurance Charges to bypass it
const spikeShare = (s, b) => { const cd = Math.min(...b.gems.filter(h => GEM[h.name]?.types?.includes('Warcry')).map(h => (SK.skills[h.name]?.constant?._cooldown_ms || 1000) / 1000)), u = s.speed || 1;
  return Math.min(1, Math.min(s.stats.spike_slam_max_spikes || 1, u * Math.min(cd, s.shape?.duration || s.stats.base_skill_effect_duration / 1000 || cd)) / (u * cd)); };
// [{ key, tab, s, w (its share of the uses), on (the states it needs, if any) }]
export const perUse = (g, s, b) => subsOf(g, s).filter(y => y.s.dps != null && !y.s.noUse).flatMap(y => PER_USE.has(y.key) ? [{ ...y, w: 1 }]
  : y.key === 'EarthshatterSpikePlayer' ? (b?.gems || []).some(h => GEM[h.name]?.types?.includes('Warcry')) ? [{ ...y, w: spikeShare(s, b) }] : []
  : y.key === 'EngageShockwavePlayer' ? b?.items?.weapon?.unique === 'Greentusk' ? [{ ...y, w: 1 }] : []   // Engage's explosion on a Parried enemy: every hit's with Greentusk in the main hand (its text)
  : y.key === 'SnipeExplosionPlayer' ? [{ ...y, w: 1 - (b?.conds?.['enemy:Frozen'] ? Math.min(1, 1 / (s.speed || 1)) : 0) }]   // Snipe's on Perfect Timing, each use (players time it, as the scene's); its Icy Blast in its place on a Frozen enemy (PART_STATE)
  : y.key === 'EarthquakeAftershockPlayer' ? [{ ...y, w: Math.min(1, (s.stats.base_number_of_earthquakes_allowed || 1) / ((s.shape?.detonate || s.stats.base_skill_detonation_time / 1000) * (s.speed || 1))) }]
  : PART_STATE[y.key]?.some(k => b?.conds?.['enemy:' + STATE_COND[k]]) ? [{ ...y, w: Math.min(1, 1 / (s.speed || 1)), on: PART_STATE[y.key] }] : []);
console.assert((n => n('Greentusk') === 1 && n() === 0)(unique => { const b = { gems: [], items: { weapon: { base: 'Sanctuary Sword', unique, implicits: [], mods: [] } } }, g = { name: 'Engage', level: 20, supports: [] };
  return perUse(g, skill(g, b, {}), b).length; }), "perUse: Engage's explosion on every hit with Greentusk in hand");
// what the enemy takes more from the Shock the build keeps on it, as the Simulator's takes(): the game's base magnitude
// by the build's shock effect, for the time the skill's own hits keep it Shocked (calc.js ailUptime), all the time when
// the Conditions say the enemy is Shocked (another skill of the build shocks it)
const shockTaken = (z, b) => 1 + (K.game?.BaseShockMagnitude || 0) * (z.ail?.shockEffect || 1) / 100 * (b?.conds?.['enemy:Shocked'] ? 1 : ailUptime(z, b, 'shock'));
// a Banner of the build (War Banner): its buff to your attacks (its base_skill_buff_<stat>_to_apply, as the scene's
// K.banner: more attack damage, increased attack speed) for the share of the time it stands: its duration, while its Glory
// builds again from your hits (its % of the enemy's Power, once every 0.5 s per enemy, as the scene's glory(), which a
// Banner builds while placed too). The enemy: the Simulator's, else a unique (the test map's boss; players place it for
// bosses). ponytail: one enemy hit; its accuracy not counted
const bannerMore = (s, b, sum, F) => {
  let m = 1; if (!s.attack || !(s.speed > 0)) return m;
  for (const h of b?.gems || []) {
    const d = GEM[h.name]?.types?.includes('Banner') && SK.skills[h.name], st = d && { ...d.constant, ...d.levels?.[h.level || 1] }, rar = F?.rarity || 'unique';
    if (!st?.active_skill_requires_X_glory) continue;
    const pw = POWER[rar] * (1 + (rar === 'unique' ? st['glory_generated_from_unique_monsters_+%_final'] || 0 : 0) / 100) * (1 + ((sum?.['glory_generation_+%'] || 0) + (sum?.['glory_generation_+%_for_banners'] || 0)) / 100);
    const rate = (st['active_skill_generates_mp_%_glory_per_attack_hit'] || 0) / 100 * pw * Math.min(s.speed, 2), D = (st.base_skill_effect_duration || 0) / 1000 * (1 + ((sum?.['banner_duration_+%'] || 0) + (sum?.['skill_effect_duration_+%'] || 0)) / 100);
    const u = Math.min(1, D * rate / st.active_skill_requires_X_glory), AE = 1 + ((sum?.['aura_effect_+%'] || 0) + (sum?.['banner_aura_effect_+%'] || 0)) / 100;
    m *= (1 + u * AE * (st['base_skill_buff_attack_damage_+%_final_to_apply'] || 0) / 100) * (1 + u * AE * (st['base_skill_buff_banner_attack_speed_+%_to_apply'] || 0) / 100 / (1 + (sum?.['attack_speed_+%'] || 0) / 100));
  }
  return m;
};
export const damage = (s, g, b, sum) => { if (g?.all) { const v = [null, ...subsOf(g, s).map(y => y.key)].map(k => damage(s, { ...g, all: false, sub: k || undefined }, b, sum)).filter(d => d > 0);
    return v.length ? Math.exp(v.reduce((t, d) => t + Math.log(d), 0) / v.length) : null; }
  // the skill's damage over time with what its hits' damaging ailments keep on the enemy (calc.js ailDot: Poison, Ignite,
  // Bleeding), for a skill with uses a second (a part the gem sets off is counted per hit)
  const x0 = g?.sub && subsOf(g, s).find(y => y.key === g.sub)?.s, z0 = x0 || s, ad = z0.dps != null ? ailDot(z0, b, sum) : {}, z = { ...z0, dot: { ...z0.dot } }, x = x0 && z, F = FOE();
  for (const k in ad) z.dot[k] = (z.dot[k] || 0) + ad[k];
  const dot = dotSum(z), n = !x0 && s.count || 1;   // n: its minions, each dealing it (calc.js minionCount)
  if (z.noUse) return null;
  if (z.dps == null && !dot) return x ? x.perHit ?? null : subDamage(s)?.v ?? null;
  const L = !F && lowered(b, sum), tk = shockTaken(z0, b), vs = y => tk * (F ? versus(y, cursedFoe(F.st, b, sum)) : L ? versus(y, L) : (y.dps || 0) + dotSum(y)), own = vs({ ...z, dps: (z.dps || 0) * stateMore(z, b, F) });
  const BM = bannerMore(s, b, sum, F); if (x) return own * BM;
  // per use: the skill's damage and its parts', the share infused using its part (in place of it or besides it); the spells it triggers
  return n * (own + perUse(g, s, b).reduce((t, y) => t + y.w * vs({ ...y.s, dps: y.s.dps * stateMore(y.s, b, F) }), 0) + infused(s, g, b, sum, F).reduce((t, y) => t + y.p * (vs({ ...y.s, dps: (y.s.perHit || 0) * s.speed }) - (y.instead ? own : 0)), 0)) * BM + (F ? triggeredBy(s, g, b, sum, F).reduce((t, y) => t + y.dps, 0) : 0); };
// the number an objective looks at, for build b with summed stats `sum` (g: the gem of b the skill objectives rate)
// The radius is app.js geo(g, sum, b) (the scene's): it sets it here
let geoOf = null;
export const useGeo = f => { geoOf = f; };
// skill() of the one of g's skills the objective rates (g.sub, else the gem's own)
const partOf = (g, s) => g?.sub && subsOf(g.of || g, s).find(y => y.key === g.sub)?.s || s;
// box: shared by the calls for one build and sum with g or one of its skills (several objectives at once): the skill and
// the character are worked out once (skill() does not look at g.sub)
export const score = (key, b, sum, g, box) => sameItems(() => scoreOf(key, b, sum, g, box));
function scoreOf(key, b, sum, g, box = {}) {
  const sk = () => box.s ||= skill(g, b, sum);
  if (key === 'dps') return damage(sk(), g, b, sum);
  if (key.startsWith('w:')) { const n = winRows(g, b, sum, sk()).find(r => r[2] === key.slice(2))?.[3]; return !n ? null : OBJECTIVES[key]?.inv ? 1 / n : n; }
  // as the Skills tab's window: a skill the gem sets off has no uses per second when it is triggered, nor the gem's
  // duration (only one of its own in the data)
  if (key === 'speed') { const x = partOf(g, sk()); return g?.sub && x.triggered ? null : x.speed || null; }
  if (key === 'dur') { const P = g?.sub && SK.skills[g.name]?.parts?.[g.sub], own = P && [P.constant, ...Object.values(P.levels || {})].some(l => l?.base_skill_effect_duration);
    return g?.sub && !own ? null : partOf(g, sk()).shape?.duration || null; }
  if (key === 'cd') { const c = partOf(g, sk()).cooldown; return c > 0 ? 1000 / c : null; }
  if (key === 'area') { const raw = g.of || g, P = g.sub && SK.skills[g.name]?.parts?.[g.sub];   // the gem's hit (Volcanic Steps) has no radius in the data
    if (g.sub && !P) return null;
    const G = geoOf?.({ ...raw, supports: g.supports ?? raw.supports, ...P && { part: g.sub } }, sum, b); return G?.radiusFromData && G.radius > 0 ? G.radius : null; }
  const c = box.c ||= character(b, sum);
  switch (key) {
    case 'mix': { const d = damage(sk(), g, b, sum); return d == null ? null : d * toughness(c, sum, sk()); }
    case 'tough': return toughness(c, sum, g && sk());
    case 'pool': return (c.life || 0) + c.es;
    case 'res': return Object.values(c.res).reduce((s, r) => s + r.capped, 0);
    default: return c[key] ?? 0;
  }
}
// the rows of the skill window of g (g.sub: of that one of its skills), as the Skills tab shows them (calc.js skillWindow)
function winRows(g, b, sum, s) {
  const raw = g.of || g, sub = g.sub && subsOf(raw, s).find(y => y.key === g.sub);
  if (g.sub && !sub) return [];
  const geom = geoOf?.({ ...raw, supports: g.supports ?? raw.supports, ...g.sub && { part: g.sub } }, sum, b) || {};
  return skillWindow(windowStats(sub ? sub.s : s, b, geom, sub ? {} : { oh: offHand(raw, b, sum, s), spirit: reservation(raw, sum, b) }), sub ? sub.tab?.csd : SK.skills[g.name]?.csd).flatMap(w => w[2]);
}
// what the planner works out for g, by objective (score's keys): its damage ('dps', its skills' included) and every row of
// its window ('w:<row id>', as shown), to tell what something changes
export const skillVec = (g, b, sum) => { const s = skill(g, b, sum), v = { dps: damage(s, g, b, sum) }; for (const r of winRows(g, b, sum, s)) v['w:' + r[2]] = r[1]; return v; };
// every row of g's skill window with a number is an objective of its own, "w:<row id>" (registered in OBJECTIVES here):
// [{ key, label }]. A time, a cost or a reservation is better shorter (inv)
const LESS = /Time$|Cooldown$|Reservation$|Delay|Interval|LifeLoss|Cost|Consumption|Spend/;
export function windowGoals(g, b, sum) {
  return winRows(g, b, sum, skill(g, b, sum)).filter(r => r[3]).map(([label, value, id]) => {
    const u = String(value).match(/[^\d\s.,]*$/)[0], key = 'w:' + id;
    OBJECTIVES[key] = { label, skill: true, unit: u === '%' ? '%' : u ? ' ' + u : '', ...LESS.test(id) && { inv: true, dec: 2 } };
    return { key, label };
  });
}
// self-check: Ancestral Cry's damage is its Volcanic Steps' and Eruption's per hit, or one of them (g.sub)
{ const b = { gems: [], items: { weapon: newItem('Felled Greatclub') } }, A = sub => score('dps', b, {}, { name: 'Ancestral Cry', level: 10, supports: [], sub }), s = skill({ name: 'Ancestral Cry', level: 10, supports: [] }, b, {});
  console.assert(A('hit') === s.hitAs.perHit && A('AncestralCryProjectilePlayer') === Object.values(s.parts)[0].perHit && Math.abs(A() - A('hit') - A('AncestralCryProjectilePlayer')) < 1e-9, 'optimizer: a skill the gem sets off', A(), A('hit')); }
// self-check: Spark's Critical Hits fill Cast on Critical, which triggers Comet: by the enemy's Power (a Unique's 20, a Rare's 5)
{ const g = { name: 'Spark', level: 20, supports: [] }, b = { gems: [g, { name: 'Cast on Critical', level: 20, supports: [] }, { name: 'Comet', level: 20, supports: [], meta: 'Cast on Critical' }], items: { weapon: newItem('Chiming Staff') } };
  const s = skill(g, b, {}), st = { level: 82, res: {}, armour: 0, evasion: 0, ail: 1e9 }, T = r => triggeredBy(s, g, b, {}, { rarity: r, st })[0];
  const f = triggeredBy(s, g, { ...b, gems: [g, { ...b.gems[1], supports: ['Fluke'] }, b.gems[2]] }, {}, { rarity: 'unique', st })[0];   // Fluke: -40% to +60%, on average +10%
  console.assert(T('unique')?.name === 'Comet' && Math.abs(T('unique').rate / T('rare').rate - 4) < 1e-9 && !triggeredBy(s, g, b, {}, null).length && Math.abs(f?.dps / T('unique').dps - 1.1) < 1e-9, 'optimize.js: triggered by Energy', T('unique'), f); }
// self-check: Siphon Elements' Remnants of Ice Nova's Freezes infuse it against a Unique (none without Siphon or the enemy)
{ const g = { name: 'Ice Nova', level: 20, supports: [] }, b = { gems: [g, { name: 'Siphon Elements', level: 20, supports: [] }], items: { weapon: newItem('Chiming Staff') } }, s = skill(g, b, {});
  const F = { rarity: 'unique', st: { level: 82, res: {}, armour: 0, evasion: 0, ail: 50, ailPoise: 50 } }, I = infused(s, g, b, {}, F);
  console.assert(I.length === 1 && I[0].el === 'cold' && I[0].p > 0 && I[0].p <= 1 && I[0].instead && !infused(s, g, b, {}, null).length && !infused(s, g, { ...b, gems: [g] }, {}, F).length, 'optimize.js: infused by Siphon Elements', I); }
// self-check: Biting Frost's more damage consuming Freeze counts only while the enemy is Frozen, one use a second
{ const g = { name: 'Frostbolt', level: 20, supports: ['Biting Frost I'] }, b = { gems: [g], items: { weapon: newItem('Chiming Staff') } }, s = skill(g, b, {}), c = s.ail?.consume?.freeze?.any;
  console.assert(c > 0 && stateMore(s, b, null) === 1 && Math.abs(stateMore(s, { ...b, conds: { 'enemy:Frozen': true } }, null) - (1 + c / 100 * Math.min(1, 1 / s.speed))) < 1e-9, 'optimize.js: consumed Freeze', s.ail?.consume); }
// self-check: each use of Glacial Cascade deals its final spike too, which consumes Freeze while the enemy is Frozen
{ const g = { name: 'Glacial Cascade', level: 20, supports: [] }, b = { gems: [g], items: { weapon: newItem('Wrapped Quarterstaff') } }, s = skill(g, b, {}), X = s.parts?.GlacialCascadeLastSpikePlayer, c = X?.ail?.consume?.freeze?.any;
  const d = damage(s, g, b, {}), f = damage(s, g, { ...b, conds: { 'enemy:Frozen': true } }, {});
  console.assert(X?.dps > 0 && c > 0 && Math.abs(d - s.dps - X.dps) < 1e-6 && Math.abs(f - d - X.dps * c / 100 * Math.min(1, 1 / s.speed)) < 1e-6, 'optimize.js: Glacial Cascade final spike', d, f, X); }
// self-check: Siphoning Strike's shockwave counts only on a Shocked enemy, one use a second
{ const g = { name: 'Siphoning Strike', level: 20, supports: [] }, b = { gems: [g], items: { weapon: newItem('Wrapped Quarterstaff') } }, s = skill(g, b, {}), X = s.parts?.SiphoningStrikePulsePlayer;
  const d = damage(s, g, b, {}), f = damage(s, g, { ...b, conds: { 'enemy:Shocked': true } }, {});
  const tf = shockTaken(s, { conds: { 'enemy:Shocked': true } });   // and on a Shocked enemy, Shock's increased damage taken
  console.assert(X?.dps > 0 && tf > 1 && Math.abs(d - s.dps * shockTaken(s, b)) < 1e-6 && Math.abs(f / tf - s.dps - X.dps * Math.min(1, 1 / s.speed)) < 1e-6, 'optimize.js: Siphoning Strike shockwave', d, f, X); }
// why a skill objective has no number (calc.js gives the reason), or null
const NOPE = { dur: 'This skill has no duration', area: 'This skill has no radius in the game data', cd: 'This skill has no cooldown' };
export const whyNot = (key, b, sum, g) => !OBJECTIVES[key].skill ? null : !g ? 'Add a skill to the build first'
  : score(key, b, sum, g) == null ? NOPE[key] || skill(g, b, sum).reason || 'This skill does not deal direct damage' : null;

// ---------- passive tree
const ATTR = { str: 'strength', dex: 'dexterity', int: 'intelligence' };
const NONE = {};
const GROW = 8;       // passives a step may take around the one it walks to (a cluster is worth the walk as a whole)
const plus = (to, stats) => { for (const id in stats) to[id] = (to[id] || 0) + stats[id]; return to; };

// Spends up to `points` passive points from what build b has allocated, one step at a time: each step looks at every
// passive it can still pay the way to, alone and with the useful passives around it, works out the objective with
// them added, and takes the group that gives the most per point. So it is a heuristic (greedy): good paths, not a
// proven best one. Attribute passives on the way become the attribute that helps the objective (else `pref`).
// Keystones change rules: only those whose every line the app calculates (KEYSTONES) are a reason to walk; the rest
// would count by their gain alone (Wildsurge Incantation's less duration, Embrace the Night's Spirit, Scarred Faith's
// recovery are not in the objectives). A jewel socket is, for the jewel the build
// has for it; and the passives in a jewel's radius get what it adds to them (Time-Lost jewels), or can be taken without
// a link to the tree (Controlled Metamorphosis, From Nothing) once its socket is allocated.
//   tree: passive_tree.json; root: the class start; base: the summed stats of b (app.js sumOf); f(sum) -> number.
//   jewels: the build's socketed jewels, allocated or not (app.js jewelsOf): id (its socket), R (items.js radiusOf),
//   in(id) (within its radius), stats (what it grants with its socket allocated), free (the passives it frees),
//   swap (Map id -> the stats a timeless jewel adds to that passive, below 0 what it takes away)
//   tick({ spent, left, value }) may return a promise (lets the page breathe): after each group taken, and every 40 ms
//   of work within one, which can take seconds; stop() true ends the search, without the group it was working out.
//   top: how many of the useful passives each step walks to (with the ones around them), the most per point by themselves
//   first; all of them if not given (the Optimizer's search). Fewer is faster, and may miss a group worth more together
// Returns { nodes (new ids, in order), attrs ({id: str|dex|int}), from, to (objective before / after), steps }.
// the keystones the objectives weigh whole, by their stat: Resolute Technique, Iron Reflexes, Chaos Inoculation, Avatar
// of Fire, Blackflame Covenant, Crimson Assault, Giant's Blood (its two-handed weapon in each hand: the build creator's),
// Mind Over Matter and Eldritch Battery (their mana costs and recovery: the build creator's mana at the end), Whispers of
// Doom, Trusted Kinship (ponytail: the curses' doubled activation delay is not in the objectives, only the Simulator's)
const KEYSTONES = new Set(['resolute_technique', 'keystone_iron_reflexes', 'keystone_chaos_inoculation', 'keystone_avatar_of_fire', 'keystone_fire_spells_become_chaos_spells', 'keystone_crimson_assault', 'keystone_giants_blood',
  'keystone_mana_shield', 'keystone_eldritch_battery', 'keystone_hex_master', 'keystone_2_companions']);
export async function optimizeTree({ tree, b, cls, base, root, extra = [], jewels = [], f, points, pref = 'str', tick, stop, top = Infinity }) {
  const N = tree.nodes, roots = new Set(tree.class_roots.map(String)), mine = id => (N[id].classes?.[cls] || N[id]).stats;   // cls: the build's class, its own passives (passive_tree.json classes)
  // nor a passive that is only ever granted, or that others unlock (the Oracle's own) until the build has those
  const got = new Set([...b.nodes, ...b.ascNodes || []]);
  const ok = id => { const n = N[id]; return n && !n.ascendancy && (n.type !== 'keystone' || Object.keys(n.stats || {}).some(k => KEYSTONES.has(k))) && (!roots.has(id) || id === root) && !n.granted && (n.needs || []).every(x => got.has(x)); };
  const counted = new Set(b['set' + (b.wset || 1)] || []);   // passives of the weapon set in use are in `base` already
  const have = new Set(b.nodes.length ? [...b.nodes, ...extra] : [root]);   // extra: the starts Split Personality opens
  const bySocket = new Map(jewels.map(j => [j.id, j]));
  const kind = id => N[id].type === 'notable' ? 'notable' : N[id].type === 'small' || N[id].type === 'attribute' ? 'small' : null;
  // what a passive gives: its own stats, what the jewels with their socket allocated add to it in their radius, and for
  // a socket with a jewel, the jewel and what its radius adds to the passives allocated already
  const statsOf = (id, a) => {
    const own = counted.has(id) ? NONE : N[id].type === 'attribute' ? plain[b.attrs?.[id] || a] : mine(id), k = kind(id), add = [];
    if (k && own !== NONE) for (const j of jewels) if (j.R && have.has(j.id) && j.in(id)) add.push(j.R[k]);
    if (own !== NONE) for (const j of jewels) if (have.has(j.id) && j.swap?.has(id)) add.push(j.swap.get(id));
    const j = bySocket.get(id);
    if (j && !have.has(id)) { add.push(j.stats); if (j.R) for (const x of have) { const kx = kind(x); if (kx && j.in(x)) add.push(j.R[kx]); if (j.swap?.has(x)) add.push(j.swap.get(x)); } }
    return add.length ? add.reduce(plus, plus({}, own)) : own;
  };
  const plain = Object.fromEntries(Object.entries(ATTR).map(([k, id]) => [k, tree.attribute_options[id]]));
  const sig = new Map(), sigOf = id => sig.get(id) ?? (sig.set(id, JSON.stringify(mine(id))), sig.get(id));
  let sum = { ...base }, left = points, cur = f(sum) || 0, at = performance.now();
  const from = cur, nodes = [], attrs = {}, steps = [];
  const due = () => tick && performance.now() - at > 40, pause = async () => { await tick({ spent: points - left, left, value: cur }); at = performance.now(); };
  while (left > 0 && !stop?.()) {
    // every passive within reach of the points left, and the way to it
    const dist = new Map([...have].map(u => [u, 0])), prev = new Map(), q = [...have];
    for (const j of jewels) if (have.has(j.id)) for (const x of j.free) if (!dist.has(x) && ok(x)) { dist.set(x, 1); q.push(x); }   // free passives: a point each, no way to them
    for (let i = 0; i < q.length; i++) {
      const u = q[i], d = dist.get(u); if (d >= left) continue;
      for (const w of N[u].links) { const s = String(w); if (!dist.has(s) && ok(s)) { dist.set(s, d + 1); prev.set(s, u); q.push(s); } }
    }
    const eps = 1e-9 * Math.max(1, Math.abs(cur));
    const gain = stats => f(plus({ ...sum }, stats)) - cur;
    // attribute passives: the attribute that helps most right now
    let attr = pref, best = eps;
    for (const a in plain) { const x = gain(plain[a]); if (x > best) { best = x; attr = a; } }
    // what each passive gives by itself (same stats, same answer)
    const memo = new Map(), own = new Map();
    for (const id of q) {
      if (!dist.get(id)) continue;
      const st = statsOf(id, attr), k = st === mine(id) ? sigOf(id) : st === NONE ? '' : JSON.stringify(st);
      if (!memo.has(k)) memo.set(k, k === '' || k === '{}' ? 0 : gain(st));
      if (memo.get(k) > eps) own.set(id, memo.get(k));
      if (due()) await pause();
    }
    // candidates: the way to each useful passive, then growing over useful passives next to it, best first
    let pick = null;
    const tried = new Map();   // the stats a group gives -> the fewest points tried for them (many passives are alike)
    const rate = ids => {
      const d = {}; for (const id of ids) plus(d, statsOf(id, attr));
      const key = JSON.stringify(Object.entries(d).sort((p, q) => p[0] < q[0] ? -1 : 1));
      if (tried.get(key) <= ids.length) return; tried.set(key, ids.length);
      const g = gain(d), r = g / ids.length;
      if (g > eps && (!pick || r > pick.r + eps || Math.abs(r - pick.r) <= eps && g > pick.g)) pick = { ids: [...ids], g, r };
    };
    const walk = top < own.size ? [...own].sort((p, q) => q[1] / dist.get(q[0]) - p[1] / dist.get(p[0])).slice(0, top).map(x => x[0]) : own.keys();
    for (const u of walk) {
      if (due()) await pause();
      if (stop?.()) break;
      const ids = []; for (let x = u; dist.get(x) > 0; x = prev.get(x)) ids.push(x);
      ids.reverse(); rate(ids);
      const set = new Set(ids), edge = new Map();
      const open = id => { for (const w of N[id].links) { const s = String(w); if (own.has(s) && !set.has(s) && !have.has(s)) edge.set(s, own.get(s)); } };
      ids.forEach(open);
      for (let k = 0; k < GROW && edge.size && ids.length < left; k++) {
        let top = null; for (const [id, x] of edge) if (top === null || x > edge.get(top)) top = id;
        edge.delete(top); set.add(top); ids.push(top); open(top); rate(ids);
      }
    }
    if (!pick || stop?.()) break;
    for (const id of pick.ids) {
      if (N[id].type === 'attribute' && !counted.has(id) && !b.attrs?.[id]) attrs[id] = attr;
      plus(sum, statsOf(id, attr)); have.add(id); nodes.push(id);
    }
    left -= pick.ids.length; cur = f(sum) || 0;
    steps.push({ ids: pick.ids, value: cur });
    await tick?.({ spent: points - left, left, value: cur });
  }
  return { nodes, attrs, from, to: cur, steps, stopped: !!stop?.() };
}

// ---------- support gems
const TOP = 22;   // supports that go into the combinations: the best by themselves, one per family
// supports that pay for what they give with when the skill can be used (a long cooldown, enough Combo, having moved
// first): more per use, not more per second, so they are left out unless asked for. Read from Path of Building's text.
const LIMITS = /gain a (long )?cooldown|can only be used|cannot be used (until|unless)/i;
// and Planned Fuse (base_grenade_limit): its grenades only explode set off by a Detonator Skill
export const limitsUse = name => LIMITS.test(SK.supports?.[name]?.text || '') || !!SK.skills?.[name]?.constant?.base_grenade_limit;

// The supports that raise rate(gem) (the Optimizer's objectives) of gem g of build b the most, for `sockets` sockets:
// every compatible support the data can calculate is tried alone, then every combination of the best ones, since
// their multipliers stack with each other. Game rules kept: supported skill types, one support per family in a
// skill, and (capacity: true) the support gem capacity the attributes give, minus what the other skills use.
// Returns { base, combos: [{ names, value }] (best first), singles: [{ name, value }], fit (the names of those that fit it), unknown (compatible supports
// without data to calculate), compatible, cap: {str,dex,int} sockets left per colour or null, stopped }, or { error }.
// The combinations are rated a stretch at a time, so the page stays alive: tick({ done, of }) is awaited between
// stretches and stop() ends the search.
// rate(gem with those supports): the number to raise (the Optimizer's objectives together)
export async function bestSupports({ b, g, sum, rate: by, sockets = g.sockets ?? 2, lineage = false, limited = false, capacity = true, keep = 3, tick, stop }) {
  const G = GEM[g.name];
  if (!G || G.kind === 'support') return { error: 'Add a skill to the build first' };
  if (G.cannot_be_supported) return { error: 'Cannot be supported' };
  const f = names => by({ ...g, supports: names });
  const base = f([]);
  if (base == null) return { error: skill({ ...g, supports: [] }, b, sum).reason || 'This skill does not deal direct damage' };
  const types = typeSets(g.name, metaAdds(b, g));   // each of its skills', in a meta gem with the types it gives the skill
  const fit = SUPPORTS.filter(s => fitsGem(s, types) && (lineage || !s.lineage) && (limited || !limitsUse(s.name)));
  const known = fit.filter(s => supportKnown(s.name));
  let at = performance.now();
  const rate = async lists => {
    const out = [];
    for (let i = 0; i < lists.length && !stop?.(); i++) {
      const value = f(lists[i]); if (value != null) out.push({ names: lists[i], value });
      if (tick && performance.now() - at > 40) { await tick({ done: i + 1, of: lists.length }); at = performance.now(); }
    }
    return out;
  };
  const singles = (await rate(known.map(s => [s.name]))).map(x => ({ s: GEM[x.names[0]], name: x.names[0], value: x.value })).filter(x => x.value > base * (1 + 1e-9)).sort((x, y) => y.value - x.value || (y.s.tier || 0) - (x.s.tier || 0));   // a tie: the higher tier (Rage III reaches the same Rage sooner)
  // of a family (tiers I / II / III of one support) only the best can be used anyway
  const fams = new Set(), top = [];
  for (const x of singles) { const k = x.s.family.join() || x.name; if (!fams.has(k) && top.length < TOP) { fams.add(k); top.push(x); } }
  let cap = null;
  if (capacity) {
    const at = attributes(sum, b.asc), per = SK.support_capacity_per_attribute || 5;
    cap = Object.fromEntries(Object.keys(ATTR).map(k => [k, Math.floor(at[k] / per)]));
    for (const o of b.gems || []) if (o !== g && o !== g.of && !o.meta && o.name !== g.meta) for (const n of o.supports || []) {   // a skill in a meta gem: its supports are the meta gem's
      const c = n && GEM[n] && colour(GEM[n]); if (c) cap[c]--; }
  }
  // every valid combination of up to `sockets` of them
  const list = [], names = [], used = new Set(), need = { str: 0, dex: 0, int: 0 };
  const walk = from => {
    if (names.length) {
      const more = n => names.flatMap(m => m === n ? [] : GEM[m].adds || []);   // a support may change the skill's types for the others
      if (names.every(n => fitsGem(GEM[n], types.map(T => new Set([...T, ...more(n)]))))) list.push([...names]);
    }
    if (names.length >= sockets) return;
    for (let i = from; i < top.length; i++) {
      const s = top[i].s, c = colour(s);
      if (s.family.some(x => used.has(x)) || cap && c && need[c] >= cap[c]) continue;
      s.family.forEach(x => used.add(x)); if (c) need[c]++; names.push(s.name);
      walk(i + 1);
      names.pop(); if (c) need[c]--; s.family.forEach(x => used.delete(x));
    }
  };
  walk(0);
  const combos = await rate(list);
  combos.sort((x, y) => y.value - x.value || x.names.length - y.names.length);
  return { base, combos: combos.slice(0, keep), singles: singles.map(({ name, value }) => ({ name, value })), fit: fit.map(s => s.name), unknown: fit.length - known.length, compatible: fit.length, cap, stopped: !!stop?.() };
}
