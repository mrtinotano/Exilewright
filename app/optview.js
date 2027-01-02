// The Optimizer tab: asks optimize.js for the passive tree path and the support gems that raise one number of the
// build the most, and trade.js for gear listed on the official trade site that does. Everything shown is what the
// planner's own calculation says, so it is a guide, not a promise. app.js owns the build: it only changes through ctx.
//   ctx: { build(), id(), rev(), sumOf(b), snap(b), tree, N, rootOf(b), total (tree points), setNodes(b, nodes), sockets(b) (its allocated jewel sockets),
//          change(fn(b)) (edits the build, saves, redraws), showOnTree(ids) }
import { t, esc, tn, fmt, termOf } from './i18n.js';
import { OBJECTIVES, score, toughness, leeched, PACK, whyNot, optimizeTree, bestSupports, windowGoals, foe, infused, perUse, PART_STATE, STATE_COND } from './optimize.js';
import { GEM, GEMS, colour, supportText, tabName } from './skills.js';
import { SK } from './skilldata.js';
import { QUESTS, gemReq, usedBy, skill, curseLimit, condsIn, subsOf, dealt, character, requiredLevel, spentOf, pointsOf, attributes, typeSets, metaAdds, fitsGem, reservation, recovery, ailUptime, ailDot, reqRules, condKey, rageOf, perId, manyOf, minionCount, gemName as labelOf, companionLimit, isCompanion, TAMED, tamedShare, spectreDps } from './calc.js';
import { BINDABLE, BEASTS, uniqueBeast } from './enemies.js';
import { SLOTS, baseOf, classOf, slotClasses, slotOpen, flaskOf, flaskLabel, wear, priceLines, affixLines, uniqueLines, modsOf, unmet, radiusOf, newItem, drawnMods, uniqueName, pickSkill, itemImg, JEWEL_UNIQUES, formsOf, basesFor, rollable, statsOf, isShield, offhandFits, itemNeeds, haveFor, uniquesFor, flaskRecovery, SOCKETABLES, gearStats, grantedSkills } from './items.js';
import { diff, impactHtml, impactList } from './impact.js';
import { stored, put, ask } from './settings.js';
import { SIM, profile as profileOf } from './skillfx.js';
import { CATEGORY, SEARCH_SLOTS, STATUS, CURRENCY, MONEY, wanted, withIds, findGear, findLike, findBetter, leagues, weighted, siteQuery, listingQuery } from './trade.js';

const profile = x => profileOf(x, SK.skills[x?.name]);   // with the skill's data: without it nothing its numbers say was known (Tornado held up, Walking Calamity's Glory)
const KEY = 'poe2opt';
const img = p => p ? 'poe2_data/available/img/' + p.toLowerCase().replace(/\.dds$/, '.webp') : '';
const ATTR = { str: ['Strength', '#c44'], dex: ['Dexterity', '#4a4'], int: ['Intelligence', '#48c'] };
const NOTES = {
  mix: 'Balanced: damage per second × toughness, so neither is given up for the other.',
  tough: 'Toughness: how many hits of a normal monster of your level it takes to bring the character down. Evasion, block, armour and resistances count, and the life regeneration and leech recovered while the life lasts.',
};
const SHOWN = 20;   // items of a gear search on screen
const OWN = /^(flask|charm)/;   // slots whose items change none of the objectives (a flask, a charm): searched by the modifiers picked alone
const opt = (v, text, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(text)}</option>`;
const chk = (k, on, text, tip = '') => `<label class="chk" title="${esc(tip)}"><input type="checkbox" data-c="${k}"${on ? ' checked' : ''}> ${esc(text)}</label>`;

export function initOpt(el, ctx) {
  const S = { goals: null, charges: true, states: true, gem: {}, mode: 'add', pref: '', cap: true, lineage: false, limited: false, slot: 'weapon', cls: {}, league: '', state: 'securable', max: '', currency: '', how: 'best', like: {}, reqLvl: true, reqAttr: true,
    ...stored(KEY) };
  if (!Array.isArray(S.goals)) S.goals = [OBJECTIVES[S.key] ? S.key : 'dps'];   // one objective before: the list's first
  delete S.key; delete S.sub;
  const keep = () => put(KEY, S);
  let at = null;                 // the build on screen
  let typed = {};                // numbers typed for this build (points, sockets, lvl); the rest follow the build
  let T = null, U = null;        // results for the build as it is (rev): tree { rev, r, after, fresh }, supports { rev, r, key, sockets }
  let run = null, busy = null;   // searches in progress: tree { stop, spent, of }, trade site { text }
  let msg = {};                  // what the last action did, per card
  let likeOpen = false;          // the Chosen modifiers' list open (with its search)
  const G = {};                  // gear found, per build + slot + class + objective
  let net = null;                // the trade site: { leagues, offline }
  const wantMemo = { key: '', list: [] };

  // ---------- the build and the objective
  const skills = b => b.gems.filter(g => GEM[g.name] && GEM[g.name].kind !== 'support');
  // the skill picked for this build; none picked yet: the one that does the most damage (the first skill is often an aura
  // or a buff, and nothing raises the damage of a skill that does none)
  let main = null;
  const pickOf = b => {
    const list = skills(b);
    if (S.gem[ctx.id()] != null) return list[S.gem[ctx.id()]] || list[0] || null;
    if (main?.rev !== ctx.rev() || main.id !== ctx.id()) {
      const sum = ctx.sumOf(b), dps = list.map(g => rate('dps', b, g, sum) || 0);
      main = { rev: ctx.rev(), id: ctx.id(), g: list[dps.indexOf(Math.max(0, ...dps))] || list[0] || null };
    }
    return main.g;
  };
  // g as a skill objective rates it: sub '' the gem's own number (its damage: for a gem without damage of its own, that of
  // all the skills it sets off), else that of one of the skills it sets off (calc.js subsOf: Ancestral Cry's Volcanic Steps)
  const withSub = (g, sub) => g && sub ? { ...g, sub, of: g } : g;
  // the charges a skill consumes for a bonus (calc.js out.when "per <kind> Charge consumed": Ancestral Cry's longer
  // duration per Endurance Charge): S.charges counts it as consuming as many as the character can hold, which the
  // passives that raise the maximum then raise. The passives do not give the charges: the player gains them in play
  const CH = { Endurance: 'endurance', Frenzy: 'frenzy', Power: 'power' };
  const kindMemo = new Map();
  const kindsOf = (b, sum, g) => { if (!g) return []; const k = g.name + '|' + g.level;
    if (!kindMemo.has(k)) kindMemo.set(k, [...new Set((skill(g.of || g, b, sum).when || []).flatMap(w => w.cond.map(c => /^(\w+)ChargesConsumed$/.exec(c.var || '')?.[1]).filter(x => CH[x])))]);
    return kindMemo.get(k); };
  const most = (z, sum, box = {}) => (box.ch ||= character(z, sum)).charges;
  // the states the skill keeps up itself while it hits (S.states): enemies with the ailments its hits can inflict, and
  // having just used it (hit, attacked or cast, a Critical Hit when it can deal one). Counted as met, as the Conditions of
  // the Skills tab once ticked (the build creator ticks them); one the player set there (even unticked) stays theirs
  // an elemental ailment when its hits deal that element's damage; the build creator's finished build keeps only those
  // its hits keep on the enemy at least half the time (ailKeep, set by surprise(); null: all)
  let ailKeep = null;
  const AIL_STATE = { shock: ['lightning', 'Shocked', 'ShockedEnemyRecently'], ignite: ['fire', 'Ignited', 'Burning', 'IgnitedEnemyRecently'], chill: ['cold', 'Chilled', 'ChilledEnemyRecently'] };
  // kept by what they come from: the gem and its supports, the weapons, and the passives' and gear's ailment chances and
  // damage gained or converted (ponytail: another stat that changes them, a tree keystone that stops Critical Hits, is missed)
  const stateMemo = new Map(), ailStat = perId(k => /poison|bleed|convert|_as_|cannot_crit|never_/.test(k));
  const statesOf = (z, sum, g, all = false) => { if (!S.states && !all || !g) return [];
    const key = JSON.stringify([g.of || g, z.items?.weapon, z.items?.offhand, Object.entries(sum).filter(([k, x]) => x && ailStat(k))]);
    if (stateMemo.size > 5000) stateMemo.clear();
    if (!stateMemo.has(key)) stateMemo.set(key, heldBy(z, sum, g));
    return stateMemo.get(key); };
  const heldBy = (z, sum, g) => { const s = skill(g.of || g, z, sum), K = []; if (s.avg == null) return K;
    const H = s.hits || {}, A = s.ail || {}, T = GEM[(g.of || g).name]?.tags || [];
    for (const [a, [el, ...ks]] of Object.entries(AIL_STATE)) if (H[el]?.[1] > 0 && !A.never?.[a] && (!ailKeep || ailKeep.has(a))) K.push(...ks.map(k => /Recently$/.test(k) ? k : 'enemy:' + k));
    if (A.bleed > 0) K.push('enemy:Bleeding');
    if (A.poison > 0 && !A.never?.poison) K.push('enemy:Poisoned');
    if (K.length) K.push('enemy:Ailing');
    K.push('HitRecently', ...s.attack ? ['AttackedRecently'] : [], ...s.spell ? ['CastRecently'] : [], ...s.crit > 0 ? ['CritRecently', 'CritPast8'] : [],
      ...T.includes('melee') ? ['HitMeleeRecently'] : [], ...T.includes('projectile') ? ['HitProjectileRecently'] : []);
    return K; };
  // ...and those a skill causes besides: the buildups that end in Freeze, Electrocution and Pin (all Immobilisation), its
  // curse, its mark, its exposure. What the build creator adds a skill for (partners): a state the build counts on
  const causedBy = (z, sum, h) => { const s = skill(h, z, sum), A = s.ail || {}, N = A.never || {}, K = heldBy(z, sum, h);
    if (s.avg != null) {
      if (s.hits?.cold?.[1] > 0 && !N.freeze) K.push('enemy:Frozen', 'enemy:Immobilised');
      if (A.electrocute > 0 && !N.electrocute) K.push('enemy:Electrocuted', 'enemy:Immobilised');
      if (A.pin > 0) K.push('enemy:Pinned', 'enemy:Immobilised');
      if ((A.breakFlat > 0 || A.breakPct > 0 && s.hits?.physical?.[1] > 0) && !N.armour) K.push('enemy:ArmourFullyBroken');   // Armour Break (the scene's brk)
    }
    if (s.curse) K.push('enemy:Cursed');
    if (s.mark) K.push('enemy:Marked');
    if (A.expo?.skill || A.expo?.hit) K.push('enemy:Exposed');
    return K; };
  // the game's word for an enemy state (keywords.json), for the notes
  const STATE_TERM = { Shocked: 'Shock', Ignited: 'Ignite', Burning: 'Ignite', Chilled: 'Chill', Bleeding: 'Bleeding', Poisoned: 'Poison', Frozen: 'Freeze', Electrocuted: 'Electrocute',
    Pinned: 'Pinned', Immobilised: 'Immobilised', ArmourFullyBroken: 'ArmourBreak', Cursed: 'Curse', Marked: 'Mark', Exposed: 'Exposure' };
  // the tree's passives whose stats name each state (STATE_RE, a first sieve: what one adds is worked out)
  const STATE_RE = { Frozen: /frozen|freez/, Electrocuted: /electrocut/, Pinned: /pinned/, Immobilised: /immobilis/, Shocked: /shock/, Ignited: /ignit/, Burning: /burning/, Chilled: /chill/,
    Bleeding: /bleed/, Poisoned: /poison/, Ailing: /ailment/, Cursed: /curse/, Marked: /mark/, Exposed: /expos/ };
  let TB = null;
  const treeBy = k => (TB ||= Object.fromEntries(Object.entries(STATE_RE).map(([s, re]) => [s, Object.values(ctx.tree.nodes).filter(n => !n.ascendancy && n.stats && Object.keys(n.stats).some(x => re.test(x)))])))[k];
  const stateTerms = K => [...new Set(K.map(k => STATE_TERM[k.slice(6)]).filter(Boolean))].map(termOf);
  const charged = (z, sum, g, box) => { const K = S.charges ? kindsOf(z, sum, g) : [], St = statesOf(z, sum, g); if (!K.length && !St.length) return z;
    const m = K.length ? most(z, sum, box) : {};
    return { ...z, conds: { ...Object.fromEntries(St.map(k => [k, true])), ...z.conds, ...Object.fromEntries(K.map(k => ['#' + k + 'ChargesConsumed', m[CH[k]]])) } }; };
  const rate = (key, b, g, sum = ctx.sumOf(b)) => { const z = charged(b, sum, g); return whyNot(key, z, sum, g) ? null : score(key, z, sum, g); };
  // "Endurance Charges": the game's words, as its "+1 to Maximum Endurance Charges"
  const chargeName = k => t(k + ' Charges');
  // what the numbers count on that the passives do not give: the charges consumed, with how many
  const chargesNote = (b, g, sum = ctx.sumOf(b)) => { const K = S.charges ? kindsOf(b, sum, g) : []; if (!K.length) return ''; const m = most(b, sum);
    return `<p class="note">${t('{0} is counted as consuming {1}: the most the character can hold. The passives do not give them: you have to gain them while you play.', esc(tn(GEM[g.name])), K.map(k => `${m[CH[k]]} ${esc(chargeName(k))}`).join(', '))}</p>`; };
  const num = (v, key) => { const o = OBJECTIVES[key]; return v == null ? '—' : fmt(o.inv ? 1 / v : v, o.dec ?? (o.skill && Math.abs(v) < 100 ? 1 : 0)) + (o.unit || ''); };
  // the objective as text ("balanced" is a product: its two numbers say more)
  const show = (key, b, g, sum = ctx.sumOf(b)) => key === 'mix' ? `${num(rate('dps', b, g, sum), 'dps')} × ${num(rate('tough', b, g, sum), 'tough')}` : num(rate(key, b, g, sum), key);
  // the change from a to z, coloured by whether the objective got better (inv: the number shown is 1 / the score: a cooldown)
  const pct = (a, z, inv) => { if (!(a > 0) || z == null) return ''; const c = inv ? a / z - 1 : z / a - 1;
    return `<i class="${z > a * (1 + 1e-9) ? 'up' : z < a * (1 - 1e-9) ? 'down' : ''}">${c >= 0 ? '+' : ''}${fmt(c * 100, 1)}%</i>`; };

  // ---------- the objectives (S.goals: ids "key" or "key|sub", several at once)
  // what can be picked: for the skill picked, each of its skills (its own, those it sets off) with the numbers the
  // calculation has for it (damage, uses per second, duration, radius, cooldown) and every other number of its window
  // in the Skills tab (Flammability, Critical Hit chance, projectiles...); then the character's
  const SKILL_KEYS = Object.keys(OBJECTIVES).filter(k => OBJECTIVES[k].skill);
  const SAME = { SkillDPS: 'dps', DurationPrimary: 'dur', AreaPrimary: 'area', Cooldown: 'cd', AttackTime: 'speed', CastTime: 'speed', UseTime: 'speed' };   // window rows one of those already is
  let goalMemo = { k: null };
  function goalList(b, sum = ctx.sumOf(b)) {
    const g = pickOf(b), k = [ctx.rev(), ctx.id(), skills(b).indexOf(g)].join('|');
    if (goalMemo.k === k) return goalMemo.list;
    const groups = [];
    if (g) { const G = GEM[g.name], s = skill(g, b, sum);
      for (const p of [{ key: '', tab: SK.skills[g.name]?.tab }, ...subsOf(g, s)]) {
        const name = p.key ? tabName(p.tab, G) : tn(G);   // the gem's own: by its name (its tab says "Warcry")
        const own = SKILL_KEYS.filter(key => rate(key, b, withSub(g, p.key), sum) != null), z = charged(b, sum, withSub(g, p.key));
        const items = [...own.map(key => ({ key, label: t(OBJECTIVES[key].short || OBJECTIVES[key].label) })),
          ...windowGoals(withSub(g, p.key), z, sum).filter(x => !own.includes(SAME[x.key.slice(2)]))].map(({ key, label }) => ({ id: p.key ? key + '|' + p.key : key, key, sub: p.key, label, text: `${name} · ${label}`,
            tip: key === 'dps' && !p.key && !dealt(s) ? t('Damage of the skills it sets off') : '' }));
        if (items.length) groups.push({ name, items });
      } }
    groups.push({ name: t('Character'), items: Object.keys(OBJECTIVES).filter(k => !OBJECTIVES[k].skill).map(key => ({ id: key, key, sub: '', label: t(OBJECTIVES[key].label), text: t(OBJECTIVES[key].label) })) });
    goalMemo = { k, list: groups };
    return groups;
  }
  // the objectives picked that this build and skill have, in the order picked
  // none of them (another skill picked, or all unticked): the list's first, the skill's damage when it has it
  const goalsNow = (b, sum) => { const L = goalList(b, sum), all = new Map(L.flatMap(x => x.items).map(x => [x.id, x])), gs = S.goals.map(id => all.get(id)).filter(Boolean);
    return gs.length ? gs : L[0].items.slice(0, 1); };
  const val = (x, z, sum, g, box = {}) => score(x.key, charged(z, sum, g, box), sum, withSub(g, x.sub), box);
  // the objectives as one number for the searches: one by itself; several each as its change against `base` (their
  // values on the build the search starts from), all weighted the same: the geometric mean of those changes. So +10% of
  // one is worth as much as +10% of another, whatever their units, and giving one up for another only pays when it
  // gains more than it loses, in proportion
  const together = (gs, base) => (z, sum, g) => {
    if (gs.length === 1) return val(gs[0], z, sum, g);
    let p = 1; const box = {};
    for (let i = 0; i < gs.length; i++) { const v = val(gs[i], z, sum, g, box); if (!(v > 0)) return 0; p *= v / base[i]; }
    return p ** (1 / gs.length);
  };
  // several objectives need a number above 0 on the build they start from to be weighed against each other
  const zeroOf = (gs, z, sum, g) => gs.length > 1 && gs.find(x => !(val(x, z, sum, g) > 0));
  const zeroText = x => t('{0} is 0 now: it cannot be weighed against the other objectives. Optimise it by itself.', x.text);
  // each objective before → after (z: the build changed), and all of them together
  function goalsHtml(gs, b, z, g, gz = g) {
    const sb = ctx.sumOf(b), sz = ctx.sumOf(z), rows = gs.map(x => { const o = OBJECTIVES[x.key], a = rate(x.key, b, withSub(g, x.sub), sb), y = rate(x.key, z, withSub(gz, x.sub), sz);
      return `<div class="optval">${esc(x.text)}: ${show(x.key, b, withSub(g, x.sub), sb)} → <b>${show(x.key, z, withSub(gz, x.sub), sz)}</b> ${pct(a, y, o.inv)}</div>`; });
    if (gs.length > 1) { const base = gs.map(x => val(x, b, sb, g)), F = together(gs, base); rows.push(`<div class="optval"><b>${t('All together')}</b> ${pct(1, F(z, sz, gz))}</div>`); }
    return rows.join('');
  }
  const gemName = name => esc(tn(GEM[name]) || name);

  // ---------- the special jewels the tree search may use: every unique jewel by its name, and Time-Lost jewels (rare ones
  // with a radius). S.jx: those it may not (true). Left out, the build is searched as if they were not in their sockets
  // and they are not suggested for the empty ones
  const JX = [...JEWEL_UNIQUES, 'timelost'];
  const jxOf = it => it?.unique || (radiusOf(it) ? 'timelost' : null);
  const jxName = k => k === 'timelost' ? t('Time-Lost jewels') : uniqueName(k);
  const allowed = k => !k || !S.jx?.[k];
  const withJewels = b => Object.values(S.jx || {}).some(Boolean) ? { ...b, items: Object.fromEntries(Object.entries(b.items || {}).filter(([s, it]) => !s.startsWith('jewel:') || allowed(jxOf(it)))) } : b;
  const jxBox = () => `<details class="optjx"${S.jxOpen ? ' open' : ''}><summary>${t('Special jewels the search may use')} (${JX.filter(allowed).length}/${JX.length})</summary>
    <p class="note">${t('Unticked: the search leaves those jewels out (as if their sockets were empty) and does not suggest them for the empty sockets.')}</p>
    <div class="optrow"><button data-do="jxAll">${t('Tick all')}</button><button data-do="jxNone">${t('Untick all')}</button></div>
    <div class="optjxl">${JX.map(k => `<label class="chk"><input type="checkbox" data-jx="${esc(k)}"${allowed(k) ? ' checked' : ''}> ${esc(jxName(k))}</label>`).join('')}</div></details>`;
  // the unique jewels allowed and not in the build, each in the empty socket of build z where it raises the objectives
  // (F(build, sum, g)) the most, as first equipped (best rolls; Prism of Belief for skill g). One whose effect needs a
  // choice of yours (Megalomaniac, From Nothing...) adds nothing until picked, so it is not among them. Best first
  function jewelsToBuy(z, F, g) {
    const has = new Set(Object.values(z.items || {}).map(it => it?.unique)), empty = ctx.sockets(z).filter(id => !z.items?.['jewel:' + id]);
    const rate = y => F(y, ctx.sumOf(y), g), now = rate(z), out = [];
    if (!empty.length || !(now > 0)) return out;
    for (const name of JEWEL_UNIQUES) {
      if (has.has(name) || !allowed(name)) continue;
      const it = pickSkill(newItem(name), GEM[g?.name]?.specific || 0);
      let best = null;
      for (const id of radiusOf(it) ? empty : empty.slice(0, 1)) {   // without a radius any socket is the same
        const v = rate({ ...z, items: { ...z.items, ['jewel:' + id]: it } });
        if (v > now * (1 + 1e-9) && (!best || v > best.v)) best = { name, it, id, v };
      }
      if (best) out.push(best);
    }
    return out.sort((x, y) => y.v - x.v).slice(0, 6);
  }

  // ---------- passive tree
  const freshOf = b => ({ ...b, nodes: [], set1: [], set2: [], attrs: {} });
  const pointsFor = b => { const T = ctx.total + pointsOf(b); return Math.max(1, Math.min(T, typed.points ?? (S.mode === 'new' ? T : T - spentOf(b)))); };
  // the build with a path of the search taken (a passive that was a weapon set point becomes a normal one, as in the tree)
  function withPath(b, r, fresh) {
    const z = structuredClone(fresh ? freshOf(b) : b);
    for (const k of [1, 2]) z['set' + k] = (z['set' + k] || []).filter(n => !r.nodes.includes(n));
    ctx.setNodes(z, [...(z.nodes.length ? z.nodes : [ctx.rootOf(b)]), ...r.nodes]);
    z.attrs = { ...z.attrs, ...r.attrs };
    z.level = Math.min(100, z.nodes.length);   // the planner's level follows the points spent
    return z;
  }
  const runText = () => t('{0} of {1} points placed…', run.spent, run.of);
  // the app is blocked while a search runs: a dark veil with its progress, dots that keep moving and its Cancel
  function veilOf(me, note = '') {
    const v = document.createElement('div');
    v.className = 'ask'; v.innerHTML = `<div><p><span></span><span class="dots"><i>.</i><i>.</i><i>.</i></span></p>${note && `<p class="note">${note}</p>`}<button>${t('Cancel')}</button></div>`;
    v.querySelector('button').onclick = () => { me.stop = true; };
    document.body.append(v);
    return { say: s => { v.querySelector('span').textContent = s.replace(/[….]+$/, ''); }, remove: () => v.remove() };
  }
  async function runTree() {
    const b = ctx.build(), g = pickOf(b), fresh = S.mode === 'new', rev = ctx.rev(), gs = goalsNow(b, ctx.sumOf(b)), b0 = withJewels(fresh ? freshOf(b) : b), pts = pointsFor(b);
    const bL = { ...b0, level: Math.min(100, 1 + spentOf(b0) + pts) }, s0 = ctx.sumOf(b0), zero = zeroOf(gs, bL, s0, g);
    if (!gs.length) return;
    if (zero) { msg.tree = zeroText(zero); return render(); }   // a new tree: what the class start has
    const F = together(gs, gs.map(x => val(x, bL, s0, g)));
    const me = run = { stop: false, spent: 0, of: pts };
    T = null; render();
    const veil = veilOf(me, t('This can take several minutes.')); veil.say(runText());
    await new Promise(r => setTimeout(r, 30));   // the progress line gets on screen first
    const r = await optimizeTree({ tree: ctx.tree, b: b0, cls: ctx.clsOf(b0.asc), base: s0, root: ctx.rootOf(b), extra: ctx.splitRoots(b0), jewels: ctx.jewels(b0), f: s => F(bL, s, g), points: pts,
      pref: S.pref || g && colour(GEM[g.name]) || 'str', stop: () => me.stop || ctx.rev() !== rev,
      tick: p => { me.spent = p.spent; veil.say(runText()); const o = el.querySelector('#optRun'); if (o) o.textContent = runText(); return breath(); } }).catch(e => { veil.remove(); throw e; });
    let buy = [];
    if (ctx.rev() === rev && !me.stop) { veil.say(t('Trying jewels for the empty sockets')); await new Promise(r => setTimeout(r, 30)); buy = jewelsToBuy(withPath(b, r, fresh), F, g); }
    veil.remove();
    if (run === me) run = null;
    if (ctx.rev() === rev) T = { rev, r, fresh, gs, F, after: withPath(b, r, fresh), buy, tree: treeOf(b), gi: skills(b).indexOf(g) };
    render();
  }
  // the skills of the build whose damage per second is not worked out (so they are not among the changes), by why
  function uncounted(b) {
    const sum = ctx.sumOf(b), by = new Map();
    for (const x of skills(b)) { const s = skill(x, b, sum); if (s.dps != null) continue; const w = s.reason || 'This skill does not deal direct damage'; by.set(w, [...by.get(w) || [], tn(GEM[x.name]) || x.name]); }
    return by.size ? `<p class="note">${t('Skills without a damage per second the planner can work out, so not among the changes:')}<br>${[...by].map(([w, L]) => `${esc(L.join(', '))}: ${esc(t(w))}`).join('<br>')}</p>` : '';
  }
  function treeCard(b, g, why) {
    const auto = g && colour(GEM[g.name]) || 'str', none = S.mode !== 'new' && typed.points == null && spentOf(b) >= ctx.total + pointsOf(b);
    let res = '';
    if (run) res = `<div class="optrun"><span id="optRun">${runText()}</span> <button data-do="stop">${t('Cancel')}</button></div>`;
    else if (T && !T.r.nodes.length) res = `<p class="note">${t('No passive within reach raises this objective.')}</p>`;
    else if (T) {
      const z = T.after, notables = T.r.nodes.filter(id => ctx.N[id].type === 'notable').map(id => tn(ctx.N[id]));
      res = `<div class="optres">${goalsHtml(T.gs, b, z, g)}
        <div class="note">${t('{0} points placed, level {1}.', T.r.nodes.length, z.level)}${T.r.stopped ? ' ' + t('The search was stopped before the end.') : ''}${T.fresh ? ' ' + t('Applying it replaces the current tree and its weapon set points.') : ''}</div>
        ${notables.length ? `<div class="optlist"><span class="note">${t('Notables')}:</span> ${notables.map(esc).join(' · ')}</div>` : ''}
        ${chargesNote(z, g)}
        ${impactHtml(t('What the path changes'), diff(ctx.snap(b), ctx.snap(z), Infinity))}${uncounted(b)}
        <div class="optrow"><button class="optgo" data-do="applyTree">${t('Apply to the build')}</button>${T.fresh ? '' : `<button data-do="showTree">${t('Show on the tree')}</button>`}</div>
        ${T.buy?.length ? `<div class="optbuy"><div class="note">${t('Jewels for the empty sockets: unique jewels that would raise it further with the path taken, each in its best socket, as first equipped (best rolls). Those whose effect is a choice of yours (Megalomaniac, From Nothing...) are not tried.')}</div>
          ${T.buy.map((x, i) => `<div class="optrow"><span class="optgem"><img src="${itemImg(x.it)}" alt=""><b>${esc(uniqueName(x.name))}</b></span> ${T.gs.length > 1 ? '' : show(T.gs[0].key, { ...z, items: { ...z.items, ['jewel:' + x.id]: x.it } }, withSub(g, T.gs[0].sub))} ${pct(T.F(z, ctx.sumOf(z), g), x.v, T.gs.length < 2 && OBJECTIVES[T.gs[0].key].inv)}
            <button data-do="buyJewel" data-i="${i}">${t('Put it in the socket')}</button><button data-do="showSock" data-i="${i}">${t('Show on the tree')}</button></div>`).join('')}</div>` : ''}</div>`;
    } else if (msg.tree) res = `<p class="optmsg">${esc(msg.tree)}</p>${msg.lvl ? `<p class="disc">${esc(msg.lvl)}</p>` : ''}`;
    return `<section><h3>${t('Passive tree')}</h3>
      <p class="note">${t('Spends the points on the passives that raise the objective the most, one step at a time: good paths, not a proven best one. Keystones and effects the planner does not calculate are never a reason to walk somewhere.')}</p>
      ${jxBox()}
      <div class="optrow"><label>${t('Points to spend')} <input type="number" min="1" max="${ctx.total}" value="${pointsFor(b)}" data-n="points"></label>
        <label>${t('Starting from')} <select data-s="mode">${opt('add', t('The current tree'), S.mode !== 'new')}${opt('new', t('The class start (a new tree)'), S.mode === 'new')}</select></label>
        <label title="${esc(t('Attribute passives on the way become the attribute that helps the objective; when none does, this one.'))}">${t('Attribute passives')}
          <select data-s="pref">${opt('', t('Auto ({0})', t(ATTR[auto][0])), !ATTR[S.pref])}${Object.entries(ATTR).map(([k, [name]]) => opt(k, t(name), k === S.pref)).join('')}</select></label>
        <button class="optgo" data-do="tree"${why || run || none ? ' disabled' : ''}>${t('Find the best path')}</button></div>
      ${none ? `<p class="note">${t('All {0} points are spent: start from the class start to plan the whole tree again.', ctx.total)}</p>` : ''}${res}</section>`;
  }

  // ---------- support gems
  // supports change a skill: the skill objectives picked rate them (balanced: by its damage, the toughness does not
  // change); none picked, its damage per second
  const supGoals = gs => { const l = [], seen = new Set();
    for (const x of gs) { if (!OBJECTIVES[x.key].skill) continue; const y = x.key === 'mix' ? { ...x, key: 'dps', id: x.id.replace(/^mix/, 'dps'), text: x.text.replace(t(OBJECTIVES.mix.label), t(OBJECTIVES.dps.short)) } : x; if (!seen.has(y.id)) { seen.add(y.id); l.push(y); } }
    return l.length ? l : [{ id: 'dps', key: 'dps', sub: '', text: t(OBJECTIVES.dps.label) }]; };
  const socketsFor = g => Math.max(1, Math.min(SK.max_support_sockets || 5, typed.sockets ?? g?.sockets ?? 2));
  // between two stretches of the search: a message, since a timer waits a whole second in a window that is covered (the game over it)
  const breath = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  async function runSup() {
    const b = ctx.build(), g = pickOf(b), sum = ctx.sumOf(b), gs = supGoals(goalsNow(b, sum)), sockets = socketsFor(g), rev = ctx.rev(), me = { stop: false };
    if (!g) return;
    // several: each against the skill with no supports
    const none = { ...g, supports: [] }, zero = zeroOf(gs, b, sum, none), F = together(gs, gs.map(x => val(x, b, sum, none)));
    if (zero) { msg.sup = zeroText(zero); return render(); }
    U = null; render();
    const veil = veilOf(me); veil.say(t('Calculating…'));
    await new Promise(r => setTimeout(r, 30));   // the veil gets on screen first
    const r = await bestSupports({ b, g, sum, rate: gx => F(b, sum, gx), sockets, lineage: S.lineage, limited: S.limited, capacity: S.cap, stop: () => me.stop,
      tick: p => { veil.say(t('{0} of {1} combinations tried…', fmt(p.done), fmt(p.of))); return breath(); } }).finally(veil.remove);
    if (!me.stop) U = { rev, gs, F, sockets, r, gi: skills(b).indexOf(g), name: g.name };
    render();
  }
  const chip = name => `<span class="optgem" title="${esc(supportText(GEM[name]) || '')}"><img src="${img(GEM[name].icon)}" alt=""><b style="color:${ATTR[colour(GEM[name])]?.[1] || '#ccc'}">${gemName(name)}</b></span>`;
  function supCard(b, g, sum) {
    const n = socketsFor(g), raw = pickOf(b);
    let res = '';
    if (U?.r.error) res = `<p class="note">${esc(t(U.r.error))}</p>`;
    else if (U) {
      const r = U.r, one = U.gs.length < 2, inv = one && OBJECTIVES[U.gs[0].key].inv, cur = U.F(b, sum, raw), has = (g.supports || []).some(Boolean);
      // the combination the skill has now (in a meta gem: its sockets', as useSup puts them): marked as applied, no button
      const heldNow = new Set((((g.meta && b.gems.find(x => x.name === g.meta)) || g).supports || []).filter(Boolean)), onNow = c => c.names.length === heldNow.size && c.names.every(n => heldNow.has(n));
      // one objective: its number with them; several: each one's, and the change of them together
      const nums = c => one ? `<b>${num(c.value, U.gs[0].key)}</b>` : U.gs.map(x => `${esc(x.text)}: <b>${show(x.key, b, withSub({ ...raw, supports: c.names }, x.sub), sum)}</b>`).join(' · ');
      res = `<div class="optres">${msg.sup ? `<p class="optmsg">${esc(msg.sup)}</p>` : ''}${r.combos.length ? '' : `<p class="note">${t('No support the planner can calculate raises this.')}</p>`}
        ${r.combos.map((c, i) => `<div class="optcombo"><div class="optgems">${c.names.map(chip).join('')}</div>
          <div class="optval">${nums(c)} ${pct(r.base, c.value, inv)} <small class="note">${t('against no supports')}</small>${has ? ` ${pct(cur, c.value, inv)} <small class="note">${t('against the ones it has')}</small>` : ''}
            ${onNow(c) ? `<span class="optdone">✓ ${t('Applied')}</span>` : `<button${i ? '' : ' class="optgo"'} data-do="useSup" data-i="${i}">${t('Apply')}</button>`}</div></div>`).join('')}
        ${r.singles.length ? `<div class="optlist"><span class="note">${t('Each one by itself')}:</span> ${r.singles.slice(0, 12).map(x => `<span title="${esc(supportText(GEM[x.name]) || '')}">${gemName(x.name)} ${pct(r.base, x.value, inv)}</span>`).join(' · ')}</div>` : ''}
        <p class="note">${t('{0} supports fit this skill; {1} of them have no data the planner can calculate yet and were left out.', r.compatible, r.unknown)}
          ${r.cap ? t('Support capacity left for this skill: {0} red, {1} green, {2} blue.', r.cap.str, r.cap.dex, r.cap.int) : ''}</p></div>`;
    } else if (msg.sup) res = `<p class="optmsg">${esc(msg.sup)}</p>`;
    return `<section><h3>${t('Support gems')}</h3>
      <p class="note">${t('Tries every support the skill can take, alone and then the best ones together (their multipliers stack), keeping the game\'s rules: skill types, one support of each family, and the support capacity your attributes give.')}
        ${goalsNow(b, sum).some(x => OBJECTIVES[x.key].skill && x.key !== 'mix') ? '' : t('Supports only change the skill, so here they are rated by its damage per second.')}</p>
      <div class="optrow"><label>${t('Sockets')} <select data-n="sockets">${Array.from({ length: SK.max_support_sockets || 5 }, (_, i) => opt(i + 1, i + 1, i + 1 === n)).join('')}</select></label>
        ${chk('cap', S.cap, t('Within the support capacity'), t('Each support needs capacity of its colour: 5 of the attribute give 1, and the supports of your other skills use it too.'))}
        ${chk('lineage', S.lineage, t('Lineage supports'), t('Rare supports that drop from specific bosses.'))}
        ${chk('limited', S.limited, t('Supports that limit its use'), t('Supports that add a long cooldown or a condition to use the skill: more per use, not more per second.'))}
        <button class="optgo" data-do="sup"${g ? '' : ' disabled'}>${t('Find the best supports')}</button></div>${res}</section>`;
  }

  // ---------- gear on the trade site
  // the slots a search can be for: the gear's that the build has (the third ring: the Ritualist's) and its allocated jewel sockets
  const gearSlots = b => { const sum = ctx.sumOf(b); return [...SEARCH_SLOTS.filter(s => slotOpen(s, sum)), ...ctx.sockets(b).map(id => 'jewel:' + id)]; };
  const slotName = (b, s) => s.startsWith('jewel:') ? `${t('Jewel')} · ${t('socket {0}', ctx.sockets(b).map(String).indexOf(s.slice(6)) + 1)}` : t(SLOTS[s]);
  const likeNow = sel => S.how === 'like' || OWN.test(sel.slot);
  function gearSel(b) {
    const slot = gearSlots(b).includes(S.slot) ? S.slot : 'weapon', classes = slotClasses(slot, ctx.sumOf(b).keystone_giants_blood).filter(c => CATEGORY[c]), mine = classOf(b.items?.[slot]);
    return { slot, classes, cls: classes.includes(S.cls[slot]) ? S.cls[slot] : classes.includes(mine) ? mine : classes[0] };
  }
  const valueOf = (b, g, key) => items => { const z = { ...b, items }; return g || !OBJECTIVES[key].skill ? score(key, z, ctx.sumOf(z), g) : null; };
  const levelFor = b => Math.max(0, Math.min(100, typed.lvl ?? (b.level > 1 ? b.level : 0)));
  // the character without the item worn in `slot` (its attributes, the tree's increased / reduced requirements); null:
  // no character yet, or gloves whose requirements the tree ignores
  const without = (b, slot) => { const { [slot]: _, ...rest } = b.items || {}, s = b.level > 1 ? ctx.snap({ ...b, items: rest }) : null; return s?.glovesFree && slot === 'gloves' ? null : s; };
  // what the character could wear in `slot` (use: { lvl, attr }, the checks ticked): its level, and its snapshot without
  // the item for the attributes (trade.js fits)
  const reqFor = (b, slot, use) => { const lvl = levelFor(b), s = use.attr && without(b, slot); return { ...use.lvl && lvl && { lvl }, ...s && { s } }; };
  const useNow = () => ({ lvl: S.reqLvl, attr: S.reqAttr });
  const leagueList = () => net?.leagues?.length ? net.leagues : ['Standard', 'Hardcore'];
  const leagueNow = () => leagueList().includes(S.league) ? S.league : leagueList()[0];
  const priceNow = () => ({ max: +S.max || 0, currency: CURRENCY.includes(S.currency) ? S.currency : '' });
  const moneyName = c => c === '' ? t('Exalted Orb Equivalent') : c === 'exalted_divine' ? t('Exalted or Divine Orbs') : tn(MONEY.currency[c]) || c;
  // a price as the game shows it: the amount and the currency's art (its name when the art is missing)
  const priceHtml = p => { const m = MONEY.currency[p.currency];
    return `<b>${esc(fmt(p.amount, p.amount % 1 ? 2 : 0))}</b> ${m ? `<img src="${img(m.img)}" alt="" title="${esc(tn(m))}"> ${esc(tn(m))}` : esc(p.currency)}`; };
  // what the gear search raises (Stat to improve; none picked: the first objective), and the skill it rates (that objective's)
  const gk = () => { if (OBJECTIVES[S.gear]) return S.gear; const b = ctx.build(); return goalsNow(b, ctx.sumOf(b))[0]?.key || 'dps'; };
  const gearGem = b => withSub(pickOf(b), goalsNow(b, ctx.sumOf(b)).find(x => x.key === gk())?.sub);
  const gearKey = (b, sel) => [ctx.id(), sel.slot, sel.cls, gk(), skills(b).indexOf(pickOf(b)), gearGem(b)?.sub || ''].join('|');
  function wantsFor(b, g, sel) {   // what a top roll of each modifier the slot can have adds, best first (kept while nothing changes)
    const key = ctx.rev() + '|' + gearKey(b, sel);
    if (wantMemo.key !== key) { wantMemo.key = key; wantMemo.list = wanted({ cls: sel.cls, slot: sel.slot, items: b.items || {}, value: valueOf(b, g, gk()) }); }
    return wantMemo.list;
  }
  function netStart(again) {
    if (net && !again) return;
    const me = net = { leagues: null, offline: false };
    leagues().then(l => { me.leagues = l; }, e => { me.leagues = []; me.offline = e.kind === 'offline'; })
      .then(() => { if (net !== me || el.hidden) return; render(); });
  }
  async function runGear() {
    const b = ctx.build(), g = gearGem(b), sel = gearSel(b), id = gearKey(b, sel), league = leagueNow(), price = priceNow(), req = reqFor(b, sel.slot, useNow()), state = STATUS[S.state] ? S.state : 'securable';
    const me = busy = { text: t('Searching the trade site ({0} of {1})…', 1, '…') };
    render();
    try {
      const wants = await withIds(wantsFor(b, g, sel));
      const res = await findGear({ league, cls: sel.cls, slot: sel.slot, items: b.items || {}, value: valueOf(b, g, gk()), wants, price, req, state,
        tick: (text, ...a) => { me.text = t(text, ...a); const o = el.querySelector('#optBusy'); if (o) o.textContent = me.text; } });
      G[id] = { res, wants, league, price, req, state, cls: sel.cls };
      if (res.errors.some(e => e.kind === 'offline')) netStart(true);   // the server may be up the next time
    } finally { if (busy === me) busy = null; render(); }
  }
  // the search for items with the modifiers picked (or the worn item's: one like it or better), cheapest first
  const likeOf = slot => S.like[slot] ||= [];
  const wornLines = it => priceLines(it).filter(l => l.varies && l.text).map(({ hash, en, text, value }) => ({ hash, en, text, value: Math.round(value * 100) / 100 }));
  async function runLike() {
    const b = ctx.build(), g = gearGem(b), sel = gearSel(b), id = gearKey(b, sel) + '|like', league = leagueNow(), price = priceNow(), req = reqFor(b, sel.slot, useNow()), state = STATUS[S.state] ? S.state : 'securable';
    const worn = b.items?.[sel.slot], same = worn?.unique && classOf(worn) === sel.cls && likeOf(sel.slot).every(l => [...wornLines(worn), ...uniqueLines(worn.unique)].some(w => w.hash === l.hash && w.en === l.en));   // the worn unique's lines (its Vaal ones too): that unique
    const me = busy = { text: t('Searching the trade site ({0} of {1})…', 1, 1) };
    render();
    try {
      const res = await findLike({ league, cls: sel.cls, ...same && { unique: worn.unique, base: worn.base }, slot: sel.slot, items: b.items || {}, value: valueOf(b, g, gk()),
        lines: likeOf(sel.slot), price, req, state, tick: (text, ...a) => { me.text = t(text, ...a); const o = el.querySelector('#optBusy'); if (o) o.textContent = me.text; } });
      G[id] = { res, like: true, league, state };
      if (res.errors.some(e => e.kind === 'offline')) netStart(true);
    } finally { if (busy === me) busy = null; render(); }
  }
  const errText = e => e.kind === 'offline' ? t('The gear search needs the planner\'s own server: start it with "python3 serve.py" and open the page it prints.')
    : e.kind === 'wait' ? t('The trade site asks to wait {0} seconds before searching again.', Math.ceil(e.wait || 60)) : t('The trade site answered: {0}', e.message);
  function found(b, g, sel, hit) {
    const { res, league } = hit, key = gk(), items = b.items || {}, value = valueOf(b, g, key), cur = value(items), base = ctx.snap(b), mine = JSON.stringify(items[sel.slot] || null);
    // only what raises the stat over what the character wears (an empty slot: anything that counts)
    // the modifiers picked: every item found, cheapest first (as the site lists them)
    const list = res.found.map((l, i) => ({ l, i, v: value({ ...items, [sel.slot]: l.item }) }))
      .filter(x => hit.like || x.v != null && JSON.stringify(x.l.item) !== mine && (cur == null ? x.v > 0 : x.v > cur * (1 + 1e-9) + 1e-9))
      .sort((x, y) => hit.like ? 0 : y.v - x.v).slice(0, SHOWN);
    const onSite = l => siteQuery(league, listingQuery(l, hit.state)), lvl = b.level > 1 ? b.level : 101, s = without(b, sel.slot);
    const fw = flaskOf(items[sel.slot]), own = OWN.test(sel.slot);
    const card = ({ l, i, v }) => {
      const off = new Set(l.missed), fl = flaskOf(l.item);
      return `<div class="gitem ${esc(l.rarity)}"><div class="ghead"><b>${esc(l.name || l.base)}</b>${l.name ? `<span>${esc(l.base)}</span>` : ''}<small>${l.ilvl ? t('Item level {0}', l.ilvl) : ''}</small></div>
        <div class="gmods">${modsOf(l).map(m => `<div class="mod${off.has(m) ? ' off' : ''}">${esc(m)}</div>`).join('')}${l.extra.map(m => `<div class="mod off">${esc(m)}</div>`).join('')}</div>
        ${impactList(diff(base, ctx.snap({ ...b, items: { ...items, [sel.slot]: l.item } })))}
        <div class="gfoot"><div class="gval">${fl ? `${esc(t(flaskLabel(fl)))}: <b>${fmt(fl.amount)}</b> ${pct(fw?.amount, fl.amount)}`
          : own ? '' : `${esc(t(OBJECTIVES[key].label))}: ${key === 'mix' ? '' : `<b>${num(v, key)}</b> `}${pct(cur, v, OBJECTIVES[key].inv)}`}</div>
          <div class="gprice">${l.price ? priceHtml(l.price) : t('no price')}</div>
          ${l.seller ? `<div class="note">${t('Seller')}: ${esc(l.seller)}</div>` : ''}${unmet(l, lvl, s).map(x => `<div class="ddn">${esc(x)}</div>`).join('')}
          <div class="gbtns"><button data-do="equip" data-i="${i}">${t('Equip')}</button><a class="gsite" href="${esc(onSite(l))}" target="_blank" rel="noopener">${t('Trade')}</a></div></div></div>`;
    };
    const w = !hit.like && weighted({ cls: hit.cls, wants: hit.wants, price: hit.price, state: hit.state });
    return `<div class="optres">${res.errors.map(e => `<p class="opterr">${esc(errText(e))}</p>`).join('')}
      ${res.unread ? `<p class="note">${t('{0} listed items were left out: the planner does not have their base or they go in another slot.', res.unread)}</p>` : ''}
      ${res.searches.length && !res.found.length && !res.errors.length ? `<p class="note">${t('Nothing listed matches. Try another league, a higher price or "Any" seller.')}</p>` : ''}
      ${res.found.length && !list.length ? `<p class="note">${t('None of the items found improves the current gear.')}</p>` : ''}
      ${res.need ? `<p class="note">${t('None listed has all {1} of the modifiers: these have at least {0} of them.', res.need, res.of)}</p>` : ''}
      ${res.left ? `<p class="note">${t('{0} of the modifiers are not on the trade site: left out of the search.', res.left)}</p>` : ''}
      ${hit.like ? `<a class="golink" href="${esc(siteQuery(league, res.body))}" target="_blank" rel="noopener">${t('Open this search on the trade site')}</a>` : ''}
      <div class="gitems">${list.map(card).join('')}</div>
      ${res.found.length && !own ? `<p class="note">${t('Rated with each item on the build. Not counted: quality, runes, enchantments and the lines in grey.')}</p>` : ''}
      ${w ? `<p class="note"><a href="${esc(siteQuery(league, w))}" target="_blank" rel="noopener">${t('Open the weighted search on the trade site')}</a> — ${t('every modifier weighted by what it adds to {0}, the search Path of Building makes. The site only runs it when you are logged in there.', esc(OBJECTIVES[gk()]?.skill && g ? `${t(OBJECTIVES[gk()].label)} (${tn(GEM[g.name]) || g.name})` : t(OBJECTIVES[gk()]?.label || '')))}</p>` : ''}</div>`;
  }
  // the modifiers picked for the slot: each with the least it must have, a list to add more, and the worn item's to start from
  const lk = o => o.hash ?? 'd:' + o.en;   // a line's key: its stat, or a desecrated one's wording
  const hashed = s => s.replace(/\d+(?:[.,]\d+)?/g, '#');   // a line without its numbers: the number is the box's
  // what can be picked: the worn unique's own lines first (its Vaal ones too), then what the kind of item rolls; one a stat
  const pickable = (b, sel) => { const w = b.items?.[sel.slot], seen = new Set();
    return [...w?.unique && classOf(w) === sel.cls ? uniqueLines(w.unique) : [], ...affixLines(sel.cls)].filter(o => !seen.has(String(lk(o))) && seen.add(String(lk(o)))); };
  function likeHtml(b, sel) {
    const list = likeOf(sel.slot), worn = b.items?.[sel.slot], have = new Set(list.map(lk));
    const more = pickable(b, sel).filter(o => !have.has(lk(o)));
    return `<div class="likes">${list.map((l, i) => `<div class="likerow"><span>${esc(hashed(l.text))}</span>
        <label>${t('at least')} <input type="number" step="any" value="${l.value || ''}" placeholder="—" data-like="${i}"></label><button data-do="unlike" data-i="${i}" title="${t('Remove')}">✕</button></div>`).join('')
      || `<p class="note">${t('Pick the modifiers the item must have, each with the least of it.')}</p>`}</div>
      <div class="optrow likepick"><button data-do="likeOpen">${t('+ Modifier')} ▾</button>${likeOpen ? `<div class="likemenu"><input type="search" data-likefind placeholder="${esc(t('Search'))}" title="${esc(t('Filters the list of modifiers'))}">
        <div class="likeopts">${more.map(o => `<button data-do="addlike" data-k="${esc(lk(o))}">${esc(hashed(o.text))}</button>`).join('')}</div></div>` : ''}
        <button data-do="fromWorn"${worn && classOf(worn) === sel.cls ? '' : ' disabled'}>${t('The modifiers of the item worn')}</button>
        ${list.length ? `<button data-do="clearLike">${t('Clear')}</button>` : ''}</div>`;
  }
  function gearCard(b, g) {
    const sel = gearSel(b), like = likeNow(sel), blocked = !like && OBJECTIVES[gk()].skill && !g, wants = blocked || like ? [] : wantsFor(b, g, sel), hit = G[gearKey(b, sel) + (like ? '|like' : '')];
    return `<section><h3>${t('Gear on the trade site')}</h3>
      <p class="note">${t('Works out what each modifier the slot can roll is worth to the objective, looks for items listed on the official trade site that have the best ones, puts each on the build and ranks them by what they really change.')}</p>
      <div class="optrow"><label>${t('Look for')} <select data-s="how">${OWN.test(sel.slot) ? '' : opt('best', t('The best for a stat'), !like)}${opt('like', t('Chosen modifiers'), like)}</select></label>
        ${like ? '' : `<label>${t('Stat to improve')} <select data-s="gear">${Object.entries(OBJECTIVES).map(([k, o]) => opt(k, t(o.label), k === gk())).join('')}</select></label>`}
        <label>${t('Slot')} <select data-s="slot">${gearSlots(b).map(s => opt(s, slotName(b, s), s === sel.slot)).join('')}</select></label>
        ${sel.classes.length > 1 ? `<label>${t('Type')} <select data-cls>${sel.classes.map(c => opt(c, t(c), c === sel.cls)).join('')}</select></label>` : ''}
        <label>${t('League')} <select data-s="league">${leagueList().map(l => opt(l, l, l === leagueNow())).join('')}</select></label>
        <label>${t('Seller')} <select data-s="state">${Object.entries(STATUS).map(([k, v]) => opt(k, t(v), k === (STATUS[S.state] ? S.state : 'securable'))).join('')}</select></label></div>
      <div class="optrow"><label>${t('Price up to')} <input type="number" min="0" value="${esc(S.max)}" data-s="max" placeholder="—"></label>
        <select data-s="currency" title="${esc(t('Currency of the price'))}">${CURRENCY.map(c => opt(c, moneyName(c), c === priceNow().currency)).join('')}</select>
        <label title="${esc(t('Leaves out what the character cannot wear yet. Empty: any level.'))}">${t('Required level up to')} <input type="number" min="0" max="100" value="${levelFor(b) || ''}" data-n="lvl" placeholder="—"></label>
        ${chk('reqLvl', S.reqLvl, t('Usable at its level'), t('Leaves out what the character cannot wear yet.'))}${chk('reqAttr', S.reqAttr, t('Usable with its attributes'), t('Leaves out what the character cannot wear yet.'))}
        <button class="optgo" data-do="${like ? 'like' : 'gear'}"${blocked || busy || (like ? !likeOf(sel.slot).length : !wants.length) || !net?.leagues ? ' disabled' : ''}>${t('Search')}</button></div>
      ${like ? likeHtml(b, sel) : ''}
      ${net?.offline ? `<p class="opterr">${esc(errText({ kind: 'offline' }))}</p>` : ''}
      ${blocked || like || wants.length ? '' : `<p class="note">${t('No modifier this slot can roll raises this objective.')}</p>`}
      ${net && !net.offline && net.leagues ? `<p class="note">${t('Without a trade session the site only takes simple searches, so the planner asks for the items with the most of each of the best modifiers and compares them.')}</p>` : ''}
      ${busy ? `<p class="optrun"><span id="optBusy">${esc(busy.text)}</span></p>` : hit ? found(b, g, sel, hit) : ''}</section>`;
  }

  // ---------- Surprise me!: a whole new build around one skill gem picked at random (one the player can cut that deals
  // damage); everything else is chosen for that skill by the planner's own calculation, never at random:
  //   the weapon: of the kinds the skill can be used with, the one it deals the most damage with;
  //   the class: the one whose start on the tree is among the attributes of the skill and its weapon (the class's own
  //   attributes, Characters); of its ascendancies (and those of a class as close), the one whose notables raise the
  //   skill's damage and the character's toughness the most (Balanced), its points on them (app.js ascBest);
  //   the passive tree: the tree search for Balanced from the class start, every point of the level;
  //   the gear: per slot the base and then, one at a time, the highest tier of its modifiers (best rolls) that raises
  //   Balanced the most. The toughness weighs every kind of hit (optimize.js toughness), so resistances count up to
  //   their maximum, with the penalty of the level; and then they are made up to 75% (chaos 50%) whatever it costs (meetRes);
  //   the persistent buffs the Spirit holds that raise Balanced the most, and a movement skill its weapon can use (else one
  //   used with the second weapon set, holding a weapon for it);
  //   the supports: one at a time, the one that raises the skill's damage the most, within the support capacity.
  // Saved as a new build and opened (ctx.add); the others are not touched
  const LEVEL = 100;   // every passive point the game gives
  const POINTS = (() => { let k = 0; while (k < ctx.total && requiredLevel(k + 1) <= LEVEL) k++; return k; })();
  const CASTER = ['Wands', 'Staves', 'Sceptres'];   // a skill with no weapon of its own (a spell, a minion): what a caster holds
  const attrsOf = (sum, asc) => ({ ...attributes(sum, asc), ...reqRules(sum) });   // the attributes and the rules requirements go by (Giant's Blood)
  const canWear = (x, A, it = { base: x.name }) => !A || Object.entries(itemNeeds(A, it)).every(([k, n]) => n <= haveFor(A, k, it));   // the game's rule (items.js needOf: Giant's Blood triples a martial weapon's)
  const wearable = (slot, A) => basesFor(slot).filter(x => x.level <= LEVEL && canWear(x, A));
  // the highest base of each kind of a list (a class; armour, evasion, energy shield and their mixes), as items.js affixLines
  const tops = L => { const m = new Map(), k = x => x.class + '|' + x.tags.filter(y => !/_basetype$|^runeforged$|^default$/.test(y)).sort();
    for (const x of L) if (!m.has(k(x)) || m.get(k(x)).level < x.level) m.set(k(x), x); return [...m.values()]; };
  // what skill `name` is used with (calc.js skill: ActiveSkills.WeaponRequirements): { weapons (bases), shields (the
  // off hand classes it needs, or null) }; no weapon of it in the game's trade list: null
  function armsFor(name) {
    // a pack of companions: the heaviest, a share of whose damage Spirit Walker gives them (poe.ninja, 2,067 Wolf Pack characters: 60% hold a Two Handed Mace);
    // Raging Spirits': the sceptre, for the Spirit of the minions beside them (88% of 1,267)
    const W = SK.skills[name]?.weapons?.length ? SK.skills[name].weapons : GEM[name]?.types?.includes('CreatesPackCompanion') ? ['Two Hand Maces'] : name === RAGE ? ['Sceptres'] : CASTER, all = tops(wearable('weapon'));
    const own = all.filter(x => W.includes(x.class)), shields = W.filter(isShield);
    if (own.length) return { weapons: own, shields: null };
    if (shields.length) return { weapons: all.filter(x => x.tags.includes('onehand') && x.tags.includes('weapon')), shields };
    return W.includes('') ? { weapons: [], shields: null } : null;   // used unarmed
  }
  // the off hands a weapon takes: a shield skill's shield, a bow's quiver, else what fits next to it
  const offsFor = (weapon, shields, A) => weapon ? tops(wearable('offhand', A).filter(x => !x.weapon && (!shields || shields.includes(x.class)) && offhandFits(weapon, { base: x.name }))) : [];
  // a weapon and, for a shield skill, the highest shield of its kinds
  const armed = (w, shields) => { const it = w && newItem(w.name), off = it && shields && offsFor(it, shields)[0]; return { ...it && { weapon: it }, ...off && { offhand: newItem(off.name) } }; };
  const SKILLS = Object.values(GEM).filter(x => x.kind === 'active' && x.source === 'gem_cutting' && !x.nodes && !x.tags?.includes('meta') && !(x.types || []).some(y => y === 'Persistent' || y === 'InbuiltTrigger'));
  // the persistent minions a build can be made for: those kept as many as the Spirit holds (calc.js manyOf) and the pack
  const HERDS = Object.values(GEM).filter(x => x.kind === 'active' && x.source === 'gem_cutting' && !x.nodes && (manyOf(x) || (x.types || []).includes('CreatesPackCompanion')));
  const BUFFS = Object.values(GEM).filter(x => x.source === 'gem_cutting' && !x.nodes && (x.types || []).includes('Persistent') && !(x.types || []).some(y => /Minion|Companion|Meta/.test(y)));
  // the meta gems your skills fill with Energy per the enemy's Power (optimize.js triggeredBy) and the spells they can trigger
  const METAS = Object.values(GEM).filter(x => x.source === 'gem_cutting' && Object.keys(SK.skills[x.name]?.constant || {}).some(k => /_gain_X_centienergy_per_monster_power_on_/.test(k)));
  const TRIGGERABLE = Object.values(GEM).filter(x => x.kind === 'active' && x.source === 'gem_cutting' && !x.nodes && ['Spell', 'Triggerable'].every(y => (x.types || []).includes(y)) && !(x.types || []).includes('Persistent'));
  const CURSES = Object.values(GEM).filter(x => x.kind === 'active' && x.source === 'gem_cutting' && !x.nodes && (x.types || []).includes('AppliesCurse'));   // the five cut from Uncut Skill Gems
  // a skill the weapons in hand can use (ActiveSkills.WeaponRequirements: '' unarmed)
  const usable = (z, name) => { const W = SK.skills[name]?.weapons; return !W?.length || W.some(c => c ? ['weapon', 'offhand'].some(s => classOf(z.items[s]) === c) : !z.items.weapon); };
  // the planner's numbers besides damage and toughness that a support of a buff or of the movement skill can raise (x: that skill)
  const OTHER = [['Uses per second', (y, sum, c, r, x) => score('speed', y, sum, x)], ['Radius', (y, sum, c, r, x) => score('area', y, sum, x)], ['Life', (y, sum, c) => c.life],
    ['Energy Shield', (y, sum, c) => c.es], ['Mana', (y, sum, c) => c.mana], ['Armour', (y, sum, c) => c.armour], ['Evasion', (y, sum, c) => c.evasion], ['Movement speed', (y, sum, c) => c.move],
    ['Life Recovery per second from Regeneration', (y, sum, c, r) => r.lifeRegen], ['Mana Recovery per second from Regeneration', (y, sum, c, r) => r.manaRegen]];
  const others = (y, x) => { const sum = ctx.sumOf(y), c = character(y, sum), r = recovery(c, sum); return OTHER.map(([, fn]) => +fn(y, sum, c, r, x) || 0); };
  const roomOf = z => { const sum = ctx.sumOf(z); return character(z, sum).spirit - z.gems.reduce((s, x) => s + reservation(x, sum, z), 0); };
  // how many times the minions g counts now the Spirit holds of it, the rest of the build's reservations paid: while the
  // build creator makes a build (herding) it weighs them so, in fractions (each point of Spirit, of the gear or the tree,
  // is worth something), and puts the whole ones once it is made (fill)
  let herding = false;
  // beside a pack of companions (Wolf Pack) the tamed Beasts the build can have, as players keep (poe.ninja, Wolf Pack
  // Spirit Walkers: 80% with Zekoa, 41% with a Diretusk Boar): team, [{ h: its gem, k: its damage by the pack's, boss }],
  // the most damage per Spirit first; beside: those in the Spirit left and the companions allowed, [it, how much of it fits]
  // wolf: the Azmerian Wolf Sylvan's Effigy grants, by the pack's damage
  let team = [], wolf = 0;
  const isPack = n => !!GEM[n]?.types?.includes('CreatesPackCompanion');
  const teamOf = (z, p) => { const at = h => { const s = skill(h, z, {}); return (s.dps || 0) * (s.count || 1); }, all = at(p), L = new Map(); wolf = at(gemOf('Azmerian Wolf')) / all || 0;
    for (const m of BEASTS) { const boss = uniqueBeast(m), key = m.en + boss, h = { ...gemOf(TAMED), spectre: m.id }, k = at(h) / all; if (k > 0 && isFinite(k) && !(L.get(key)?.k >= k)) L.set(key, { h, k, boss, en: m.en, share: tamedShare(m.id) }); }
    const S = [...L.values()].sort((x, y) => y.k / y.share - x.k / x.share); return [...S.filter(x => x.boss).slice(0, 1), ...S.filter(x => !x.boss).slice(0, 6)].sort((x, y) => y.k / y.share - x.k / x.share); };
  const beside = (z, sum, c = character(z, sum)) => { const out = [];
    let room = companionLimit(sum) - z.gems.filter(x => isCompanion(x.name)).length, left = c.spirit - z.gems.reduce((s, x) => s + reservation(x, sum, z, false, c), 0);
    for (const x of team) { if (room < 1 || left <= 0) break; if (x.boss ? !sum.tame_beast_can_target_unique_beasts : out.some(([y]) => y.en === x.en)) continue;
      const r = reservation(x.h, sum, z, false, c); out.push([x, r > 0 ? Math.min(1, left / r) : 1]); left -= r; room--; }
    return out; };
  const herd = (z, sum, g, c = character(z, sum)) => { if (herding && team.length && isPack(g.name)) return beside(z, sum, c).reduce((s, [x, n]) => s + x.k * n, 1 + (sum.can_have_unlimited_companions ? wolf : 0));
    if (herding && g.name === RAGE) return ragers(z, sum, g);
    if (!herding || !manyOf(g)) return 1;
    const one = reservation({ ...g, count: 100 }, sum, z) / 100, left = c.spirit - z.gems.reduce((s, x) => s + (x.name === g.name ? 0 : reservation(x, sum, z)), 0);
    return one > 0 ? Math.max(.01, left / one) / minionCount(g) : 1; };
  const fill = (z, L) => { for (let more = true; more;) { more = false; for (const h of L) { if (!manyOf(h)) continue; const n = h.count; h.count = minionCount(h) + 1; if (h.count < 100 && roomOf(z) >= 0) more = true; else if (n) h.count = n; else delete h.count; } }
    for (const [x, n] of team.length ? beside(z, ctx.sumOf(z)) : []) if (n >= 1) { z.gems.push(x.h); if (roomOf(z) < 0) z.gems.pop(); } };
  // what a persistent buff shares with skill G: none without one of its kinds of damage, nor when it is for attacks (or
  // spells) and the skill is not; else the tags they share (Herald of Ice for a cold attack, Briarpatch for a physical spell)
  const KINDS = ['fire', 'cold', 'lightning', 'chaos', 'physical'];
  const synergy = (x, G) => { const own = new Set(G.tags || []); return !KINDS.some(k => own.has(k) && x.tags.includes(k)) || ['attack', 'spell'].some(k => x.tags.includes(k) && !own.has(k)) ? 0 : x.tags.filter(k => own.has(k)).length; };
  // the tree's jewel sockets (none an ascendancy's or only ever granted) and the jewel bases a rare can have (no unique-only one, no radius)
  const SOCKETS = Object.keys(ctx.N).filter(id => ctx.N[id].type === 'jewel' && !ctx.N[id].ascendancy && !ctx.N[id].granted);
  const JEWELS = basesFor('jewel').filter(x => x.level <= LEVEL && !x.tags.includes('not_for_sale') && !radiusOf(newItem(x.name)));
  const plusOf = (a, o) => { const s = { ...a }; for (const k in o) s[k] = (s[k] || 0) + o[k]; return s; };
  // at level 20 with 20% quality when its quality does something (note: Gemcutter's Prisms' most, the game's 20%; 23 only by corrupting it)
  const gemOf = name => ({ name, level: 20, ...SK.skills[name]?.quality ? { quality: 20 } : {}, meta: '', supports: [], sockets: SK.max_support_sockets || 5 });
  // Bind Spectre bound to the monster that deals the most damage per Spirit of those of every map (a player has to find it).
  // Its basic attacks and its skills with a cooldown count: the rest may be parts of others or happen once (the slam a
  // teleport ends in, the explosion as it dies), which the data gives no time of their own. poe.ninja's Spectre builds hold the one it comes to, the Vaal Guard with grenades
  let bound = null;
  const spectreGem = () => { bound ||= BINDABLE.filter(m => m.areas.includes('Found in Maps') && !/Tencent/.test(m.id)).map(m => { const h = { ...gemOf('Spectre: {0}'), spectre: m.id }, z = { ...ctx.blank(), level: LEVEL, gems: [h] };
    return [spectreDps((skill(h, z, {}).spectre || []).filter(a => a.cooldown || a.key === 'basic' || /AtAnimationSpeed/.test(a.key))) / reservation(h, {}, z) || 0, m.id]; }).reduce((p, q) => q[0] > p[0] ? q : p)[1]; return { ...gemOf('Spectre: {0}'), spectre: bound }; };
  const madeOf = n => n === 'Bind Spectre' ? spectreGem() : gemOf(n);
  // Raging Spirits (a fire spell you use yourself summons them: scene.js): how many are up casting the build's (rager) over
  // and over, at most their limit: by its area, its uses a second and how long they last
  const RAGE = 'Raging Spirits'; let rager = null;
  const ragers = (z, sum, g = z.gems.find(h => h.name === RAGE), h = z.gems.find(x => x.name === rager)) => { if (!g || !h) return 1; const R = skill(g, z, sum), r = R.stats, s = skill(h, z, sum);
    const per = Math.min(r.skill_raging_spirits_max_per_action, Math.max(1, Math.floor((score('area', z, sum, h) || 0) * 10 / r.skill_raging_spirit_per_x_radius))), rate = Math.min(s.speed || 0, s.cooldown ? (s.uses || 1) * 1000 / s.cooldown : Infinity);
    return Math.max(1, Math.min(r.base_number_of_raging_spirits_allowed + (sum['temporary_minion_limit_+'] || 0), per * rate * (R.shape?.duration || 0))); };
  const BAL = { key: 'mix', sub: '' };
  // the skill's mana: what it spends a second (its cost after supports and gear, by its uses a second; a sustained skill's
  // is a second already), what regeneration gives back (calc.js recovery) and what its hits leech, as the simulator's
  // (scene.js leech: of each hit's damage of the types it leeches and of a spell's whole, its increase, the damage of a hit
  // counted up to leech_max_damage; none with Lochtonial Caress or Indigon). s, c: its skill() and character() if worked out
  const manaOf = (z, sum, g, s = skill(g, z, sum), c = character(z, sum)) => {
    // an area skill leeches from each monster of a pack of the test map it hits (the Simulator's leech is per hit); ponytail: the whole pack, the boss alone leeches less
    const n = GEM[g.name]?.tags?.includes('area') ? PACK : 1, r = recovery(c, sum), leech = r.noManaLeech || r.manaRegenOnly ? 0 : leeched(s, 'mana') * n;
    // regeneration and a mana flask that applies its effect constantly (Lavianga's Spirits: items.js flaskRecovery), none with Indigon's;
    // and a life cost the same (Atalui's Bloodletting, Blood Magic: as poe.ninja's Sunder Titans pay it), by the life regenerated and leeched
    // and Berserk's life lost a second at full Rage (calc.js rageOf: of maximum life per Rage, as the Simulator's while it is on)
    const per = s.costPerSecond ? 1 : s.speed || 0, R = rageOf(z, sum), bz = R.base && R.berserk, rage = bz ? (c.life || 0) * bz.lifePerRage / 100 * (R.base + bz.max) : 0;
    return { spend: (s.cost || 0) * per, regen: (r.manaRegen || 0) + (r.manaRegenOnly ? 0 : flaskRecovery(z.items, sum).mana), leech,
      life: { spend: (s.lifeCost || 0) * per + rage, regen: (r.lifeRegen || 0) * (r.recMore ?? 1), leech: leeched(s, 'life') * n * (r.recMore ?? 1) } };
  };
  // what a skill's cost lacks a second, of mana or of life, whichever lacks more
  const gapOf = m => Math.max(m.spend - m.regen - m.leech, m.life.spend - m.life.regen - m.life.leech);
  // Balanced (damage x toughness), the mana left out: the tree, the gear and the supports go for the most damage, as a
  // player would, and what the mana then lacks is made up for at the end (kept)
  const balOf = (z, sum, g, box = {}) => (val(BAL, z, sum, g, box) || 0) * herd(z, sum, g, box.c);
  // Balanced if the mana lasts; else below every build it lasts for, higher the less mana a second it lacks: the supports
  // and a gear made up again pick by it, so the build ends with a skill it can keep using
  const kept = (z, sum, g) => { const box = {}, v = balOf(z, sum, g, box), m = manaOf(z, sum, g, box.s, box.c), gap = gapOf(m);
    return gap > 1e-9 * Math.max(1, m.spend + m.life.spend) ? -gap : v; };
  const dps = (z, g) => (rate('dps', z, g) || 0) * (herding ? herd(z, ctx.sumOf(z), g) : 1);
  // ---------- the Simulator's enemies (its room, poe2scene:dungeon), two or more placed: the build creator counts each
  // skill's damage against them besides against one enemy (the geometric mean of the two). You at the room's start
  // (0, 0), your target the nearest of them, a melee skill used at its reach from it; how many each use hits by the
  // scene's rules (skillfx.js SIM): an area every one it reaches (with a body's radius, SIM.body), round where it lands,
  // a melee skill's with no radius of its own its reach ahead of you; a projectile's chains the nearest next one within
  // its chain range. ponytail: pierce, forks, walls, a projectile's range and where the enemies move are not counted
  let PK = null;
  const room = () => { const F = (stored('poe2scene:dungeon')?.foes || []).filter(f => Number.isFinite(f?.x) && Number.isFinite(f?.z)).map(f => ({ x: f.x, z: f.z })); return F.length > 1 ? F : null; };
  const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), O = { x: 0, z: 0 };
  const aim = (P, reach) => { const T = P.reduce((m, p) => far(p, O) < far(m, O) ? p : m), d = far(T, O), k = reach && d > reach ? (d - reach) / d : 0, me = { x: T.x * k, z: T.z * k }, l = far(T, me) || 1;
    return { T, me, dir: l > 1e-6 ? { x: (T.x - me.x) / l, z: (T.z - me.z) / l } : { x: T.x / (d || 1), z: T.z / (d || 1) } }; };
  const within = (P, c, R, dir) => P.filter(p => far(p, c) <= R + SIM.body && (!dir || (p.x - c.x) * dir.x + (p.z - c.z) * dir.z >= -SIM.body)).length;
  const chain = (P, from, n, R) => { const seen = new Set([from]); for (let at = from; n > 0; n--) { const e = P.filter(p => !seen.has(p) && far(p, at) <= R).sort((p, q) => far(p, at) - far(q, at))[0]; if (!e) break; seen.add(at = e); } return seen.size; };
  // how many of them a use of gem h (skill() result x) hits
  const hitsIn = (P, z, sum, h, x) => { const sh = x.shape || {}, { T, me, dir } = aim(P, sh.reach), r = score('area', z, sum, h) || 0;
    if (r > 0) return Math.max(1, within(P, T, r));
    if (sh.reach && (GEM[h.name]?.types || []).includes('Area')) return Math.max(1, within(P, me, sh.reach, dir));
    return sh.chains > 0 ? chain(P, T, sh.chains, sh.chainRange) : 1; };
  // Ready Stance (the sword skills'): a skill that enters it (EntersReadiedStance: Sand Scour, Bloodied Blade, Gladiator's
  // Prowess, held after its use), then a skill used from it, its Ready Stance parts in place of its own hit: Charged
  // Slash's Readied Spin round you and its Projectiles spread evenly round you from where you face, each the first enemy
  // in its way, then Chaining. One use of each in turn, each its own use time; the tree's Readied Stance Damage (calc.js
  // ReadiedRecently), Critical Damage Bonus and area "if used from Readied" the readied skill's. ponytail: its gain as
  // Physical, leech, Bleeding and Echoing Strike from Readied are not counted; Charged Slash's parts alone (Earthrend's
  // fissure and a Final Strike at once are the scene's); holding the stance past the use is not timed (no time in the data)
  const ENTERS = Object.values(GEM).filter(x => x.kind === 'active' && x.source === 'gem_cutting' && !x.nodes && (x.types || []).includes('EntersReadiedStance'));
  const FROM = { 'critical_strike_multiplier_+_if_used_from_readied': 'critical_strike_multiplier_+', 'skill_area_of_effect_+%_if_used_from_readied': 'base_skill_area_of_effect_+%' };
  const readiedOf = (h, s) => subsOf(h, s).filter(y => /ReadyStance/.test(y.key));
  // [against one enemy, against the Simulator's enemies (null: none placed)] per second, of h used from Ready Stance
  // after the build's skill that enters it (z.stance); null when the build does not
  function fromStance(z, sum, h, s0) {
    const E = z.stance && z.gems.find(x => x.name === z.stance); if (!E) return null;
    const sR = { ...sum }; let own = !!s0; for (const [k, to] of Object.entries(FROM)) if (sum[k]) { sR[to] = (sR[to] || 0) + sum[k]; own = false; }
    const L = readiedOf(h, own ? s0 : skill(h, z, sR)), spin = L.find(y => !y.s.shape?.projectiles)?.s, beam = L.find(y => y.s.shape?.projectiles)?.s, e = skill(E, z, sum);
    if (!(spin?.speed > 0) || !(e.speed > 0)) return null;
    const t = 1 / e.speed + 1 / spin.speed, pe = (e.dps || 0) / e.speed, one = (pe + (spin.perHit || 0) + (beam?.perHit || 0)) / t;
    if (!PK) return [one, null];
    const { me, dir } = aim(PK, spin.shape?.reach), n = beam?.shape?.projectiles || 0, a0 = Math.atan2(dir.x, dir.z);
    let rays = 0;
    for (let k = 0; k < n; k++) { const a = a0 + k * 2 * Math.PI / n, sx = Math.sin(a), cz = Math.cos(a);
      const q = PK.filter(p => { const dx = p.x - me.x, dz = p.z - me.z; return dx * sx + dz * cz > 0 && Math.abs(dx * cz - dz * sx) <= SIM.body; }).sort((p, o) => far(p, me) - far(o, me))[0];
      if (q) rays += chain(PK, q, beam.shape.chains || 0, beam.shape.chainRange); }
    return [one, (pe * hitsIn(PK, z, sum, E, e) + (spin.perHit || 0) * within(PK, me, spin.shape?.reach || 0) + (beam?.perHit || 0) * rays) / t];
  }
  // what the build creator weighs a skill by: Balanced, its damage per second the geometric mean of against one enemy
  // and against the Simulator's enemies when placed, used from Ready Stance when the build enters it
  const worth = (z, sum, h) => { const box = {}, b0 = balOf(z, sum, h, box), s = b0 > 0 && (box.s || skill(h, z, sum)), d = s?.dps; if (!(d > 0)) return b0;
    const R = fromStance(z, sum, h, s), eff = R ? (R[1] == null ? R[0] : Math.sqrt(R[0] * R[1])) : PK ? d * Math.sqrt(hitsIn(PK, z, sum, h, s)) : d;
    return b0 * eff / d; };
  const above = (y, x) => y > x + 1e-9 * Math.max(1, Math.abs(x));
  // the share of its skill gems' attribute requirements a build meets (calc.js gemReq): the game does not let a gem be used
  // without them, so what the creator weighs goes down with what is lacking, and its tree, gear and buffs make up for it
  // the resistances a character has to have (the player's rule): fire, cold and lightning at 75% (their maximum when it is
  // lower), chaos at 50% (none with Chaos Inoculation); the build creator's meetRes makes them up with the gear. A build
  // with Glimpse of Chaos or Veil of the Night (no resistances) keeps what it lacks, and its notes say so
  const RES_AT = { fire: 75, cold: 75, lightning: 75, chaos: 50 };
  const resShort = z => { const s = ctx.sumOf(z), R = character(z, s).res || {};
    return Object.fromEntries(Object.entries(RES_AT).filter(([k]) => k !== 'chaos' || !s.keystone_chaos_inoculation).map(([k, n]) => [k, Math.max(0, Math.min(n, R[k]?.max ?? n) - (R[k]?.capped ?? 0))]).filter(x => x[1] > 0)); };
  const resLack = z => Object.values(resShort(z)).reduce((a, d) => a + d, 0);
  // Adaptive Capability: your highest attribute meets the requirements of gems
  const forGems = (sum, asc) => { const A = attributes(sum, asc), m = Math.max(A.str, A.dex, A.int); return sum.gem_requirements_can_be_satisfied_by_highest_attribute ? { ...A, str: m, dex: m, int: m } : A; };
  const metOf = (z, sum) => { const A = forGems(sum, z.asc), N = {}; for (const h of z.gems) for (const [k, n] of Object.entries(gemReq(h))) N[k] = Math.max(N[k] || 0, n);
    const need = Object.values(N).reduce((s, n) => s + n, 0); return need ? 1 - Object.entries(N).reduce((s, [k, n]) => s + Math.max(0, n - (A[k] || 0)), 0) / need : 1; };
  // a buff or a curse at the highest level whose attribute requirements the build meets, as a player keeps one of another
  // attribute at the level they can use (Berserk on a Dexterity archer)
  const fitted = (z, h, sum = ctx.sumOf(z)) => { const A = forGems(sum, z.asc);
    for (let L = h.level; L > 1; L--) { const y = { ...h, level: L }; if (Object.entries(gemReq(y)).every(([k, n]) => (A[k] || 0) >= n)) return y; } return { ...h, level: 1 }; };
  // the class's own attributes (Characters) against those of the skill gem and its weapon: how close its start is (cosine)
  const closeness = (a, want) => { const K = ['str', 'dex', 'int'], x = K.map(k => a.attrs?.[k] || 0), y = K.map(k => want[k] || 0);
    return K.reduce((s, _, i) => s + x[i] * y[i], 0) / (Math.hypot(...x) || 1) / (Math.hypot(...y) || 1); };
  // the modifiers of the item in `slot`, one at a time: of the 16 best by themselves, the one that raises f the most with
  // those taken, up to `most` prefixes and as many suffixes (a rare: 3, a jewel: 2), one of each family; when none raises
  // it, the rest filled all the same with the best of what it can roll (a rare has all it can carry)
  async function mods(z, slot, f, most = 3) {
    const it = z.items[slot], use = list => { z.items = { ...z.items, [slot]: { ...it, mods: list.map(m => ({ id: m.id, values: [...m.values] })) } }; };
    const v0 = f(), alone = [];
    for (const m of rollable(it.base)) { use([m]); const y = f(); if (above(y, v0)) alone.push([y, m]); }
    const L = alone.sort((p, q) => q[0] - p[0]).slice(0, 16).map(x => x[1]), got = [], fam = new Set(), n = { prefix: 0, suffix: 0 };
    // boots: movement speed first and kept, as players take it on every pair (24 of 25 Ice Shot Deadeyes on poe.ninja, 30-35%):
    // the maps are walked, and Balanced does not weigh it
    const mv = slot === 'boots' && rollable(it.base).find(m => /^MovementVelocity/.test(m.id));
    if (mv) { got.push(mv); fam.add(mv.family); n[mv.affix]++; }
    for (;;) {
      use(got); let now = f(), top = null;
      for (const m of L) { if (fam.has(m.family) || n[m.affix] >= most) continue; use([...got, m]); const y = f(); if (above(y, now)) { now = y; top = m; } }
      use(got);
      // none to add: one or two taken swapped for others, the swap that raises it the most, as one at a time misses two that
      // raise it together (a bow's added and increased Physical Damage: Ice Shot Deadeyes on poe.ninja)
      if (!top) { let alt = null;
        const swap = (out, ins) => { const rest = got.filter((_, j) => !out.includes(j)), F = new Set(rest.map(x => x.family)), c = { prefix: 0, suffix: 0 };
          rest.forEach(x => c[x.affix]++);
          for (const m of ins) { if (got.includes(m) || F.has(m.family) || c[m.affix] >= most) return; F.add(m.family); c[m.affix]++; }
          use([...rest, ...ins]); const y = f(); if (above(y, now)) { now = y; alt = [...rest, ...ins]; } };
        const K = [...got.keys()].filter(i => got[i] !== mv);
        for (const i of K) for (const m of L) swap([i], [m]);
        for (const i of K) for (const j of K) if (i < j && got[i].affix === got[j].affix) {
          const A = L.filter(m => m.affix === got[i].affix); A.forEach((m, k) => A.slice(k + 1).forEach(q => swap([i, j], [m, q]))); }
        use(got);
        if (alt) { got.splice(0, got.length, ...alt); fam.clear(); alt.forEach(x => fam.add(x.family)); for (const a in n) n[a] = alt.filter(x => x.affix === a).length; await breath(); continue; } }
      if (!top) { let bv = -Infinity;
        for (const m of rollable(it.base)) { if (fam.has(m.family) || n[m.affix] >= most) continue; use([...got, m]); const y = f(); if (y > bv) { bv = y; top = m; } }
        use(got); if (!top) return; }
      got.push(top); fam.add(top.family); n[top.affix]++;
      await breath();
    }
  }
  // of the modifiers the base in `slot` can roll, the one that raises what `of` measures the most (null: none), per base and key
  const modMemo = new Map();
  const bestMod = (z, slot, of, key) => { const it = z.items[slot]; if (!it) return null; const k = it.base + '|' + key;
    if (!modMemo.has(k)) { const keep = z.items, at = list => { z.items = { ...keep, [slot]: { ...it, mods: list } }; return of(); };
      try { const s0 = at([]); let top = null, tv = 0; for (const m of rollable(it.base)) { const v = at([{ id: m.id, values: [...m.values] }]) - s0; if (v > tv) { tv = v; top = m; } } modMemo.set(k, top); } finally { z.items = keep; } }
    return modMemo.get(k); };
  const spiritOf = (z, slot) => bestMod(z, slot, () => character(z, ctx.sumOf(z)).spirit || 0, 'spirit');   // its "+# to Spirit"
  // item `it` with modifier m, each way it can take it: added when it has room for one of its kind, else in place of one
  // ([]: none, one of its family there already, or a unique, whose modifiers are its own)
  const withMod = (it, m) => { if (!it || !m || it.unique) return [];
    const kind = new Map(rollable(it.base).map(r => [r.id, r])), mine = it.mods || [], add = { id: m.id, values: [...m.values] };
    if (mine.some(x => kind.get(x.id)?.family === m.family)) return [];
    const same = mine.filter(x => kind.get(x.id)?.affix === m.affix);
    return (same.length < 3 ? [[...mine, add]] : same.map(x => mine.map(y => y === x ? add : y))).map(mods => ({ ...it, mods })); };
  // the gear of z with Spirit added to the amulet, the body armour or both, each way it can take it, that leaves room for
  // the buffs z has (ponytail: a modifier of its kind replaced only when the item has three; one already giving Spirit: left as it is)
  function* spiritRoom(z) {
    const ways = slot => withMod(z.items[slot], spiritOf(z, slot));
    const keep = z.items, A = ways('amulet'), B = ways('body');
    for (const items of [...A.map(a => ({ ...keep, amulet: a })), ...B.map(c => ({ ...keep, body: c })), ...A.flatMap(a => B.map(c => ({ ...keep, amulet: a, body: c })))]) {
      z.items = items; const ok = roomOf(z) >= 0; z.items = keep; if (ok) yield items; }
  }
  // (the campaign's Medallion gives one, whichever of its two rewards is taken)
  const slotsOf = items => { const G = gearStats(items); return Math.min(3, 1 + (G.local_charm_slots || 0) + (G.local_additional_charm_slots || 0) + (G.num_charm_slots || 0)); };
  // the charms z wears fit its slots: no belt that leaves one without (Eviscerate made tougher kept the Staunching Charm on a Plate Belt)
  const fits = z => slotsOf(z.items) >= Object.keys(z.items).filter(k => k.startsWith('charm') && z.items[k]).length;
  // the base of `slot` among `bases` that raises f the most, then its modifiers; then a unique of those kinds (every roll at
  // its best) that the attributes A allow, in its place when it raises f more
  async function dress(z, slot, bases, f, A) {
    const had = slot === 'weapon' && z.items.weapon;
    let top = null, v = -Infinity;
    for (const x of bases) { z.items = { ...z.items, [slot]: newItem(x.name) }; if (slot === 'belt' && !fits(z)) continue; const y = f(); if (y > v) { v = y; top = x; } }
    if (top) z.items = { ...z.items, [slot]: newItem(top.name) };
    else if (!had) { const { [slot]: _, ...rest } = z.items; z.items = rest; return; }
    else z.items = { ...z.items, [slot]: had };   // a weapon of its kind too heavy for the attributes: the one it had
    await mods(z, slot, f);
    uniqueIn(z, slot, bases, f, A);
  }
  // a unique of the kinds of `bases` (every roll at its best) that the level and attributes A allow, in `slot` in place of
  // what is there when it raises f more, never one that takes the Spirit the buffs added later need (Kaom's Heart: none)
  function uniqueIn(z, slot, bases, f, A) {
    const kinds = new Set(bases.map(x => x.class)), sp = character(z, ctx.sumOf(z)).spirit || 0; let bv = f(), best = z.items[slot];
    for (const n of uniquesFor(slot)) { const it = newItem(n), x = baseOf(it); if (!x || !kinds.has(x.class) || x.level > LEVEL || !canWear(x, A, it) || statsOf(it).your_elemental_resistances_do_not_exist) continue;   // (nor Veil of the Night: the resistances are made up to their maximum)
      z.items = { ...z.items, [slot]: it }; fillDrawn(z, slot, f); if ((character(z, ctx.sumOf(z)).spirit || 0) < sp || slot === 'belt' && !fits(z)) continue;
      const y = f(); if (above(y, bv)) { bv = y; best = z.items[slot]; } }
    z.items = { ...z.items, [slot]: best };
  }
  // a unique in slot whose modifiers are drawn from a list (items.js drawnMods): those of it that raise f the most, one at
  // a time, as many of each affix as it has. ponytail: one at a time, not every combination of them
  function fillDrawn(z, slot, f) {
    const L = drawnMods(z.items[slot]?.unique); if (!L) return; const left = { ...L.picks };
    while (Object.values(left).some(n => n > 0)) {
      const cur = z.items[slot]; let bv = -Infinity, best = null;
      for (const [k, m] of L.mods) { if (!(left[k] > 0) || cur.mods.some(x => x.id === m.id)) continue;
        z.items = { ...z.items, [slot]: { ...cur, mods: [...cur.mods, m] } }; const y = f(); if (y > bv) { bv = y; best = [k, m]; } }
      if (!best) { z.items = { ...z.items, [slot]: cur }; break; }
      z.items = { ...z.items, [slot]: { ...cur, mods: [...cur.mods, best[1]] } }; left[best[0]]--;
    }
  }
  // the supports of g, one at a time: the one that raises its damage the most with those taken, of those that fit it
  // (with the types the others add), one of each family, each support in one skill only, within the support capacity
  // (optimize.js bestSupports: the supports one by one, and the capacity the other skills leave)
  // by: what a support is worth to a skill that deals no damage of its own (a Spirit buff, the movement skill)
  // Never one that stops an elemental ailment of g's hits the build counts on (ailKeep: the tree and the gear were made
  // for it; Elemental Focus and Shock); one that would have been taken leaves the ailment in blockedAil, and the build
  // creator goes over its build again without counting it, keeping the one that deals more (surprise)
  let blockedAil = new Set();
  // a support's family once per skill (ClientStrings ItemDescriptionSupportGem), and as many copies of it on the build's
  // skills as its level allows (KalguuranSupportGemLimitPerLevel: 6 from level 80; poe.ninja, Ice Shot Deadeyes: Elemental
  // Armament II on 5 of their skills): n on the build's skills but g's
  const fullUp = (z, g, n) => z.gems.reduce((k, o) => k + (o === g ? 0 : o.supports.filter(x => x === n).length), 0) >= ((SK.support_copies || []).filter(([l]) => l <= (z.level || 1)).at(-1)?.[1] ?? 1);
  async function supportsFor(z, g, me, by) {
    const s0 = skill({ ...g, supports: [] }, z, ctx.sumOf(z)), keepAil = Object.entries(AIL_STATE).filter(([a, [el]]) => s0.hits?.[el]?.[1] > 0 && !s0.ail?.never?.[a] && (!ailKeep || ailKeep.has(a))).map(([a]) => a);
    const stopsAil = L => { const N = keepAil.length ? skill({ ...g, supports: L }, z, ctx.sumOf(z)).ail?.never || {} : {}; return keepAil.filter(a => N[a]); };
    const sum = ctx.sumOf(z), r = await bestSupports({ b: z, g, sum, rate: by || (x => balOf(z, sum, x)), sockets: 1, stop: () => me.stop, tick: breath });
    if (r.error) return;
    const types = typeSets(g.name, metaAdds(z, g)), names = [], fam = new Set();
    const fits = now => now.every(n => fitsGem(GEM[n], types.map(ts => new Set([...ts, ...now.flatMap(m => m === n ? [] : GEM[m].adds || [])]))));
    while (names.length < g.sockets) {
      const val = by || (x => balOf(z, sum, x));
      let now = val({ ...g, supports: names }), top = null, off = null;
      for (const { name } of r.singles) {
        const s = GEM[name], c = colour(s);
        if (fullUp(z, g, name) || fam.has(name) || s.family.some(f => fam.has(f)) || r.cap && c && r.cap[c] < 1 || !fits([...names, name])) continue;
        const y = val({ ...g, supports: [...names, name] }); if (!above(y, now)) continue;
        const x = stopsAil([...names, name]); if (x.length) { if (!off || above(y, off.y)) off = { y, x }; } else { now = y; top = name; }
      }
      if (off && above(off.y, now)) off.x.forEach(a => blockedAil.add(a));   // it would have been taken
      if (!top) break;
      const c = colour(GEM[top]); names.push(top); fam.add(top); GEM[top].family.forEach(f => fam.add(f)); if (r.cap && c) r.cap[c]--;
    }
    g.supports = names; g.sockets = Math.max(2, names.length);
  }
  // the build creator (its own tab, ctx.maker) does the same for the skills the player lists (want.names, in order) and the
  // class or ascendancy picked (want.pick: '' the class that suits them, as Surprise me!; 'class:<class>' the best of its
  // ascendancies; else an ascendancy's name). The weapon is the kind all of them can be used with that deals damage to
  // the most of them, the most; the searches raise Balanced of every one that deals damage, weighted the same (geo)
  const geo = L => L.length === 1 ? L[0] : L.some(v => !(v > 0)) ? 0 : L.reduce((p, v) => p * v, 1) ** (1 / L.length);
  async function surprise(me, veil, want = null) {
    veil.say(want ? t('Picking a weapon and a class…') : t('Picking a class, a skill and a weapon…'));
    // the skills, and the weapon of their kinds that deals damage to the most of them, the most (on a class start: no tree yet)
    let gs = null, shields = null, weapon = null, D = [];
    ailKeep = null; stateMemo.clear(); blockedAil = new Set();
    const why = { weapons: [], ascs: [], buffs: [], curses: [], partners: [], metas: [], herd: want?.herd, gains: want?.gains && [want.gains] };   // what each choice was made from, for explain()
    const tries = want ? [want.names] : [...SKILLS, ...HERDS].map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => [x[1].name]);
    for (const names of tries) {
      const A = names.map(armsFor).filter(Boolean); if (!A.length) continue;
      const sh = [...new Set(A.flatMap(a => a.shields || []))], W = [...new Map(A.flatMap(a => a.weapons).map(w => [w.name, w])).values()];
      const hs = names.map(n => ({ ...madeOf(n), ...want?.subs?.[n] && (want.subs[n] === '*' ? { all: true } : { sub: want.subs[n] }) })), b = { ...ctx.blank(), level: LEVEL, gems: hs };   // sub: the one of its skills the build is made for (optimize.js damage)
      let top = null; const kinds = new Map();   // each kind of weapon at its best
      for (const w of W.length ? W : [null]) {
        b.items = armed(w, sh.length ? sh : null);
        if (!hs.every(h => usable(b, h.name))) continue;
        const d = hs.map(h => dps(b, h)), n = d.filter(v => v > 0).length, v = geo(d.filter(v => v > 0));
        if (w && n && (!kinds.has(w.class) || n > kinds.get(w.class).n || n === kinds.get(w.class).n && v > kinds.get(w.class).v)) kinds.set(w.class, { n, v });
        if (n && (!top || n > top.n || n === top.n && v > top.v)) top = { n, v, w, d };
      }
      if (top) { gs = hs; shields = sh.length ? sh : null; weapon = top.w; D = hs.filter((_, i) => top.d[i] > 0); why.weapons = [...kinds].sort((p, q) => q[1].n - p[1].n || q[1].v - p[1].v); break; }
      await breath();
    }
    if (!gs) return null;
    PK = room();
    const RS = D.find(h => h.name === RAGE), HERD = !!RS || D.some(h => manyOf(h) || isPack(h.name));   // made for persistent minions
    // Ravenous Swarm, one at a time and beside other minions in its players' builds (43% with Pain Offering, 38% Skeletal Warriors, 36%
    // Storm Mages): with the persistent minion that deals the most per Spirit from the start. Alone, a spell for the packs and the
    // gear for minions, it cleared none of the maps; with Skeletal Storm Mages, all of them in 57 s and no death. And one whose
    // minions come from corpses (Unearth, Raise Zombie), which a boss leaves none of: Unearth killed it in none of 72 maps
    if (!HERD && gs.length === 1 && (gs[0].name === 'Ravenous Swarm' || ['CreatesMinion', 'TargetsDestructibleCorpses'].every(k => GEM[gs[0].name].types?.includes(k)))) { const z = { ...ctx.blank(), level: LEVEL, items: armed(weapon, shields) };
      const M = HERDS.filter(manyOf).map(x => { const h = gemOf(x.name), y = { ...z, gems: [h] }; return [(dps(y, h) || 0) / (reservation(h, {}, y) || Infinity), x.name]; }).sort((p, q) => q[0] - p[0])[0];
      return surprise(me, veil, { ...want, names: [gs[0].name, M[1]], herd: [M[1]] }); }
    // Raging Spirits: with the fire spell that keeps the most of them up, of those picked if there is one, else of all
    // (one a second as good: the most damage)
    rager = null;
    if (RS) { const lights = h => { const G = GEM[h.name]; return G.types?.includes('Spell') && G.tags?.includes('fire') && !G.types.some(k => /^(Persistent|Channel|TargetsDestructibleCorpses|SkillConsumes.*)$/.test(k)) && dps({ ...z, gems: [h] }, h) > 0; },
        z = { ...ctx.blank(), level: LEVEL, items: armed(weapon, shields) }, own = gs.filter(lights);
      const C = (own.length ? own : SKILLS.map(x => gemOf(x.name)).filter(h => lights(h) && usable(z, h.name))).map(h => { rager = h.name; const y = { ...z, gems: [RS, h] }; return [ragers(y, {}), dps(y, h), h]; }).sort((p, q) => q[0] - p[0] || q[1] - p[1])[0];
      rager = C?.[2].name || null; if (C && !own.length) gs = [...gs, C[2]]; D = D.filter(h => h.name !== rager); }
    if (D.length > 1) D = D.filter(h => h.name !== 'Rhoa Mount');   // to ride with the others, not for its own damage
    let rest = null;   // beside Raging Spirits, the persistent minion that fills the Spirit left
    // the test with as many of them as the Spirit holds
    const crowd = () => rest ? [...D, rest] : D, play = (z, ...a) => { fill(z, crowd()); try { return ctx.trial?.(z, ...a) || null; } finally { for (const h of crowd()) delete h.count; if (team.length) z.gems = z.gems.filter(h => !team.some(x => x.h === h)); } };
    { const p = D.find(h => isPack(h.name)); team = p ? teamOf({ ...ctx.blank(), level: LEVEL, gems: [p], items: armed(weapon, null) }, p) : []; }
    // walk: the share of the test map's time spent walking, once measured: a faster character clears that much of it faster
    let walk = 0;
    let guard = 0, bout = null;   // the toughness' extra weight, for a build that dies in the test, and that test: the hits it took, the seconds its boss lasted, the skills used
    // the share of their uses its mana pays in the boss' time: all of it at first, then what is regenerated and leeched from
    // one enemy (Eviscerate made tougher lost a quarter of its mana and most of its regeneration: 243 uses unpaid a run, not 13)
    const paid = (z, sum) => geo(bout.used.map(h => { const c = character(z, sum), m = manaOf(z, sum, h, skill(h, z, sum), c), one = GEM[h.name]?.tags?.includes('area') ? m.leech / PACK : m.leech;
      return m.spend > 0 ? Math.min(1, ((c.mana || 0) / bout.secs + m.regen + one) / m.spend) : 1; }));
    const g = D[0], all = (z, sum = ctx.sumOf(z)) => geo(D.map(h => worth(z, sum, h))) * (guard ? toughness(character(z, sum), sum, skill(g, z, sum), bout.hits) ** guard * paid(z, sum) : 1) * metOf(z, sum) * Math.max(.1, 1 + (sum['base_movement_velocity_+%'] || 0) / 100) ** walk, F = z => all(z);
    // a partner is used as the skills are, between their uses: an attack for attacks, a spell for spells (no Comet cast
    // between the sword's slashes)
    const kindOf = n => ['Attack', 'Spell'].find(k => (GEM[n]?.types || []).includes(k)), alike = n => D.some(h => kindOf(h.name) === kindOf(n));
    // the class: its start among the skills' and the weapon's attributes; then its ascendancy, by what its notables give
    const need = Object.fromEntries(['str', 'dex', 'int'].map(k => [k, D.reduce((s, h) => s + (GEM[h.name].attr?.[k] || 0) / 100, 0) / D.length + (weapon?.req?.[k] ? weapon.req[k] / Object.values(weapon.req).reduce((s, n) => s + n, 0) : 0)]));
    // a skill the weapons in hand cannot use, from weapon set II, as players do (the game swaps to its set for it): the
    // weapon there if it can use it, else of the kinds it is used with the one whose requirements are closest to the
    // skills' attributes (a white base: it gives the skill only). { h: its gem, sw: set II } or null
    const viaSet = (z, name) => { if (usable(z, name)) return { h: gemOf(name) };
      const W = SK.skills[name]?.weapons || [], A = !z.swap?.weapon && armsFor(name), c = x => closeness({ attrs: x.req || {} }, need);
      const sw = z.swap?.weapon ? W.some(k => ['weapon', 'offhand'].some(s => classOf(z.swap[s]) === k)) && z.swap
        : A?.weapons.length && armed([...A.weapons].sort((p, q) => c(q) - c(p) || q.level - p.level)[0], A.shields);
      return sw ? { h: { ...gemOf(name), wset: 2 }, sw } : null; };
    // what a partner (viaSet) causes; with set II, a fresh sum (calc.js keeps set II's sum by the one given)
    const causedVia = (z, sum, V) => { const y = V.sw ? { ...z, swap: V.sw } : z; return causedBy(y, V.sw ? ctx.sumOf(y) : sum, V.h); };
    // a partner of set II taken: the skills of the weapons in hand used with set I (the game's "Used with weapon set")
    // every skill but the persistent ones: a spell with no set of its own was cast with what the last one had left in hand (Tornado
    // with the crossbow of set II's Oil Grenade, none of its staff's damage)
    const setsOf = z => { if (z.swap) for (const h of z.gems) if (!h.wset && !(GEM[h.name]?.types || []).includes('Persistent')) h.wset = 1; };
    const takeSet = (z, P) => { if (!P.sw) return; z.swap = P.sw; setsOf(z); };
    const pick = want?.pick || '';
    let cands;
    if (pick) cands = ctx.ascs.filter(a => pick.startsWith('class:') ? a.class === pick.slice(6) : a.name === pick);
    else {
      const classes = [...new Set(ctx.ascs.map(a => a.class))].map(c => [closeness(ctx.ascs.find(a => a.class === c), need), c]).sort((p, q) => q[0] - p[0]);
      const near = new Set(classes.filter(([x]) => x >= classes[0][0] - .05).map(([, c]) => c));
      cands = ctx.ascs.filter(a => near.has(a.class));
    }
    let b = null, bv = -Infinity;
    // a pack of companions: with the sceptre and the gloves it will hold (twinOf) and an idol in each socket, so Idolatry's
    // damage per idol and The Natural Order's Unique Beasts are weighed (poe.ninja: 87% and all of them)
    const idol = team.length && Object.values(SOCKETABLES).find(x => x.kind === 'Idol')?.name, W0 = armed(weapon, shields);
    for (const a of cands) {
      const y = { ...ctx.blank(), asc: a.name, level: LEVEL, gems: gs, items: idol && W0.weapon ? { weapon: { ...W0.weapon, socketed: Array(8).fill(idol) }, offhand: newItem("Sylvan's Effigy"), gloves: newItem('Treefingers') } : W0 };
      await ctx.ascBest(y, [F, z => dps(z, g), z => score('tough', z, ctx.sumOf(z)) || 0, z => score('pool', z, ctx.sumOf(z)) || 0, z => score('spirit', z, ctx.sumOf(z)) || 0], breath);
      const v = F(y); why.ascs.push([a, v]); if (v > bv) { bv = v; b = y; }
      if (me.stop) return null;
    }
    if (!b || !(bv > 0)) return null;
    b.items = W0;
    // the armour of the skills' attributes, plain, so the tree search weighs the passives that raise its defence (a player
    // picks it first: energy shield for an Intelligence caster, evasion for a Dexterity archer; with none, only the life of
    // Strength counted and every build went into Strength armour); the gear is chosen after among all it can wear
    // (ponytail: the bases closest to the skills' attributes, not each kind of armour tried with a tree of its own)
    for (const s of ['body', 'helmet', 'gloves', 'boots']) { const L = tops(wearable(s)), c = x => closeness({ attrs: x.req || {} }, need), m = Math.max(...L.map(c));
      const x = L.filter(x => c(x) >= m - 1e-9).sort((p, q) => q.level - p.level)[0]; if (x) b.items = { ...b.items, [s]: newItem(x.name) }; }
    // a rare jewel for the skills (of the bases without a radius, the one whose modifiers raise Balanced the most, its
    // stats added to the class start's) in every jewel socket of the tree, so the tree search weighs each socket with it
    const s0 = ctx.sumOf(b), J = { v: -Infinity };
    for (const x of JEWELS) {
      const y = { items: { j: newItem(x.name) } }, fj = () => all(b, plusOf(s0, statsOf(y.items.j)));
      await mods(y, 'j', fj, 2); const v = fj(); if (v > J.v) Object.assign(J, { v, it: y.items.j });
    }
    if (J.it) b.items = { ...b.items, ...Object.fromEntries(SOCKETS.map(id => ['jewel:' + id, J.it])) };
    // a partner first: of the states a skill can cause (causedBy) that the skills do not, the one whose passives would give
    // them the most (each passive by what it adds with the state held over what it adds without; its 10 best), and a skill
    // that causes it, so the tree search counts the state (ponytail: the passives alone, not their paths or each other)
    const held0 = new Set(D.flatMap(h => causedBy(b, s0, h))), base0 = all(b, s0), pot = new Map();
    for (const [k, re] of Object.entries(STATE_RE)) {
      if (held0.has('enemy:' + k)) continue;
      const bx = { ...b, conds: { ...b.conds, ['enemy:' + k]: true } }, bx0 = all(bx, s0);
      const d = treeBy(k).map(n => { const s = plusOf(s0, n.stats); return all(bx, s) - bx0 - (all(b, s) - base0); }).filter(x => x > 1e-9 * base0).sort((p, q) => q - p);
      if (d.length) pot.set('enemy:' + k, d.slice(0, 10).reduce((t, x) => t + x, 0));
      await breath(); if (me.stop) return null;
    }
    const best = [...pot].sort((p, q) => q[1] - p[1])[0];
    if (best) {
      const P = SKILLS.filter(x => !gs.some(h => h.name === x.name) && alike(x.name)).map(x => viaSet(b, x.name)).filter(Boolean)
        .map(V => [V, causedVia(b, s0, V)]).filter(([, K]) => K.includes(best[0]))
        .map(([V, K]) => [V, K.filter(k => pot.has(k))]).sort((p, q) => q[1].length - p[1].length || !q[0].sw - !p[0].sw)[0];
      if (P) { const { h } = P[0]; takeSet(b, P[0]); b.gems = [...b.gems, h]; b.conds = { ...b.conds, ...Object.fromEntries(P[1].map(k => [k, true])) }; why.partners.push([h.name, P[1]]); }
    }
    // Ready Stance: with a skill of theirs used from it (its parts), the skill that enters it that raises the build the
    // most, if one does, counted as having used a skill from it recently (the tree's Readied Stance Damage)
    if (D.some(h => readiedOf(h, skill(h, b, s0)).length)) {
      let top = null, tv = all(b, s0);
      for (const x of ENTERS) {
        if (!usable(b, x.name) || !alike(x.name) || gs.some(h => h.name === x.name)) continue;
        const y = { ...b, gems: [...b.gems, gemOf(x.name)], stance: x.name, conds: { ...b.conds, ReadiedRecently: true } }, v = all(y, s0);
        if (above(v, tv)) { tv = v; top = y; }
        await breath(); if (me.stop) return null;
      }
      if (top) Object.assign(b, { gems: top.gems, stance: top.stance, conds: top.conds });
    }
    // the passive tree: each step walks to the 80 useful passives that give the most per point (all of them took about
    // three times as long for the same tree or a worse one, on Hexblast and Toxic Growth)
    // then the gear; with the build made, the elemental ailments counted that its hits do not keep on the enemy at least
    // half the time (calc.js ailUptime; note: the planner's half, at the finished build's damage: Ignite from a 3% chance a
    // hit) are no longer counted, and the tree and the gear are made again without them, once
    // dual wielding (the game's: the hands alternate, each use with one weapon): the weapon twice, the same in both hands, when
    // no shield is needed and its kind can be held in each (maces, swords, axes, daggers; the two-handed ones with Giant's
    // Blood). With one that raises the build, the tree is made again weighing each sum by the better of one weapon and two
    // (the second weapon's stats added; two-handed: only with Giant's Blood), once
    const bare = ({ weapon, offhand, ...rest }) => rest;
    // a weapon whose requirements the character does not meet with what it has without the weapons (items.js needOf, haveFor)
    // the attributes a weapon lacks for its requirements, the other gear's counted (not its own: the game's rule), by attribute
    const lackOf = (z, slot) => { const it = z.items[slot], out = {}; if (!baseOf(it)) return out; const { [slot]: _, ...rest } = z.items, A = attrsOf(ctx.sumOf({ ...z, items: rest }), z.asc);
      for (const [k, n] of Object.entries(itemNeeds(A, it))) { const d = n - haveFor(A, k, it); if (d > 0) out[k] = d; } return out; };
    // what set I's weapons lack, and set II's (in hand, the rest of the gear the same)
    const lacks = z => [z, ...z.swap?.weapon ? [{ ...z, items: { ...bare(z.items), ...z.swap } }] : []].flatMap(y => ['weapon', 'offhand'].map(k => lackOf(y, k)));
    const lack = z => lacks(z).reduce((t, o) => t + Object.values(o).reduce((a, d) => a + d, 0), 0);
    const heavy = (z, slot) => Object.keys(lackOf(z, slot)).length > 0;
    // the weapons' requirements made up for by the gear, as a player would: one attribute modifier at a time where it takes
    // the most of what is lacking, and of those where it lowers the build the least (withMod: never on a unique)
    async function meetReqs(z) {
      for (let i = 0; i < 16 && lack(z) > 0; i++) {
        const need = Object.keys(Object.assign({}, ...lacks(z))), keep = z.items; let top = null, tv = [-lack(z), Infinity];
        for (const slot of ['amulet', 'ring1', 'ring2', 'belt', 'helmet', 'gloves', 'boots', 'body']) for (const k of need)
          for (const it of withMod(keep[slot], bestMod(z, slot, () => attributes(ctx.sumOf(z), z.asc)[k] || 0, k))) {
            z.items = { ...keep, [slot]: it }; const v = [-lack(z), roomOf(z) >= 0 ? F(z) : -Infinity];
            if (v[0] > tv[0] || v[0] === tv[0] && v[1] > tv[1]) { tv = v; top = z.items; } }
        z.items = top || keep; if (!top) break; await breath();
      }
      await turnAttrs(z);
    }
    async function turnAttrs(z) {
      // still lacking: attribute passives turned to what lacks, the one that lowers the build the least each time, as a player does
      // (Eviscerate's second two-handed sword, 60% more Balanced, was dropped for 30 Strength, which the resistances had taken the
      // place of on the gear, with 18 passives giving Intelligence)
      const was = z.attrs, l0 = lack(z);
      while (lack(z) > 0) {
        const lacking = Object.keys(Object.assign({}, ...lacks(z))), from = Object.fromEntries(z.nodes.filter(id => ctx.N[id].type === 'attribute' && z.attrs?.[id] && !lacking.includes(z.attrs[id])).map(id => [z.attrs[id], id]));
        const now = lack(z), C = Object.values(from).flatMap(id => lacking.map(k => { const attrs = { ...z.attrs, [id]: k }, y = { ...z, attrs }; return lack(y) < now ? [F(y), attrs] : null; })).filter(Boolean).sort((p, q) => q[0] - p[0]);
        if (!C.length) { if (lack(z) >= l0) z.attrs = was; break; }
        z.attrs = C[0][1]; await breath();
      }
    }
    // what `short` says z lacks made up for by the gear one modifier at a time (of `want`, [what it is, what a modifier gives
    // of it]): of those that take close to the most of it, the one that lowers Balanced the least. ponytail: armour,
    // jewellery and the weapon only, not the jewels
    async function makeUp(z, slots, short, want, ok = () => true) {
      for (let i = 0; i < 24 && short(z) > 1e-6; i++) {
        const l0 = short(z), keep = z.items, C = [];
        for (const slot of slots) for (const [k, of] of want(z))
          for (const it of withMod(keep[slot], bestMod(z, slot, of, k))) {
            z.items = { ...keep, [slot]: it }; const d = l0 - short(z); if (d > 1e-6 && ok(z)) C.push([d, roomOf(z) >= 0 && lack(z) <= 0 ? F(z) : -Infinity, z.items]); }
        z.items = keep; if (!C.length) return;
        const m = Math.max(...C.map(c => c[0])); z.items = C.filter(c => c[0] >= m * .75).sort((p, q) => q[1] - p[1])[0][2]; await breath();
      }
    }
    const WORN = ['ring1', 'ring2', 'amulet', 'belt', 'boots', 'gloves', 'helmet', 'body'];
    // the resistances (resShort)
    const meetRes = async z => { await makeUp(z, WORN, resLack, () => Object.keys(resShort(z)).map(k => ['res:' + k, () => character(z, ctx.sumOf(z)).res?.[k]?.capped || 0])); await turnAttrs(z); };
    // the mana (or life) a second the skills lack (Mana Leech on the rings and the gloves for Whirling Blades: 2 of them
    // cover it for a tenth of Balanced), never at the cost of the requirements, the resistances, the Spirit or the
    // movement speed
    const meetMana = async z => { const gaps = (y, s = ctx.sumOf(y)) => D.map(h => gapOf(manaOf(y, s, h))), fast = y => ctx.sumOf(y)['base_movement_velocity_+%'] || 0, e0 = resLack(z), m0 = fast(z);
      await makeUp(z, [...WORN, 'weapon'], y => gaps(y).reduce((t, v) => t + Math.max(0, v), 0), () => [['mana:' + D.map(h => h.name), () => -gaps(z).reduce((t, v) => t + v, 0)]], y => resLack(y) <= e0 && lack(y) <= 0 && roomOf(y) >= 0 && fast(y) >= m0); };
    // the attributes z's gear gives besides the weapons (the tree's guess at what it will give again)
    const gearOf = z => { const a = attributes(ctx.sumOf(z), z.asc), o = attributes(ctx.sumOf({ ...z, items: { weapon: z.items.weapon } }), z.asc);
      return Object.fromEntries(Object.keys(a).map(k => [k, (a[k] || 0) - (o[k] || 0)])); };
    // a pack of companions: Sylvan's Effigy (any number of companions, an Azmerian Wolf, much Spirit) beside the two-handed
    // weapon Treefingers holds in one hand, as players do (poe.ninja, Wolf Pack Spirit Walkers: 87% and 84%)
    const PACK_ = D.some(h => isPack(h.name)), kin = z => z.items.offhand?.unique === "Sylvan's Effigy";
    const twinOf = z => { const c = classOf(z.items.weapon) || ''; if (PACK_) return kin(z) || !c.startsWith('Two Hand') ? null : { z: { ...z, items: { ...z.items, offhand: newItem("Sylvan's Effigy"), gloves: newItem('Treefingers') } }, kin: true }; return shields || !/^(One Hand (Maces|Swords|Axes)|Daggers|Two Hand (Maces|Swords|Axes))$/.test(c) ? null
      : { z: { ...z, items: { ...z.items, offhand: structuredClone(z.items.weapon) } }, giant: c.startsWith('Two Hand') }; };
    const minusOf = (a, o) => Object.fromEntries(Object.keys(a).filter(k => typeof a[k] === 'number' && a[k] !== (o[k] || 0)).map(k => [k, a[k] - (o[k] || 0)]));
    let T = null, twinTried = false;
    // the tree weighs two weapons by the share of their requirements it meets with the gear's attributes of the pass before
    // (ponytail: a guide for the search so the attribute passives go where they are needed; the real requirement is met or the
    // second weapon undone after, meetReqs)
    const tw = s => { const v = all(b, s); if (!T || T.giant && !s.keystone_giants_blood) return v;
      const vt = all(T.z, plusOf(s, T.add)), it = T.z.items.weapon, A = attrsOf(T.kin ? plusOf(s, T.add) : s, b.asc); if (!(vt > v)) return v;
      let need = 0, miss = 0; for (const [k, d] of Object.entries(itemNeeds(A, it))) { need += d; miss += Math.max(0, d - haveFor(A, k, it) - (T.G[k] || 0)); }
      return v + (vt - v) * Math.max(0, 1 - miss / (need || 1)); };
    let z; const f = () => F(z);
    // as a player finishes the gear: each armour piece, martial weapon and flask at 20% quality (Armourer's Scrap,
    // Whetstone, Glassblower's Bauble; note: the game's normal most, as the gems'), and the Augment sockets an Artificer's Orb
    // gives (2 in a body armour or a two-handed weapon, else 1; note: poe2wiki, no table has the number; corruption's
    // and Exceptional bases' extra ones left out), each with the rune, soul core or idol of its class and level that
    // raises Balanced the most, a limited one ("Limited to: 1") only while it is under its limit; again for each
    // piece made anew later (tune), which comes without them
    const socketed = () => Object.entries(z.items).filter(([k]) => !k.startsWith('jewel:')).flatMap(([, i]) => i?.socketed || []);
    const underLimit = x => { const [n, gr] = x.limit || []; return !n || socketed().filter(m => gr ? SOCKETABLES[m]?.limit?.[1] === gr : m === x.name).length < n; };
    const finish = async () => { for (const [k, it0] of Object.entries(z.items)) {
      const x = !k.startsWith('jewel:') && it0 && baseOf(it0); if (!x) continue;
      const it = { ...it0 }; if (x.armour || x.weapon || /Flask/.test(x.class)) it.quality = Math.max(it.quality || 0, 20);
      const C = Object.values(SOCKETABLES).filter(y => y.level <= LEVEL && y.by.some(r => r[0].includes(x.class)));
      const n = C.length ? Math.max(it.socketed?.length || 0, x.class === 'Body Armours' || x.tags.includes('twohand') ? 2 : 1) : 0;
      if (n) it.socketed = [...it.socketed || [], ...Array(n - (it.socketed?.length || 0)).fill('')];
      z.items = { ...z.items, [k]: it };
      for (let i = 0; i < n; i++) { if (it.socketed[i]) continue; let top = '', tv = f();
        for (const y of C) { if (!underLimit(y)) continue; it.socketed[i] = y.name; const v = f(); if (above(v, tv)) { tv = v; top = y.name; } }
        it.socketed[i] = top; await breath(); if (me.stop) return; }
    } };
    for (let pass = 0; ; pass++) {
    const r = await optimizeTree({ tree: ctx.tree, b, cls: ctx.clsOf(b.asc), base: T?.base || s0, root: ctx.rootOf(b), extra: ctx.splitRoots(b), jewels: ctx.jewels(b), f: tw, points: POINTS + pointsOf(b), pref: colour(GEM[g.name]) || 'str', stop: () => me.stop, top: 80,
      tick: p => { veil.say(t('{0} of {1} points placed…', p.spent, POINTS + pointsOf(b))); return breath(); } });
    if (me.stop) return null;
    z = withPath(b, r, false); z.level = LEVEL; z.gems = [...gs, ...b.gems.filter(h => h.name === b.stance || why.partners.some(([n]) => n === h.name))];
    const taken = new Set(ctx.sockets(z));   // the jewels of the sockets the tree did not take go
    z.items = Object.fromEntries(Object.entries(z.items).filter(([k]) => !k.startsWith('jewel:') || taken.has(k.slice(6))));
    // the gear, for what the tree's attributes can wear
    veil.say(t('Picking the supports and the gear…'));
    const A = attrsOf(ctx.sumOf({ ...z, items: bare(z.items) }), z.asc), cls = classOf(z.items.weapon);   // without the weapons' own attributes: the game does not count an item's for itself
    const planned = T?.giant && ctx.sumOf(z).keystone_giants_blood;   // two two-handed weapons the tree took Giant's Blood for: their requirements met later
    const Aw = planned ? null : T?.kin ? { ...A, giant: true, ...Object.fromEntries(Object.entries(T.G).map(([k, n]) => [k, (A[k] || 0) + n])) } : A; if (cls) await dress(z, 'weapon', (L => { const M = HERD ? L.filter(x => x.grants?.some(n => GEM[n]?.types?.includes('CreatesMinion'))) : []; return M.length ? M : L; })(tops(wearable('weapon', Aw).filter(x => x.class === cls))), f, Aw);   // for minions a sceptre that grants more of them (Rattling Sceptre's Skeletal Warriors), as players hold
    if (z.items.weapon && !T?.kin) await dress(z, 'offhand', offsFor(z.items.weapon, shields, A), f, A);
    { const W = twinOf(z); if (W && !(W.kin && !T) && (!W.giant || ctx.sumOf(z).keystone_giants_blood) && (planned || canWear(baseOf(z.items.weapon), A, z.items.weapon)) && (T || above(F(W.z), F(z)))) z.items = W.z.items; }   // the weapon in both hands when it raises the build, or the tree was made for it
    for (const s of ['body', 'helmet', 'gloves', 'boots']) { if (s === 'gloves' && kin(z)) continue; await dress(z, s, tops(wearable(s, A)), f, A); if (me.stop) return null; }
    for (const s of ['amulet', 'ring1', 'ring2', 'belt']) { await dress(z, s, wearable(s), f); if (me.stop) return null; }
    // flasks: the base of the highest level, magic with the prefix and the suffix that let it recover the most over a full
    // flask's charges (flaskOf: amount × uses, less what it takes from the other resource, one point for one: Sapping's),
    // then a unique of its kind in its place when it raises the build
    for (const s of ['flask1', 'flask2']) { const L = wearable(s), m = Math.max(...L.map(x => x.level)); z.items = { ...z.items, [s]: newItem(L.find(x => x.level === m).name) };
      await mods(z, s, () => { const x = flaskOf(z.items[s], ctx.sumOf(z)); return x ? x.amount * Math.floor(x.max / x.per) * (1 - x.cost / 100) : 0; }, 1);
      uniqueIn(z, s, L, f); if (me.stop) return null; }
    await finish(); if (me.stop) return null;
    // each jewel's modifiers again in its own socket, for the build as it is now (what the gear gives already counts less)
    for (const k of Object.keys(z.items).filter(k => k.startsWith('jewel:'))) { z.items = { ...z.items, [k]: newItem(z.items[k].base) }; await mods(z, k, f, 2); if (me.stop) return null; }
    if (!(dps(z, g) > 0)) return null;
    // what the Simulator's test map shows of the build, its supports picked for the run only: how much of it is walking and,
    // for an ailment its hits inflict, the share of them on enemies that have it (the mean of its packs' and its boss's).
    // The planner's estimate, one enemy of its level hit for as long as the ailment lasts, had Ice Shot's enemies always
    // Ignited: none of 467 hits found one so, and the tree had taken 35% more damage against Burning enemies
    let seen = null;
    if (!pass && ctx.trial) {
      const sup = D.map(h => [h.supports, h.sockets]);
      for (const h of D) { await supportsFor(z, h, me); if (me.stop) return null; }
      seen = play(z, z.gems.indexOf(g)); D.forEach((h, i) => { [h.supports, h.sockets] = sup[i]; }); blockedAil.clear();
    }
    const share = (h, a) => { const u = seen?.on[h.name]; return u?.n + u?.un > 0 ? ((u[a] || 0) / (u.n || 1) + (u['u' + a] || 0) / (u.un || 1)) / (!!u.n + !!u.un) : null; };
    const sz = ctx.sumOf(z), was = new Set(), now = new Set();
    for (const h of D) { const x = skill(h, z, sz); for (const [a, [el]] of Object.entries(AIL_STATE)) if (x.hits?.[el]?.[1] > 0 && !x.ail?.never?.[a] && (!ailKeep || ailKeep.has(a))) { was.add(a); if ((share(h, a) ?? ailUptime(x, z, a)) >= .5) now.add(a); } }
    // two weapons not held yet that would raise the build (Giant's Blood taken for the test): the tree again, weighing them
    const W = !twinTried && classOf(z.items.offhand) !== classOf(z.items.weapon) && twinOf(z);
    // each with its requirements and resistances made up, as the finished build's (a shield's own resistances won over a second dagger the gear had room to pay for)
    const Z = W && !W.giant ? { ...z } : z; if (Z !== z) for (const y of [W.z, Z]) { await meetReqs(y); await meetRes(y); if (me.stop) return null; }
    const twin = W && above(all(W.z, W.giant ? plusOf(ctx.sumOf(W.z), { keystone_giants_blood: 1 }) : ctx.sumOf(W.z)), F(Z));
    if (twin) { twinTried = true; b = { ...b, items: { ...b.items, weapon: z.items.weapon } }; const bw = { ...b, items: { ...b.items, ...W.kin ? { offhand: W.z.items.offhand, gloves: W.z.items.gloves } : { offhand: structuredClone(z.items.weapon) } } };
      T = { z: bw, giant: W.giant, kin: W.kin, base: ctx.sumOf(b), G: gearOf(z) }; T.add = minusOf(ctx.sumOf(bw), T.base); }
    if (pass > 1 || !twin && (pass || now.size === was.size && !seen?.walk)) break;
    if (seen) walk = seen.walk;
    if (now.size !== was.size) { ailKeep = now; stateMemo.clear(); }
    }
    // no movement skill: the character walks and dodge rolls, and its skills move it as they do
    // the persistent buffs the Spirit holds: one at a time, the one that raises Balanced the most for the Spirit it takes
    // (players spread it over several: Eternal Rage's 100 for 30% more attack damage loses to three of 30); then, for what
    // the calculation cannot weigh, the one that shares the most with the skill (synergy), if it does not lower Balanced
    // Berserk (its life lost a second by Rage) only while the life recovered still pays for it and the skills' life costs (bleeds):
    // Berserk on an Ice Shot Deadeye paying Ice Shot with life (Lifetap) was most of its deaths on the test map
    const bleeds = z => { const sum = ctx.sumOf(z), R = rageOf(z, sum); return !!(R.base && R.berserk) && D.some(h => { const m = manaOf(z, sum, h).life; return m.spend > m.regen + m.leech; }); };
    for (const by of ['value', 'synergy']) for (;;) {
      const sum = ctx.sumOf(z), room = roomOf(z), now = f();
      let top = null, tv = 0;
      for (const x of BUFFS) {
        if (z.gems.some(y => y.name === x.name) || !usable(z, x.name)) continue;
        const h = fitted(z, gemOf(x.name), sum), res = reservation(h, sum, z); if (res > room) continue;
        z.gems.push(h); const y = f(), dry = bleeds(z); z.gems.pop(); if (dry) continue;
        const v = by === 'value' ? above(y, now) ? Math.log(y / now) / Math.max(1, res) : 0 : y >= now * (1 - 1e-9) ? synergy(x, GEM[g.name]) : 0;
        if (v > tv) { tv = v; top = h; }
      }
      if (!top || RS && by === 'synergy') break;   // Raging Spirits: what a buff of yours shares with them does them nothing, and the Spirit is for more minions
      z.gems.push(top); why.buffs.push([top.name, by]); await breath();
    }
    // Spirit from the gear for a buff the Spirit left out: the amulet's or the body armour's "+# to Spirit" (the one of its
    // base that gives the most), in place of a modifier of its kind when it has no room for one; the buff and the Spirit
    // that raise Balanced the most, while one does
    for (;;) {
      let top = null, tv = f();
      for (const x of BUFFS) {
        if (z.gems.some(y => y.name === x.name) || !usable(z, x.name)) continue;
        const keep = z.items; z.gems.push(fitted(z, gemOf(x.name)));
        try { for (const items of spiritRoom(z)) { z.items = items; const v = f(); if (above(v, tv) && !bleeds(z)) { tv = v; top = [z.gems.at(-1), items]; } } } finally { z.gems.pop(); z.items = keep; }
        await breath(); if (me.stop) return null;
      }
      if (!top) break;
      z.gems.push(top[0]); z.items = top[1]; why.buffs.push([top[0].name, 'spirit']);
    }
    // curses, one at a time while the curse limit has room, the one that raises Balanced the most (optimize.js cursedFoe:
    // they lower the Simulator's enemy's resistances and armour; with none, the resistances of the skill window's enemy)
    for (;;) {
      const now = f(); if (z.gems.filter(h => CURSES.some(x => x.name === h.name)).length >= curseLimit(ctx.sumOf(z))) break;
      let top = null, tv = now;
      for (const x of CURSES) {
        if (z.gems.some(y => y.name === x.name) || !usable(z, x.name)) continue;
        const h = fitted(z, gemOf(x.name)); z.gems.push(h); const y = f(); z.gems.pop();
        if (above(y, tv)) { tv = y; top = h; }
      }
      if (!top) break;
      z.gems.push(top); why.curses.push(top.name); await breath();
    }
    // against it too: a meta gem the Spirit holds and a spell in it, triggered by what the skills do (Cast on Critical and
    // their Critical Hits, Elemental Invocation and their Shocks and Ignites): the pair that raises Balanced the most
    if (foe() && !me.stop) {
      const sum = ctx.sumOf(z), room = roomOf(z); let top = null, tv = f();
      for (const m of METAS) {
        if (z.gems.some(y => y.name === m.name) || !usable(z, m.name)) continue;
        const hm = gemOf(m.name); if (reservation(hm, sum, z) > room) continue;
        for (const x of TRIGGERABLE) {
          if (z.gems.some(y => y.name === x.name) || !usable(z, x.name)) continue;
          const hx = { ...gemOf(x.name), meta: m.name }; z.gems.push(hm, hx);
          const y = usedBy(z, z.gems.length - 1) === hm ? f() : 0; z.gems.splice(-2);
          if (above(y, tv)) { tv = y; top = [hm, hx]; }
        }
        await breath(); if (me.stop) return null;
      }
      if (top) { z.gems.push(...top); why.metas.push([top[0].name, top[1].name]); }
    }
    // partners: a skill that causes a state the build counts on (the Conditions of its skills, supports and passives:
    // calc.js condsIn; what its skills and the parts of each use consume or deal more against: optimize.js stateMore) and its skills do not cause
    // themselves, counted as held with it; the one that raises Balanced the most, one at a time (a second for another
    // state; against the Simulator's enemy, Exposure, which lowers its resistances: optimize.js cursedFoe). ponytail: before the supports, so a support's consumed state (Biting Frost) waits for one the build has
    for (let n = 0; n < 2 && !me.stop; n++) {
      const sum = ctx.sumOf(z), have = new Set(z.gems.flatMap(h => causedBy(z, sum, h))), want = new Set([...condsIn(z, sum).keys(), 'enemy:Exposed', ...D.flatMap(h => { const s = skill(h, z, sum); return [s, ...perUse(h, s).map(y => y.s)].flatMap(({ ail: A = {} }) => [...Object.keys(A.consume || {}), ...(A.vs || []).map(x => x[0])]).concat(subsOf(h, s).flatMap(y => PART_STATE[y.key] || [])).map(k => 'enemy:' + STATE_COND[k]); })].filter(k => !have.has(k)));
      if (!want.size) break;
      let top = null, tv = f(), tk = [];
      for (const x of SKILLS) {
        if (z.gems.some(y => y.name === x.name) || !alike(x.name)) continue;
        const V = viaSet(z, x.name); if (!V) continue;
        const gives = causedVia(z, sum, V).filter(k => want.has(k));
        if (gives.length) { const was = z.conds, ws = z.swap; z.swap = V.sw || ws; z.gems.push(V.h); z.conds = { ...was, ...Object.fromEntries(gives.map(k => [k, true])) };
          const y = f(); z.gems.pop(); z.conds = was; z.swap = ws; if (above(y, tv)) { tv = y; top = V; tk = gives; } }
        await breath();
      }
      if (!top) break;
      takeSet(z, top); z.gems.push(top.h); z.conds = { ...z.conds, ...Object.fromEntries(tk.map(k => [k, true])) }; why.partners.push([top.h.name, tk]);
    }
    // the minions the weapon grants (ponytail: at gem level 20, as the other skills)
    if (HERD) for (const [n] of grantedSkills(z.items)) if (GEM[n]?.types?.includes('CreatesMinion') && !z.gems.some(h => h.name === n)) z.gems.push(gemOf(n));
    for (const h of D) { await supportsFor(z, h, me); if (me.stop) return null; }   // each skill its own, in the order listed
    // the fire spell that summons Raging Spirits: the supports that keep more of them up, at the highest level whose cost lasts
    if (rager) { const h = z.gems.find(x => x.name === rager); await supportsFor(z, h, me, y => ragers(z, ctx.sumOf(z), undefined, y)); if (me.stop) return null; }
    for (const [x] of team.length ? beside(z, ctx.sumOf(z)) : []) { z.gems.push(x.h); await supportsFor(z, x.h, me, y => dps(z, y)); z.gems.pop(); if (me.stop) return null; }
    // the skills added for the build (the buffs, the partners): their supports by Balanced first; of
    // those that leave it as it is, the ones that raise the skill's own damage the most (a partner that hits harder causes
    // its state sooner), then the planner's other numbers (OTHER), none of them lowered. Within the Spirit (a support can
    // raise what a buff reserves). ponytail: the mana an added skill's supports cost is not weighed (only the listed skills')
    const inPlace = h => {
      const at = x => { const i = z.gems.indexOf(h); z.gems[i] = x; try { return roomOf(z) >= 0 ? [f(), others(z, x), dps(z, x)] : null; } finally { z.gems[i] = h; } }, [, n0 = [], d0 = 0] = at(h) || [];
      return x => { const r = at(x); if (!r) return -Infinity;
        const [v, n, d] = r, gain = n.reduce((s, a, i) => s + (n0[i] ? (a - n0[i]) / Math.abs(n0[i]) : a > 0 ? 1 : 0), 0), low = n.some((a, i) => a < n0[i] - 1e-9 * Math.abs(n0[i]));
        return v * (1 + 1e-4 * Math.min(d0 > 0 ? d / d0 - 1 : 0, 10) + (low ? -1e-7 : 1e-7 * Math.min(gain, 100))); };
    };
    for (const h of z.gems.filter(x => !D.includes(x))) { await supportsFor(z, h, me, inPlace(h)); if (me.stop) return null; }
    // two weapons: the attributes their requirements lack, from the gear; still lacking: one weapon, and Giant's Blood off
    await meetReqs(z); if (me.stop) return null;
    await meetRes(z); if (me.stop) return null;
    if (classOf(z.items.offhand) === classOf(z.items.weapon) && (heavy(z, 'weapon') || heavy(z, 'offhand'))) {
      z.items = { ...z.items }; delete z.items.offhand; if (ctx.sumOf(z).keystone_giants_blood) ctx.setNodes(z, z.nodes.filter(id => !ctx.N[id]?.stats?.keystone_giants_blood)); }
    if (kin(z) && lack(z) > 0) { const { offhand, gloves, ...rest } = z.items; z.items = rest; const Az = attrsOf(ctx.sumOf({ ...z, items: bare(z.items) }), z.asc); await dress(z, 'gloves', tops(wearable('gloves', Az)), f, Az); await finish(); await meetReqs(z); await meetRes(z); if (me.stop) return null; }
    // the mana still short with no support adding to the cost: made up for by the gear (several skills: what all of them lack)
    const fk = () => { const r = roomOf(z), l = lack(z), e = resLack(z); if (r < 0 || l > 0 || e > 0) return -1e12 + r - l - e;   // never at the cost of the Spirit the buffs taken hold or of the weapons' requirements
      const sum = ctx.sumOf(z), ks = D.map(h => kept(z, sum, h)), neg = ks.filter(v => v < 0); return neg.length ? neg.reduce((s, v) => s + v, 0) : geo(ks); }, short = () => fk() < 0;
    if (short()) { uniqueIn(z, 'flask2', wearable('flask2'), fk); await finish(); }   // first a unique mana flask that keeps it up (Lavianga's Spirits): it costs the build no damage
    await meetMana(z); if (me.stop) return null;
    // still short: the supports of the skills that lack it picked again for the mana (Efficiency, a cheaper one)
    for (const h of D) { if (!short()) break; if (kept(z, ctx.sumOf(z), h) < 0) { await supportsFor(z, h, me, x => kept(z, ctx.sumOf(z), x)); if (me.stop) return null; } }
    // a buff the gear made up again for the mana left without its Spirit counts nothing: out, the last added first
    for (const [n] of [...why.buffs].reverse()) { if (roomOf(z) >= 0) break; z.gems = z.gems.filter(h => h.name !== n); why.buffs = why.buffs.filter(x => x[0] !== n); }
    // the unique jewels, each in the socket where it raises Balanced the most over the rare jewel there (Prism of Belief
    // for the skill; one of each). Split Personality apart: what it is worth is the passives it saves (splitFor)
    for (const id of ctx.sockets(z)) { const slot = 'jewel:' + id; let top = null, tv = f();
      for (const name of JEWEL_UNIQUES) { if (name === 'Split Personality' || !allowed(name) || Object.values(z.items).some(it => it?.unique === name)) continue;
        const keep = z.items; z.items = { ...keep, [slot]: pickSkill(newItem(name), GEM[g.name]?.specific || 0) }; fillDrawn(z, slot, f); const it = z.items[slot], v = f(); z.items = keep; if (above(v, tv)) { tv = v; top = it; } }
      if (top) z.items = { ...z.items, [slot]: top }; await breath(); if (me.stop) return null; }
    // the tree's ways again, as a player tidies one: its notables, keystones and jewel sockets kept and joined again by the
    // shortest ways from the class start (and the starts Split Personality opens), each time the one nearest to what is
    // joined already; null when that is not shorter. ponytail: the shortest-path heuristic, not a proven shortest tree
    const ROOTS = new Set(ctx.tree.class_roots.map(String));
    const reroute = y => {
      const N = ctx.N, root = ctx.rootOf(y), got = new Set([root, ...ctx.splitRoots(y)]), out = [root], has = new Set([...y.nodes, ...y.ascNodes || []]);
      const left = new Set(y.nodes.filter(id => !got.has(id) && ['notable', 'keystone', 'jewel'].includes(N[id].type)));
      const walk = id => { const n = N[id]; return n && !n.ascendancy && !n.granted && !ROOTS.has(id) && (n.needs || []).every(x => has.has(x)); };
      while (left.size) {
        const prev = new Map([...got].map(u => [u, null])), q = [...got]; let hit = null;
        for (let i = 0; i < q.length && !hit; i++) for (const w of N[q[i]].links.map(String)) if (!prev.has(w) && walk(w)) { prev.set(w, q[i]); if (left.has(w)) { hit = w; break; } q.push(w); }
        if (!hit) return null;
        const p = []; for (let x = hit; !got.has(x); x = prev.get(x)) p.push(x);
        for (const x of p.reverse()) { got.add(x); out.push(x); left.delete(x); }
      }
      return out.length < y.nodes.length ? out : null;
    };
    // Split Personality in a socket of the tree, from the class start that makes it the shortest (reroute), when shorter
    // than without it: the form, its socket and how many passives fewer
    const splitFor = y => {
      const it0 = newItem('Split Personality'), m = it0?.mods?.find(x => formsOf(x.id).length);
      if (!m || !allowed('Split Personality') || Object.values(y.items).some(it => it?.unique === 'Split Personality')) return null;
      const n0 = (reroute(y) || y.nodes).length; let top = null;
      for (const id of ctx.sockets(y)) for (const fm of formsOf(m.id)) {
        const it = { ...it0, mods: it0.mods.map(x => x === m ? { id: fm.id, values: fm.stats.map(x => x[2]) } : x) }, w = { ...y, items: { ...y.items, ['jewel:' + id]: it } };
        const n = (reroute(w) || w.nodes).length; if (n < n0 && (!top || n < top.n)) top = { n, saved: n0 - n, slot: 'jewel:' + id, it };
      }
      return top;
    };
    // passes over the finished build, as a player tunes one: with the gear, the buffs and the supports chosen, the tree's
    // ways shortened (reroute; the first pass with Split Personality when it saves passives, again without it when that
    // pass is not kept) and the passives that give the least of those nothing hangs from (loose) make room, and the tree
    // search spends the points with all of it counted, then the armour, the jewellery and the supports again for the new
    // tree. A pass is kept when it raises Balanced without lacking Spirit, the weapons' attributes, resistances or mana
    // the pass before had; they stop at 3, or at a pass that gains less than 1%. ponytail: 8 passives a pass
    let split = null, same = false;   // same: the supports stay, chosen by the test
    const dryOf = y => { const s = ctx.sumOf(y); return D.filter(h => { const m = manaOf(y, s, h); return above(m.spend, m.regen + m.leech) || above(m.life.spend, m.life.regen + m.life.leech); }); };
    // the passives of z nothing hangs from: a leaf, or one of a loop, whose others hang from its other side (the two attribute
    // passives beside a notable's own way, which only leaves had kept)
    const loose = fixed => z.nodes.filter(id => !fixed.has(id) && ctx.prune(z.nodes.filter(x => x !== id), z).length === z.nodes.length - 1);
    // the passive points z has left, spent on what raises v the most
    const spend = async v => { const r = await optimizeTree({ tree: ctx.tree, b: z, cls: ctx.clsOf(z.asc), base: ctx.sumOf(z), root: ctx.rootOf(z), extra: ctx.splitRoots(z), jewels: ctx.jewels(z), f: v, points: POINTS + pointsOf(z) - spentOf(z), pref: colour(GEM[g.name]) || 'str', stop: () => me.stop, top: 80, tick: () => breath() });
      if (!me.stop) { ctx.setNodes(z, [...z.nodes, ...r.nodes]); z.attrs = { ...z.attrs, ...r.attrs }; } };
    const MIND = 'keystone_mana_shield';
    const tune = async () => { split = splitFor(z); why.passes = [0, F(z)];
    for (let pass = 1; pass <= 3 && !me.stop; pass++) {
      veil.say(t('Going over the build again: pass {0} (max. {1})…', pass, 3));
      const v0 = f(), d0 = dryOf(z).length, e0 = resLack(z), snapOf = { nodes: [...z.nodes], attrs: { ...z.attrs }, set1: [...z.set1 || []], set2: [...z.set2 || []], items: structuredClone(z.items), gems: z.gems.map(h => [h.supports, h.sockets]) };
      const undo = () => { Object.assign(z, { nodes: snapOf.nodes, attrs: snapOf.attrs, set1: snapOf.set1, set2: snapOf.set2, items: snapOf.items }); z.gems.forEach((h, i) => { [h.supports, h.sockets] = snapOf.gems[i]; }); };
      if (split) z.items = { ...z.items, [split.slot]: split.it };
      const pref = colour(GEM[g.name]) || 'str', rr = reroute(z);
      if (rr) { ctx.setNodes(z, rr); for (const id of rr) if (ctx.N[id].type === 'attribute' && !z.attrs[id]) z.attrs[id] = pref; }
      const root = ctx.rootOf(z), fixed = new Set([root, ...z.set1 || [], ...z.set2 || [], ...ctx.sockets(z)]);
      for (let k = 0; k < (guard && pass === 1 ? 20 : 8); k++) {
        let low = null, lv = Infinity;
        const had = z.nodes; for (const id of loose(fixed)) { z.nodes = had.filter(x => x !== id); const y = f(); if (v0 - y < lv) { lv = v0 - y; low = id; } } z.nodes = had;
        if (!low) break; ctx.setNodes(z, z.nodes.filter(x => x !== low));
      }
      // made tougher, never by Mind Over Matter if it had not: its mana is counted against the hits and for the skills too, and in the
      // test the hits leave none to attack with (Whirling Blades: 5 times the toughness, died as often)
      const mom = !guard || ctx.sumOf(z)[MIND]; await spend(x => !mom && x[MIND] ? 0 : all(z, x)); if (me.stop) return null;
      const Az = attrsOf(ctx.sumOf({ ...z, items: bare(z.items) }), z.asc);
      // a build made tougher wears finished pieces: each new one finished too, and the one it had back when that is better (without
      // it Eviscerate's new armour lost 40% to the runes and quality of the old, and all its toughness was thrown away)
      const redo = async (s, ...a) => { const had = z.items[s]; await dress(z, s, ...a); if (!guard || !had || !canWear(baseOf(had), Az, had)) return;
        await finish(); const now = z.items, v = f(); z.items = { ...now, [s]: had }; if (!above(f(), v)) z.items = now; };
      for (const s of ['body', 'helmet', 'gloves', 'boots']) { if (s === 'gloves' && kin(z)) continue; await redo(s, tops(wearable(s, Az)), f, Az); if (me.stop) return null; }
      for (const s of ['amulet', 'ring1', 'ring2', 'belt']) { await redo(s, wearable(s), f); if (me.stop) return null; }
      // the new pieces leave the buffs without their Spirit: on the amulet, the body armour or both, the way that loses the least; if
      // none gives enough, the pieces it had back (always so until 2026-12-26: Whirling Blades' toughness, 60 as dressed, came to 34)
      if (roomOf(z) < 0) { const top = [...spiritRoom(z)].map(items => [items, F({ ...z, items })]).sort((p, q) => q[1] - p[1])[0]; if (top) z.items = top[0]; }
      for (const s of ['amulet', 'body', 'helmet', 'gloves', 'boots', 'ring1', 'ring2', 'belt']) { if (roomOf(z) >= 0) break; z.items = { ...z.items, [s]: snapOf.items[s] }; }
      if (!same) for (const h of D) { await supportsFor(z, h, me); if (me.stop) return null; }
      await meetReqs(z); if (me.stop) return null;
      await meetRes(z); if (me.stop) return null;
      await meetMana(z); if (me.stop) return null;
      const v = f();
      if (!(roomOf(z) >= 0 && lack(z) <= 0 && resLack(z) <= e0 && dryOf(z).length <= d0 && above(v, v0))) { undo(); if (split) { split = null; pass--; continue; } break; }
      why.passes[0] = pass; if (split) why.split = split.saved; split = null;
      if (v < v0 * 1.01) break;
    }
    // the pieces made anew finished here, not in each pass: weighed with it there, the passes gave damage up for toughness and
    // four of five builds cleared slower (Whirling Slash Amazon: 62 s, 42 this way)
    if (!me.stop) await finish();
    why.passes[2] = F(z); };   // what they gained, before the Simulator's test trades Balanced for a faster clear
    await tune(); if (me.stop) return null;
    // a support left out because it stops an ailment the build counts on (blockedAil): the build gone over again from here
    // without counting that ailment, its skills' supports picked again (that one free to take) and the passes again; kept
    // when it deals more (the tree and the gear made for the ailment are what the passes redo)
    if (blockedAil.size) {
      const k0 = ailKeep, v0 = F(z), was = { ...z, items: structuredClone(z.items), gems: [...z.gems] }, sup = z.gems.map(h => [h.supports, h.sockets]), w0 = { ...why };
      ailKeep = new Set(Object.keys(AIL_STATE).filter(a => !blockedAil.has(a) && (!k0 || k0.has(a)))); stateMemo.clear();
      for (const h of D) { await supportsFor(z, h, me); if (me.stop) return null; }
      await tune(); if (me.stop) return null;
      if (!above(F(z), v0)) { for (const k of Object.keys(z)) if (!(k in was)) delete z[k]; Object.assign(z, was); z.gems.forEach((h, i) => { [h.supports, h.sockets] = sup[i]; }); Object.assign(why, w0); ailKeep = k0; stateMemo.clear(); }
    }
    // a partner the build ends up not needing (what it causes no longer raises Balanced): out
    for (const [n, K] of [...why.partners]) {
      const keep = { gems: z.gems, conds: z.conds }, v0 = f();
      z.gems = z.gems.filter(h => h.name !== n); z.conds = Object.fromEntries(Object.entries(z.conds || {}).filter(([k]) => !K.includes(k)));
      if (above(v0, f())) Object.assign(z, keep); else why.partners = why.partners.filter(x => x[0] !== n);
    }
    if (z.swap && !z.gems.some(h => h.wset === 2)) { delete z.swap; for (const h of z.gems) delete h.wset; }   // set II's skill left: its weapon too
    // the Simulator's test (ctx.trial, app.js trialOf: the seconds g takes to clear the test map, its packs and its boss): a
    // player makes a build that clears the packs as well as it kills the bosses, and the calculation weighs one enemy. For
    // each skill listed, the support that adds the least in place of the one whose test is the fastest,
    // of the 3 that keep the most of its Balanced (70% at least); then each buff the same way, within the Spirit; kept when
    // the test is 3% faster and the mana still lasts, or the build dies fewer times in it (the map's modifiers are the
    // hardest: app.js trialOf). Faster: its packs and its boss each count, by the geometric mean of their seconds (10%
    // faster at clearing is worth 10% faster at the boss; on the total the boss's seconds outweighed what clears, a
    // Herald's). A test stops at half as long again as the best one (what is slower than that cannot win; one that cannot
    // use its skill ran the whole 3 minutes). ponytail: one support and one buff swapped at a time, the test with g held
    const pace = r => Math.sqrt(r.packs * Math.max(r.boss, 1 / 30));   // the boss: at least a frame. A run that cleared nothing (a skill it cannot pay: Scouring Flame with no Runic Ward) is all of its seconds, not a boss of none
    const els = ['cold', 'lightning', 'fire'].filter(e => skill(g, z, ctx.sumOf(z)).hits?.[e]?.[1] > 0);
    // the skills tried for the packs and for the boss, by what they deal: 8, as the first are often ones the numbers count at their
    // best and the test cannot (Spark's for the boss: Lightning Warp, Snap, Flameblast; Comet, 61% of its players' and 7th, killed
    // it in 11 s, not 60). One that is no use costs one run
    const TRIED = 8;
    let n = 0, packer = null, slayer = null; const N = 1 + els.length + D.filter(h => h.supports.length).length * 3 + 4 * TRIED + why.buffs.length * 4 + why.partners.length;   // the most tests it runs, shown as it goes
    // a run that did not clear the test map in its time loses to one that did (Escape Shot for the Gas Arrow Infiltrator's
    // packs: an eighth of it cleared, so no death), and one that never got to the boss to one that did: its seconds have no
    // boss in them (Eviscerate with Engage, 60% of the packs: 291 s, against 583 with Sniper's Mark, all of them in 93 s and
    // a fifth of the boss); else the faster, a death a run weighing as much as a clear two fifths faster (DEATH; a quarter until
    // 2026-12-26, but on the hardest maps a death costs more than that: Eviscerate 146 s and 1.4 deaths with it, 122 and 1.1 with this): the
    // deaths are noise at that size (the Gas Arrow Infiltrator died 2 to 7 times in the same test, and Lifetap, which halved
    // its time, lost to it by half a death), and a build that hardly attacks does not die (the Spark Stormweaver, Lifetap
    // taking its last life at each cast: no death in 320 s, against 2 in 130 without it)
    const DEATH = .6, trialRun = (alt = 0) => { setsOf(z); const r = play(z, z.gems.indexOf(slayer || g), r0 && !r0.deaths ? Math.min(180, r0.map * 1.5) : 180, z.gems.indexOf(slayer ? packer || g : packer), alt); veil.say(`${t('Testing the build on the Simulator\'s test map…')} ${++n}/${Math.max(n, N)}`); return r; }, slow = r => pace(r) / DEATH ** r.deaths, far = r => r.cleared ? 2 : r.done[0] >= 1 ? 1 : 0, better = (r, o) => r?.map > 0 && (far(r) !== far(o) ? far(r) > far(o) : slow(r) < slow(o) * .97),
      // whether r's runs so far leave it a chance to be better than o: its deaths lean on o's, by four runs' worth, and it may be
      // behind by the luck of so few (a third after one run, 6% after 11). One ahead goes on too: what leads by a run or two is not yet
      // better (Whirling Blades took Blade of Night for its packs by one run without a death: 1.4 a run by 72, and 64 s, not 27). One run with a death in it lost to luck Boneshatter's
      // Rolling Slam and Clash (the packs in 57 s, not 33) and Tornado Shot's Rhoa Mount (98 s a map, not 56)
      may = (r, o) => { const n = r?.runs || 1; return better(r, o) || r?.map > 0 && (far(r) !== far(o) ? far(r) > far(o) : slow({ ...r, deaths: (r.deaths * n + o.deaths * 4) / (n + 4) }) < slow(o) * .97 * Math.exp(.3 / Math.sqrt(n))); };
    // a test that would change the build is run again on other random numbers, up to 12 runs, and counts by their mean: one run is
    // no proof (the same build cleared the test map in 79 to 109 s by them, a death or two the most of it). The build as it
    // is gets all 12 from the start; a test left with no chance (may) costs no more of them. The mean: all their
    // seconds over all they cleared in them, so a run that did not clear the map counts by what it did (one that left the boss
    // at 98% of its life came to 8,400 s and 236 deaths, and with it Engage, which killed Eviscerate's boss in 2 runs of 4, lost to
    // Blood Rage, which killed it in none)
    // Cleared, as most of its runs were (every one: of two as good, the one with more runs lost); dry: the mean too, not the first's
    const often = (r, ok, upto = 12) => { const R = r?.R ? [...r.R] : [r], most = f => R.map(f).sort((p, q) => p - q)[R.length >> 1],   // more of the same build's: its own go on
        sum = f => R.reduce((t, x) => t + f(x), 0), part = k => sum(x => x.secs[k]) / Math.max(.01, sum(x => x.done[k])); let y = r;
      for (let alt = R.length; alt < upto && ok(y); alt++) { const s = trialRun(alt); if (!s) break; R.push(s); const packs = part(0), boss = sum(x => x.secs[1]) ? part(1) : 0, map = packs + boss, died = sum(x => x.died);
        y = { ...r, map, packs, boss: boss || map, deaths: died * map / Math.max(sum(x => x.t), 1e-9), died: died / R.length, err2: sum(x => (x.died - died / R.length) ** 2) / R.length / (R.length - 1), ail: R.reduce((o, x) => { for (const k in x.ail) o[k] = (o[k] || 0) + x.ail[k]; return o; }, {}), hits: R.reduce((o, x) => { for (const k in x.hits) o[k] = x.hits[k].map((v, i) => v + (o[k]?.[i] || 0)); return o; }, {}), cleared: most(x => +x.cleared) > 0, done: [most(x => x.done[0])], dry: Math.round(sum(x => x.dry || 0) / R.length), runs: R.length, R }; }
      return y; };
    if (rager) { const h = z.gems.find(x => x.name === rager), s = ctx.sumOf(z); while (h.level > 1 && gapOf(manaOf(z, s, h)) > 0) h.level--; }
    // the campaign's rewards with a choice (Venom Draught, the Seven Pillars...), free as well: of each, what raises Balanced the most
    for (const q of QUESTS) if (q.pick) { const V = q.options.map((_, k) => { z.quests = { ...z.quests, [q.key]: k + 1 }; return f(); }); z.quests[q.key] = V.indexOf(Math.max(...V)) + 1; }
    let r0 = null; const swaps = [], free = [], undo = [];   // undo: the buffs changed, gone over again once the build is whole
    if (ctx.trial && !me.stop) { veil.say(t('Testing the build on the Simulator\'s test map…')); await breath(); r0 = often(trialRun(), x => x); }
    // a skill that needs charges to be used (Eviscerate: Frenzy Charges) with none of the build's skills gaining them: of
    // the skills the weapon in hand can use that gain them, the 3 that deal the most, each with its supports, tried in the
    // test (scene.js trial uses it when the charges run out) and the fastest kept, as players take Engage for Eviscerate.
    // One that gains them from Parried enemies only (Engage) comes with Parry (the weapon's own skill, not a gem: GEM
    // source weapon_default), which the test uses on the enemy first. Before every other test: they judged a skill that could
    // not be used (Mind Over Matter kept, no option of the ascendancy). One is always taken, and not one that gains them only
    // by killing (Rending Dash): a boss never gave it any
    const P0 = profile(GEM[g.name]), WALL = P0.kind === 'wall' && P0.earthen, TSH = g.name === 'Tornado Shot', HOLD = P0.holds && !TSH;   // WALL: a Shield Wall
    // used once every 5 s or more (Shroud, Toxic Domain, the Warcries): the hands are the other skill's for most of the fight, as with
    // one held up. Shroud alone, whose hit the game calls minor, cleared 65% of the maps, a boss in 89 s
    const { _cooldown_ms: every = 0, _stored_uses: uses = 1 } = SK.skills[g.name]?.constant || {}, SLOW = !HERD && !WALL && (every / (uses || 1) >= 5000 || P0.kind === 'lwarp' || P0.needsCorpse);   // and Lightning Warp, which only finishes the nearly dead, and what is used on a corpse (Detonate Dead: a boss leaves none, 68 s and 4 deaths a run)
    let idle = null;
    // Blade Vortex the same: its blades come from Impales, which it cannot inflict (Whirling Blades: with none it never cleared the test map);
    // and one that needs Glory: an attack that builds it up (Walking Calamity's comes from Rage gained at its most: Maul); or Combo
    // (Tempest Bell): a Strike, not one that stays its duration or cools down (Frozen Locus, with Martial Master: the boss in 90 to 124 s in a run of ten)
    const sum0 = ctx.sumOf(z), feeds = x => { const G = profile(x); if (!P0.needsImpale && !P0.needsGlory && !P0.needsCombo) return P0.spend.includes(G.gain) && !G.gainKill;
      const s = !G.toggle && !G.needsGlory && x.name !== g.name && usable(z, x.name) && skill(gemOf(x.name), z, sum0);
      return !!s && (P0.needsImpale ? s.ail?.impale?.chance > 0 : P0.needsCombo ? s.combo?.strike && !s.combo.need && !G.holds && !s.cooldown && s.dps > 0 : G.attack && s.dps > 0 && (!P0.gloryRage || s.stats?.gain_x_rage_on_attack_hit > 0)); };
    if (r0 && (P0.needsImpale || P0.needsGlory || P0.needsCombo || P0.needsCharges && P0.spend.length) && !z.gems.some(h => feeds(GEM[h.name]))) {
      const C = SKILLS.filter(x => feeds(x) && !z.gems.some(y => y.name === x.name) && usable(z, x.name))
        .map(x => { const h = fitted(z, gemOf(x.name), sum0); return [h, dps(z, h)]; }).sort((p, q) => q[1] - p[1]).slice(0, 3);
      let top = null; const PA = Object.values(GEM).find(x => x.types?.includes('ActiveBlock') && profile(x).kind === 'parry' && usable(z, x.name));
      for (const [h, v] of C) {
        const pa = PA && skill(h, z, sum0).stats?.consume_parry_debuff_on_hit_to_gain_X_frenzy_charges && !z.gems.some(y => profile(GEM[y.name]).kind === 'parry') ? [gemOf(PA.name)] : [];
        z.gems.push(h, ...pa); await supportsFor(z, h, me); if (me.stop) return null;
        const r = often(trialRun(), x => !top || may(x, top.r)); z.gems.splice(-1 - pa.length); if (r && !v) idle = { h, r }; if (r && (!top || better(r, top.r))) top = { h, pa, r };
        await breath(); if (me.stop) return null;
      }
      if (top) { z.gems.push(top.h, ...top.pa); r0 = top.r; why.gains = [top.h.name, top.pa[0]?.name]; }
      // the Glory's or the Combo's source is what hits most of the time: the build made again for the two (Rain of Steel's, made for it alone, died 1.8 times a run)
      if (top && (P0.needsGlory || P0.needsCombo) && gs.length === 1) return surprise(me, veil, { ...want, names: [g.name, top.h.name], gains: top.h.name });
      if (top?.h === idle?.h) idle = null;
    }
    // the test ran out of mana with Mind Over Matter, which pays part of the damage taken with it and which Balanced counts as
    // life (the Incendiary Shot Gemling: some 50 mana a second, 155 s with it and 84 without): the passive out with those that
    // only led to it, the points spent again on the rest
    { const M = r0?.dry && z.nodes.find(id => ctx.N[id].stats?.keystone_mana_shield);
      if (M) { const was = { nodes: [...z.nodes], attrs: { ...z.attrs } }, links = id => { const h = new Set([...z.nodes, ...ctx.splitRoots(z)]); return ctx.N[id].links.map(String).filter(w => h.has(w)); };
        for (let id = M; id;) { const [n, ...more] = links(id); ctx.setNodes(z, z.nodes.filter(x => x !== id));
          id = n && !more.length && n !== ctx.rootOf(z) && !['notable', 'keystone', 'jewel'].includes(ctx.N[n].type) && links(n).length === 1 ? n : null; }
        await spend(x => x.keystone_mana_shield ? 0 : all(z, x)); if (me.stop) return null;
        const r = lack(z) > 0 || roomOf(z) < 0 ? null : often(trialRun(), x => may(x, r0));
        if (better(r, r0)) { r0 = r; swaps.push([M, []]); } else { ctx.setNodes(z, was.nodes); z.attrs = was.attrs; } } }
    // a second of the one-handed weapon against the shield: Balanced weighs all the shield blocks, the test how the packs
    // and the boss die (poe.ninja, Blade of Night Assassins: 93 to 95% with two daggers; the shield's had 27% more Balanced
    // for 40% less damage). ponytail: the tree is not made again for it
    { const W = r0 && classOf(z.items.offhand) !== classOf(z.items.weapon) && twinOf(z);
      if (W && !W.giant) { const was = z.items, at = z.attrs; await meetReqs(W.z); await meetRes(W.z); await meetMana(W.z); if (me.stop) return null;
        z.items = W.z.items; z.attrs = W.z.attrs; const r = lack(z) > 0 || roomOf(z) < 0 ? null : often(trialRun(), x => may(x, r0));
        if (better(r, r0)) { r0 = r; swaps.push([was.offhand?.base, was.weapon.base]); } else { z.items = was; z.attrs = at; } await breath(); } }
    // each listed skill's support that adds the least to Balanced, swapped for the one that clears the test fastest; dryOnly:
    // only for one that pays or lowers its cost, and the cheapest one in the place of each other support too (Lifetap for the
    // Lightning Arrow Deadeye's least, Concentrated Area, lost; for its Close Combat II it cleared the packs in 72 s, not 102)
    const swapSupports = async dryOnly => {
      for (const h of !r0 ? [] : dryOnly ? new Set([...D, packer, slayer].filter(Boolean)) : D) {
        const sum = ctx.sumOf(z), v0 = balOf(z, sum, h), d0 = dryOf(z).length; if (!h.supports.length || !(v0 > 0)) continue;
        // not one that pays or lowers its cost (Lifetap, the least of the Ice Shot Deadeye's by Balanced: each support tried in
        // its place ran dry and lost)
        const less = j => ({ ...h, supports: h.supports.filter((_, k) => k !== j) }), c0 = skill(h, z, sum).cost, J = [...h.supports.keys()], keep = J.filter(j => !(skill(less(j), z, sum).cost > c0));
        const spots = (keep.length ? keep : J).map(j => [j, balOf(z, sum, less(j))]).sort((p, q) => q[1] - p[1]), was = h.supports; let top = null;
        const B = await bestSupports({ b: z, g: h, sum, rate: x => balOf(z, sum, x), sockets: 1, stop: () => me.stop, tick: breath });
        if (me.stop) return; if (B.error) continue;
        for (const [i] of dryOnly ? spots : spots.slice(0, 1)) {
          const rest = h.supports.filter((_, k) => k !== i);
          const fam = new Set(rest.flatMap(n => [n, ...GEM[n]?.family || []])), types = typeSets(h.name, metaAdds(z, h));
          const fits = now => now.every(n => fitsGem(GEM[n], types.map(ts => new Set([...ts, ...now.flatMap(m => m === n ? [] : GEM[m].adds || [])]))));
          const capOk = c => !B.cap || !c || B.cap[c] - rest.filter(n => colour(GEM[n]) === c).length >= 1, at = n => h.supports.map((x, k) => k === i ? n : x);
          const ok = n => n !== h.supports[i] && GEM[n] && !fullUp(z, h, n) && !fam.has(n) && !GEM[n].family.some(x => fam.has(x)) && fits([...rest, n]) && capOk(colour(GEM[n]));
          // one of a family (Bleed I, II, III; Execute II, III): each list below the best of each
          const one = ([n], k, A) => !A.slice(0, k).some(([m]) => GEM[m].family.some(x => GEM[n].family.includes(x)));
          const cands = dryOnly ? [] : B.fit.filter(ok)
            .map(n => [n, balOf(z, sum, { ...h, supports: at(n) })]).filter(([, v]) => v >= .7 * v0).sort((p, q) => q[1] - p[1]).filter(one).slice(0, 3);
          // a support whose more holds under a condition (Momentum: moved 2 m; Rageforged: 10 Rage), which the numbers count only
          // once the Conditions say so: the 3 worth the most with it met tried too, as poe.ninja's Eviscerate characters carry
          // them (16,000 and 15,000 of 26,300); the test plays each hit's condition
          const met = n => Object.fromEntries((SK.supports?.[n]?.mods || []).flatMap(m => m[4] || []).map(c => /Condition$/.test(c.type) ? [condKey(c), true] : c.type === 'MultiplierThreshold' ? [condKey(c), c.threshold] : null).filter(Boolean));
          const ifMet = n => { const was = z.conds; z.conds = { ...was, ...met(n) }; const v = balOf(z, sum, { ...h, supports: at(n) }); z.conds = was; return v; };
          if (!dryOnly) cands.push(...B.fit.filter(n => ok(n) && !cands.some(c => c[0] === n) && Object.keys(met(n)).length)
            .map(n => [n, ifMet(n)]).filter(([, v]) => v > v0).sort((p, q) => q[1] - p[1]).filter(one).slice(0, 3));
          // an area skill: the support that adds the most area (Magnified Area II), which the numbers of one enemy do not weigh
          // and the test's packs do
          const area = n => SK.skills[n]?.constant?.['base_skill_area_of_effect_+%'] || 0;
          if (!dryOnly && GEM[h.name]?.tags?.includes('area')) cands.push(...B.fit.filter(n => ok(n) && !cands.some(c => c[0] === n) && area(n) > 0).sort((p, q) => area(q) - area(p)).slice(0, 1).map(n => [n]));
          // the test ran out of mana for it: a support that pays its cost with life (Lifetap, as poe.ninja's Sunder Titans) or
          // lowers it (Efficiency, as their Frost Bombs: 1,800 of 12,400) tried too, the cheapest first, one of a family
          const cost = n => skill({ ...h, supports: n ? at(n) : rest }, z, sum).cost, bare = cost();
          if (r0.dry && bare > 0) cands.push(...B.fit.filter(n => ok(n) && !cands.some(c => c[0] === n)).map(n => [n, cost(n)]).filter(([, c]) => c < bare).sort((p, q) => p[1] - q[1]).filter(one));
          // it spends charges as it is used: a support that doubles their effect or keeps them (Heightened Charges, 14,000 of
          // poe.ninja's 26,300 Eviscerate characters), which only the test plays, tried too
          if (!dryOnly && profile(GEM[h.name]).spend?.length) cands.push(...B.fit.filter(n => ok(n) && !cands.some(c => c[0] === n) && ['chance_%_to_double_effect_of_removing_charges', 'charge_skip_consume_chance_%'].some(k => SK.skills[n]?.constant?.[k])).map(n => [n]));
          // the estimate of what runs dry skips a support before its test, unless the test already ran dry: then the test says
          // (Lifetap: its life cost, which the estimate saw unpaid, the Gas Arrow Infiltrator's test paid by its leech)
          for (const [n] of i === spots[0][0] ? cands : cands.slice(0, 1)) { const now = h.supports = at(n); const r = r0.dry || dryOf(z).length <= d0 ? often(trialRun(), x => may(x, top?.[1] || r0)) : null; h.supports = was; if (better(r, top?.[1] || r0)) top = [n, r, now, was[i], met(n)]; await breath(); if (me.stop) return; }
        }
        if (top) { swaps.push([top[3], top[0]]); h.supports = top[2]; r0 = top[1]; z.conds = { ...top[4], ...z.conds }; }   // its condition ticked, as the test showed it holds (the player's own stays)
      }
    };
    // a skill for the packs, as players pair one with the skill for the bosses (poe.ninja: Earthshatter with Boneshatter):
    // of the area skills the weapon in hand can use, those that deal the most (TRIED), each with its supports, used in the test on
    // the packs (g on the boss), kept the same way. One whose spikes a Warcry shatters (Earthshatter, its gem text) with
    // the Warcry that has it deal the most, when the build has none (poe.ninja: Infernal or Seismic Cry with it).
    // For a skill that leaves gas or oil (Oil Grenade), of those that set it alight, those that deal the most (scene.js touch: fire or a Detonator),
    // the test alternating the two (poe.ninja, 5,617 Oil Grenade Gemlings: 92% with Incendiary Shot, the 5th of 7 by damage);
    // for a Shield Wall, of those that shatter it (scene.js walled)
    // ponytail: set I's weapon only; its mana is the test's to run out of; the Warcry with no supports
    // several skills picked: one of the others picked, whatever the test says, on the packs or on the boss (Tornado and Comet: Bonestorm
    // was taken for the packs and Comet never cast). Not one kept up (Contagion), which the test uses anyway; but the one a held skill
    // was paired with is tried so first (Essence Drain, a duration too: Bonestorm took its place beside Contagion, .4 deaths a run, not
    // none), and left kept up if that is no better (Ember Fusillade beside Orb of Storms)
    const staysUp = h => ['plant', 'duration', 'curse', 'warcry'].some(k => (GEM[h.name]?.tags || []).includes(k)); let mine = HERD ? [] : D.slice(1).filter(h => h.name !== want?.gains && (want?.both || !staysUp(h)));
    const packSkill = async () => {
      const sum = ctx.sumOf(z), hasCry = z.gems.some(y => GEM[y.name]?.types?.includes('Warcry'));
      const cryFor = h => hasCry || !SK.skills[h.name]?.parts?.EarthshatterSpikePlayer ? [] : [SKILLS.filter(x => x.types?.includes('Warcry') && usable(z, x.name))
        .map(x => { const c = fitted(z, gemOf(x.name), sum); z.gems.push(c); const v = dps(z, h); z.gems.pop(); return [c, v]; }).sort((p, q) => q[1] - p[1])[0]?.[0]].filter(Boolean);
      const fuel = ['gas', 'oil'], lit = x => { const X = profile(x); return WALL ? X.shatters : TSH ? X.attack && X.kind === 'projectile' && !X.ground : HOLD || SLOW ? !X.holds && !X.needsCorpse && !X.toggle && !X.needsGlory && !X.needsCharges : !fuel.includes(P0.ground) || !fuel.includes(X.ground) && (X.detonator || X.els.includes('fire')); };
      const C = mine.length ? mine.map(h => [h, 0, cryFor(h)]) : SKILLS.filter(x => (TSH || HOLD || SLOW || (x.tags || []).includes('area')) && lit(x) && !z.gems.some(y => y.name === x.name) && usable(z, x.name))
        .map(x => { const h = fitted(z, gemOf(x.name), sum), w = cryFor(h); z.gems.push(...w); const v = dps(z, h); z.gems.splice(z.gems.length - w.length); return [h, v, w]; })
        .filter(([, v]) => v > 0).sort((p, q) => q[1] - p[1]).slice(0, TRIED);
      let top = null;
      for (const [h, , w] of C) {
        const more = [...w, ...mine.length ? [] : [h]]; z.gems.push(...more); if (!mine.length) await supportsFor(z, h, me); if (me.stop) return;
        const must = mine.length && !top && !staysUp(h); packer = h; const r = often(trialRun(), x => must || may(x, top?.r || r0)); packer = null; z.gems.splice(z.gems.length - more.length); if (r && must || better(r, top?.r || r0)) top = { h, r, w, more };
        await breath(); if (me.stop) return;
      }
      if (top) { z.gems.push(...top.more); packer = top.h; r0 = top.r; why.clear = top.h.name; why.cry = top.w[0]?.name; }
    };
    // a source that deals nothing (Sniper's Mark) leaves nothing to hit with between charges, and lost to Engage by that alone
    // (9% of the test map against 60%, and with Perforate for the packs it clears it): both judged with their skill for the packs
    if (idle) {
      await packSkill(); if (me.stop) return null;
      const had = { gems: z.gems, packer, r0, clear: why.clear, cry: why.cry };
      z.gems = [...z.gems.filter(h => (h !== packer || mine.includes(h)) && h.name !== why.cry && !why.gains.includes(h.name)), idle.h]; packer = null; why.clear = why.cry = null; r0 = idle.r;
      await packSkill(); if (me.stop) return null;
      if (packer && better(r0, had.r0)) why.gains = [idle.h.name]; else { z.gems = had.gems; packer = had.packer; r0 = had.r0; why.clear = had.clear; why.cry = had.cry; }
    }
    // a Shield Wall's first of all: with nothing to shatter it the test tells nothing apart (Lifetap lost with none, and with
    // Shield Charge the Smith of Kitava's went from 0 of 3 maps cleared to 3 in 101 s)
    // and that of one held up (HOLD: Tornado), which only its duration's end asks for again; and a Tornado Shot's: alone it is one hit, its tornado copies the arrows of another attack; and one whose packs outlast the
    // test (Eviscerate: every choice before its skill for the packs was made between maps of 1,600 s, none of them cleared)
    if (r0 && (WALL || TSH || HOLD || SLOW || !far(r0) && !packer && !HERD)) await packSkill(); if (me.stop) return null;
    if (r0 && !packer && mine.some(staysUp)) { mine = []; await packSkill(); if (me.stop) return null; }
    // one held up leaves the hands to that other skill for its whole duration: the build made again for the two of them. Made for
    // Tornado alone (damage over time: no Critical Hits, no damage gained by hits) its Bonestorm dealt 71,000 a second and it died
    // 3 times a run, a third of the maps not cleared; made with a spell that hits, 361,000, no death and all of them
    if ((HOLD || SLOW) && packer && gs.length === 1) return surprise(me, veil, { ...want, names: [g.name, packer.name], both: true });
    // the test ran out of mana: the cost first, as every test after it would be lost to it (the Ice Shot Deadeye's, dry and
    // dying 6 times a run, tried Freezing Mark and Herald of Ice to no avail; Lifetap then halved its time and deaths)
    if (r0?.dry) await swapSupports(true); if (me.stop) return null;
    // charms in the belt's slots, as players carry them (poe.ninja, 12 Earthshatter Titans: every one, Thawing Charm with
    // most): the ones that make it immune to what cost it the most life in that test (scene.js trial ail: a damaging
    // ailment's damage, the hits taken frozen, stunned or electrocuted, a shock's extra damage), then the test again.
    // ponytail: white charms of the highest level the character can use; the slots its belt has. A build that
    // dies with a belt without any: the best belt with a slot (its implicit) and its charm tried, as Balanced does not weigh
    // ailments (the Whirling Blades Acolyte's Goregirdle doubled 335 armour, while a third of its damage came stunned or frozen)
    // the charm against each ailment, from the one that cost it the most life
    const charmsBy = r => { const of = x => { const a = x.charm?.buff?.match(/^utility_charm_(\w+)_immunity$/)?.[1]; return { bleeding: 'bleed', slow: 'maim' }[a] || a; };
      return Object.entries(r.ail || {}).filter(([, v]) => v > 0).sort((p, q) => q[1] - p[1]).map(([a]) => wearable('charm1').filter(x => of(x) === a).sort((p, q) => q.level - p.level)[0]).filter(Boolean); };
    if (r0 && !me.stop) {
      const charms = () => { const C = charmsBy(r0).slice(0, slotsOf(z.items));
        C.forEach((x, k) => z.items = { ...z.items, [`charm${k + 1}`]: newItem(x.name) }); return C.map(x => tn(x)); };
      const C = charms();
      if (C.length) { why.charms = C; r0 = often(trialRun(), x => x); }
    }
    // beside persistent minions, as players keep more (poe.ninja, 2,667 Skeletal Storm Mage characters: 90% with Pain
    // Offering, 85% with Ravenous Swarm, 40% with a Skeletal Brute): the Offerings for minions, Ravenous Swarm and one of each other
    // skeleton, in the Spirit of the build's own, each kept when the test is faster with it
    // (beside Raging Spirits, which reserve little, as many as fit of the first of them that is faster, from the most damage per Spirit)
    if (r0 && HERD) for (const x of Object.values(GEM).filter(x => x.source === 'gem_cutting' && (['Pain Offering', 'Bone Offering', 'Ravenous Swarm'].includes(x.name) || HERDS.includes(x) && manyOf(x))).map(x => { const h = gemOf(x.name); return [RS && manyOf(h) ? (dps(z, h) || 0) / reservation(h, ctx.sumOf(z), z) || 0 : 0, x]; }).sort((p, q) => q[0] - p[0]).map(x => x[1])) {
      if (z.gems.some(h => h.name === x.name)) continue;
      const h = fitted(z, gemOf(x.name)), many = RS && !rest && manyOf(h); if (many) rest = h; z.gems.push(h); await supportsFor(z, h, me, dps(z, h) > 0 ? null : inPlace(h)); if (me.stop) return null;
      const r = roomOf(z) >= 0 ? often(trialRun(), y => may(y, r0)) : null;
      if (better(r, r0)) { r0 = r; why.herd = [...why.herd || [], x.name]; } else { z.gems.pop(); if (many) rest = null; }
      await breath(); if (me.stop) return null;
    }
    // an ascendancy notable with a choice (Formative Years: Pit Fighter, Blackguard Training, Slumborn Cunning), which costs
    // no point and was left unpicked: each option tried in the test with the skill it grants (as app.js treeGems), the
    // fastest kept, as players pick one (poe.ninja: 15,500 of 22,400 Sandblast characters take Pit Fighter's Blood of the Arena).
    // None faster: the one whose skill is always on (a Persistent buff) or whose stats raise Balanced, the most of them, if it
    // is no slower, being free; else the fastest that is not clearly slower, as no player leaves one unpicked. One the
    // calculation picked with its notable (app.js ascBest: Traditions of Combat's Karui Artefacts) is what the others are held against
    for (const p of r0 ? z.ascNodes : []) {
      const O = Object.keys(ctx.N).filter(id => String(ctx.N[id].of) === p); if (!O.length) continue;
      const mine = O.find(o => z.ascNodes.includes(o)), keep = { asc: z.ascNodes, gems: z.gems }, v0 = f(); let top = null, even = null, any = null;
      for (const o of O) { if (o === mine) continue;
        const G = GEMS.find(x => x.nodes?.includes(o)); z.ascNodes = [...keep.asc.filter(x => x !== mine), o];   // not GEM, by name: Fragments Of The Past is also a gem traded for, which hid the ascendancy's
        if (ctx.prune(z.nodes, z).length < z.nodes.length) { z.ascNodes = keep.asc; continue; }   // the tree hangs from the start it opens (Path of the Warrior)
        z.gems = G && !keep.gems.some(x => x.name === G.name) ? [...keep.gems, gemOf(G.name)] : keep.gems;
        const now = top?.r || r0, r = roomOf(z) >= 0 ? often(trialRun(), x => may(x, now)) : null;
        if (better(r, now)) top = { r, asc: z.ascNodes, gems: z.gems, G };
        else if (r && r.deaths <= r0.deaths && pace(r) <= pace(r0) * 1.03) { const v = f(); if ((G?.types?.includes('Persistent') || above(v, v0)) && !(even?.v >= v)) even = { r, asc: z.ascNodes, gems: z.gems, G, v }; }
        if (r && !better(r0, r) && !(any && slow(any.r) <= slow(r))) any = { r, asc: z.ascNodes, gems: z.gems, G };
        z.ascNodes = keep.asc; z.gems = keep.gems; await breath(); if (me.stop) return null;
      }
      const won = !!top; if (top ||= !mine && (even || any)) { z.ascNodes = top.asc; z.gems = top.gems; r0 = top.r; if (top.G) (won ? swaps.push(['', top.G.name]) : free.push(top.G.name)); }
    }
    // a partner the test clears as fast without (and dies no more): out, as players keep their buttons few (no trap from
    // weapon set II for a Boneshatter's Freeze when it does not clear faster for it). ponytail: one the test does not use
    // (scene.js trial keeps up plants, durations and curses) always goes
    for (const [p, K] of r0 ? [...why.partners] : []) {
      const keep = { gems: z.gems, conds: z.conds };
      z.gems = z.gems.filter(h => h.name !== p); z.conds = Object.fromEntries(Object.entries(z.conds || {}).filter(([k]) => !K.includes(k)));
      const r = often(trialRun(), () => true, r0.runs);   // as many runs as what it is held against: one run of the same build, against the mean of its 4, had kept a trap the test never used
      if (r && r.deaths <= r0.deaths && !better(r0, r)) { r0 = r; why.partners = why.partners.filter(x => x[0] !== p); why.dropped = [...why.dropped || [], p]; } else Object.assign(z, keep);
      await breath(); if (me.stop) return null;
      // and without what it caused in the tree and the gear either (Freezing Trap: the passives against Frozen enemies), which
      // the test above still held: made again, kept when the test is faster, by 8 runs of each, as what follows is built on
      // it and it was lost to one unlucky run (the Whirling Blades Acolyte: 37 s and half a death without it, 48 and 3 with)
      const out = !z.gems.some(h => h.name === p), was = { ...z, items: structuredClone(z.items) }, had = [why.passes, why.split];
      z.gems = z.gems.filter(h => h.name !== p); z.conds = Object.fromEntries(Object.entries(z.conds || {}).filter(([k]) => !K.includes(k)));
      same = true; await tune(); same = false; if (me.stop) return null;
      const q = why.passes[0] && lack(z) <= 0 && roomOf(z) >= 0 ? often(trialRun(), () => true, 8) : null, now = { ...z };
      if (q) { Object.assign(z, was); r0 = often(r0, () => true, 8); Object.assign(z, now); }
      if (better(q, r0)) { r0 = q; if (!out) { why.partners = why.partners.filter(x => x[0] !== p); why.dropped = [...why.dropped || [], p]; } } else { for (const k of Object.keys(z)) if (!(k in was)) delete z[k]; Object.assign(z, was); why.split = had[1]; }
      why.passes = had[0]; await breath();
    }
    if (z.swap && !z.gems.some(h => h.wset === 2)) { delete z.swap; for (const h of z.gems) delete h.wset; }   // set II's skill left: its weapon too
    // a player's element focus (poe.ninja: Ice Shot with Herald of Ice 99%, Freezing Mark 88%): for each element g hits with,
    // its Herald (a payoff: what that element's ailment kills set off) and its Mark (more buildup of that ailment) tried
    // together, the Herald in the Spirit of the buff whose loss costs the least Balanced, kept by the same test. Before the
    // supports, so theirs are tried with it (Ice Bite). Its Herald already held, its Mark alone (the Ice Shot Deadeye held
    // Herald of Ice, and Freezing Mark went untried). ponytail: the Mark with no supports of its own; the gear is not redone
    const gems0 = z.gems, why0 = why.buffs;   // each element tried from the same build: one focus, not a Herald and a Mark of each
    let focus = null;
    for (const el of r0 ? els : []) {
      const of = k => x => (x.tags || []).includes(k) && x.tags.includes(el) && usable(z, x.name), held = x => z.gems.some(y => y.name === x?.name);
      const H0 = BUFFS.find(of('herald')), H = held(H0) ? null : H0, M = Object.values(GEM).find(x => x.source === 'gem_cutting' && x.kind === 'active' && of('mark')(x) && !held(x));
      if (!H0 || !H && !M) continue;
      const was = z.gems = gems0, sum = ctx.sumOf(z), add = [H, M].filter(Boolean).map(x => fitted(z, gemOf(x.name), sum)), d0 = dryOf(z).length;
      let out = ''; z.gems = [...was, ...add];
      if (roomOf(z) < 0) { let tv = -1; for (const [n] of why.buffs) { z.gems = [...was.filter(y => y.name !== n), ...add]; const v = roomOf(z) >= 0 ? f() : -1; if (v > tv) { tv = v; out = n; } }
        z.gems = [...was.filter(y => y.name !== out), ...add]; }
      const r = roomOf(z) >= 0 && dryOf(z).length <= d0 ? often(trialRun(), x => may(x, focus?.r || r0)) : null;
      if (better(r, focus?.r || r0)) focus = { r, gems: z.gems, swap: [out, add.map(h => h.name)], buffs: [...why0.filter(x => x[0] !== out), ...H ? [[H.name, 'trial']] : []] };
      z.gems = was;
      await breath(); if (me.stop) return null;
    }
    if (focus) { const [o, n] = focus.swap; undo.push({ out: gems0.find(h => h.name === o), buff: why0.find(x => x[0] === o), now: n, swaps: [focus.swap] });
      z.gems = focus.gems; r0 = focus.r; swaps.push(focus.swap); why.buffs = focus.buffs; }
    await swapSupports(false); if (me.stop) return null;
    // a Warcry, as players add one to a melee attack's build (poe.ninja, 50 Boneshatter Titans: Infernal Cry with half of
    // them, Seismic and Ancestral Cry): each the weapon in hand can use, cried in the test once it is ready (scene.js
    // trial), the fastest kept the same way; before the skill for the packs, so Earthshatter's spikes count with it.
    // ponytail: the Warcry with no supports; not the wolf's (a shapeshift)
    if (r0 && !me.stop && GEM[g.name]?.types?.includes('Melee')) {
      const sum = ctx.sumOf(z); let top = null;
      for (const x of SKILLS.filter(x => x.types?.includes('Warcry') && !x.tags?.includes('shapeshift') && !z.gems.some(y => y.name === x.name) && usable(z, x.name))) {
        const c = fitted(z, gemOf(x.name), sum); z.gems.push(c); const r = often(trialRun(), y => may(y, top?.r || r0)); z.gems.pop();
        if (better(r, top?.r || r0)) top = { c, r }; await breath(); if (me.stop) return null;
      }
      if (top) { z.gems.push(top.c); r0 = top.r; swaps.push(['', top.c.name]); }
    }
    // skills kept up beside it, two at most, as players do (poe.ninja, Essence Drain: 78% with Dark Effigy, most with Contagion; with
    // both it went from 90 s and .9 deaths to 70 and none): of those that last (a totem, a duration), deal damage of its kinds or are
    // a totem and need nothing to be used, those that deal the most (TRIED), each with its supports, used in the test whenever it is
    // not up (scene.js trial: keep), the fastest kept the same way
    // one that does more from Stealth (Blade of Night: 98% of its players carry Shroud): the skill that hides you among them, whatever it deals
    const hides = x => /\[Ambush/.test(GEM[g.name].description || '') && /\benter \[Stealth/.test(x.description || '');
    for (let k = 0; r0 && !HERD && k < 2; k++) {
      const sum = ctx.sumOf(z), C = SKILLS.filter(x => { const X = profile(x), T = x.tags || []; return (hides(x) || T.includes('totem') || (T.includes('duration') || T.includes('plant')) && X.els.some(e => P0.els.includes(e))) && !['warcry', 'curse', 'mark'].some(k => T.includes(k)) && !X.toggle && !X.needsGlory && !X.needsCharges && !X.needsImpale && !(X.stages && X.channel) && !z.gems.some(y => y.name === x.name) && usable(z, x.name); })
        .map(x => { const h = fitted(z, gemOf(x.name), sum); return [h, hides(x) ? Infinity : dps(z, h)]; }).sort((p, q) => q[1] - p[1]).slice(0, TRIED);
      let top = null;
      for (const [h] of C) {
        z.gems.push(h); await supportsFor(z, h, me); if (me.stop) return null;
        const r = often(trialRun(), x => may(x, top?.r || r0)); z.gems.pop(); if (better(r, top?.r || r0)) top = { h, r };
        await breath(); if (me.stop) return null;
      }
      if (!top) break;
      z.gems.push(top.h); r0 = top.r; swaps.push(['', top.h.name]);
    }
    if (r0 && !me.stop && !packer && !HERD) { await packSkill(); if (packer && r0.dry) await swapSupports(true); } if (me.stop) return null;   // (persistent minions: the player's hands go to the Offerings and Commands); its cost too (Viper's Bite beside Viper Strike: 45 uses a map without the mana)
    // a skill for the bosses, as players pair one with the skill for the packs (poe.ninja, 10,263 Ice Shot characters: 90%
    // with Snipe): of the skills the weapon in hand can use that deal more to one enemy than g with no supports, those that
    // deal the most (TRIED), each with its supports, used in the test on the boss (g on the rest), kept the same way. Instead of the
    // skill for the packs, not with it: the skill picked is always used, on the packs or on the boss (asked 2026-12-23: Oil
    // Grenade was left with Explosive Grenade for the packs and Plasma Blast for the boss). ponytail: set I's weapon only;
    // its mana is the test's to run out of
    if (r0 && !me.stop && !HERD) {
      const had = { gems: z.gems, packer }; if (packer) { z.gems = z.gems.filter(h => (h !== packer || mine.includes(h)) && h.name !== why.cry); packer = null; }
      const sum = ctx.sumOf(z), v0 = dps(z, { ...g, supports: [] });
      const C = mine.length ? mine.map(h => [h]) : SKILLS.filter(x => !x.types?.includes('Warcry') && !x.tags?.includes('shapeshift') && !z.gems.some(y => y.name === x.name) && usable(z, x.name))
        .map(x => { const h = fitted(z, gemOf(x.name), sum); return [h, dps(z, h)]; }).filter(([, v]) => v > v0).sort((p, q) => q[1] - p[1]).slice(0, TRIED);
      let top = null;
      for (const [h] of C) {
        if (!mine.length) { z.gems.push(h); await supportsFor(z, h, me); if (me.stop) return null; }
        slayer = h; const r = often(trialRun(), x => may(x, top?.r || r0)); slayer = null; if (!mine.length) z.gems.pop(); if (better(r, top?.r || r0)) top = { h, r };
        await breath(); if (me.stop) return null;
      }
      if (top) { if (!mine.length) z.gems.push(top.h); slayer = top.h; r0 = top.r; why.slayer = top.h.name; why.clear = why.cry = null; }
      else { z.gems = had.gems; packer = had.packer; }
    }
    for (const [n] of r0 ? [...why.buffs] : []) {
      const i = z.gems.findIndex(h => h.name === n), old = z.gems[i], sum = ctx.sumOf(z), v0 = f(), d0 = dryOf(z).length;
      const opts = BUFFS.filter(x => !z.gems.some(y => y.name === x.name) && usable(z, x.name)).map(x => { const h = fitted(z, gemOf(x.name), sum); z.gems[i] = h; const ok = roomOf(z) >= 0 && dryOf(z).length <= d0 && !bleeds(z), v = f(); z.gems[i] = old; return ok && v >= .7 * v0 ? [h, v] : null; })
        .filter(Boolean).sort((p, q) => q[1] - p[1]).slice(0, 8);
      // and the Spirit it frees filled with as many of them as fit (a costly buff for several cheap ones)
      const set = []; z.gems.splice(i, 1);
      for (const [h] of opts) { z.gems.push(h); if (roomOf(z) >= 0 && dryOf(z).length <= d0 && !bleeds(z)) set.push(h); else z.gems.pop(); }
      const vs = f(); z.gems = z.gems.filter(h => !set.includes(h)); z.gems.splice(i, 0, old);
      let top = null;
      for (const H of [...opts.slice(0, 3).map(([h]) => [h]), ...set.length > 1 && vs >= .7 * v0 ? [set] : []]) {   // the 3 that keep the most, and the set
        z.gems.splice(i, 1, ...H); const r = often(trialRun(), x => may(x, top?.[1] || r0)); z.gems.splice(i, H.length, old); if (better(r, top?.[1] || r0)) top = [H, r]; await breath(); if (me.stop) return null; }
      if (top) { const [H] = top; z.gems.splice(i, 1, ...H); r0 = top[1]; swaps.push([n, H.map(h => h.name)]);
        undo.push({ out: old, buff: why.buffs.find(x => x[0] === n), now: H.map(h => h.name), swaps: [swaps.at(-1)] });
        why.buffs = why.buffs.flatMap(x => x[0] === n ? H.map(h => [h.name, 'trial']) : [x]); }
    }
    // Rhoa Mount, for the skills usable on it (a Bow's, a thrown Spear's): in the place of buffs, its Spirit
    // paid: of the ways to make just the room for it the 3 that lose the least, the fastest in the test, if it is faster shooting on the move. note: the Heavy Stun of being hit while mounted is not in the data
    if (r0 && !me.stop && ['Bows', 'Spears'].includes(classOf(z.items.weapon)) && D.every(h => (GEM[h.name].types || []).some(x => x === 'Bow' || x === 'UsableWhileMounted')) && !z.gems.some(h => h.name === 'Rhoa Mount')) {
      const keep = z.gems, B = why.buffs.map(x => x[0]), rh = fitted(z, gemOf('Rhoa Mount')); const ways = []; let top = null;
      for (let m = 0; m < 1 << B.length; m++) { if (ways.some(w => (w.m & m) === w.m)) continue; const off = B.filter((_, k) => m >> k & 1); z.gems = [...keep.filter(h => !off.includes(h.name)), rh]; if (roomOf(z) >= 0) ways.push({ m, v: f(), off, gems: z.gems }); }
      for (const w of ways.sort((p, q) => q.v - p.v).slice(0, 3)) { z.gems = w.gems; w.r = often(trialRun(), x => may(x, top?.r || r0)); if (better(w.r, top?.r || r0)) top = w; await breath(); if (me.stop) return null; }
      z.gems = top?.gems || keep;
      if (top) { r0 = top.r; swaps.push(['', 'Rhoa Mount'], ...top.off.map(n => [n, []])); why.buffs = why.buffs.filter(x => !top.off.includes(x[0])); }
    }
    // one whose time ran out at the boss counts by what it did there, for the steps by 8 runs or more
    const met = r => ({ ...r, cleared: r.done[0] >= 1 });
    // a change (on, off) against the build as it is, by 8 runs each; by 24 when the deaths of 8 runs, mostly luck, could turn it
    // (the Ethereal Knives Acolyte, Iron Ward or Eternal Rage: 1.1 deaths and 1.5, by 24 1.4 and 1.6). Those of 24 count as the
    // same when they differ by less than twice the error of their means
    const duel = async (on, off) => { const all = () => true, err = r => 2 * Math.sqrt(r.err2 + r0.err2);
      on(); let r = lack(z) <= 0 && roomOf(z) >= 0 ? often(trialRun(), all, 8) : null; off(); await breath(); if (!r || me.stop) return null;
      r0 = often(r0, all, 8);
      if (Math.abs(Math.log(slow(r) / slow(r0))) < err(r) * Math.log(1 / DEATH)) {
        r0 = often(r0, all, 24); await breath(); on(); r = often(r, all, 24); off(); }
      const even = r.runs === 24 && Math.abs(r.deaths - r0.deaths) < err(r) ? { deaths: r0.deaths } : {};
      // and of two as good (3%) the one that dies clearly less (the Ethereal Knives Acolyte, more toughness: 128 s and .6 deaths, 94 and 1.3)
      const a = { ...met(r), ...even }, o = met(r0); await breath();
      return better(a, o) || r.deaths < r0.deaths - err(r) && !better(o, a) ? r : null; };
    // a build that dies: the tree and the gear gone over again (the supports stay, chosen by the test) with the toughness
    // weighing more, against the hits the test landed (optimize.js toughness, blows), which Balanced trades for damage point
    // by point; the test tells whether what it loses in damage pays. The lighter dose first, the next while it still dies (by
    // deaths a run: .25 took Ethereal Knives from 1.5 to .1, Pestilent Volley from 1.5 to .7 and Eviscerate from 3.4 to .1, .5
    // Whirling Blades from .9 to .5). One found again just as it was stays as it is. Not Chaos Inoculation: tried on five
    // builds from pure Energy Shield armour (up to 10,500 of it, as its players have): it lost the test, or left the buffs without
    // their Spirit and the tree over its points
    const snap = () => structuredClone([{ nodes: z.nodes, attrs: z.attrs, set1: z.set1 || [], set2: z.set2 || [], items: z.items }, z.gems.map(h => [h.supports, h.sockets]), why.split]);
    const put = S => { const [x, G, split] = structuredClone(S); Object.assign(z, x); z.gems.forEach((h, i) => { [h.supports, h.sockets] = G[i]; }); why.split = split; };
    if (r0?.deaths >= .25) {
      const had = why.passes;
      for (const G of [.25, .5]) { if (r0.deaths < .25) break;
        const was = snap(); guard = G; bout = { hits: r0.hits, secs: Math.max(1, r0.boss), used: [...new Set([packer || g, slayer || g])] }; same = true; await tune(); guard = 0; same = false; if (me.stop) return null;
        const now = snap(); put(was); if (JSON.stringify(now) === JSON.stringify(was)) continue;   // found again just as it was
        const r = await duel(() => put(now), () => put(was)); if (me.stop) return null;
        if (r) { why.tough ||= r.deaths < r0.deaths; r0 = r; put(now); } }
      why.passes = had; }
    // its source of charges deals nothing (Sniper's Mark, a charge by a critical hit: 5% of Eviscerate's): each other that deals
    // nothing in its place, now that the build is whole, with the Rage Blood Rage spends (Eviscerate, 8 runs: hardly used
    // on the boss with the mark, 174 s and 5 maps cleared; 145 s and all 8 with Blood Rage)
    const GI = r0 && why.gains ? z.gems.findIndex(h => h.name === why.gains[0]) : -1;
    if (GI >= 0 && !dps(z, z.gems[GI])) {
      const was = z.gems, H = SKILLS.filter(x => P0.spend.includes(profile(x).gain) && !was.some(h => h.name === x.name) && usable(z, x.name)).map(x => fitted(z, gemOf(x.name))).filter(h => !dps(z, h));
      if (H.length) r0 = often(r0, () => true, 8);
      for (const h of H) { z.gems = was.map((x, k) => k === GI ? h : x); await supportsFor(z, h, me); if (me.stop) return null;
        const r = roomOf(z) >= 0 ? often(trialRun(), () => true, 8) : null; if (r && better(met(r), met(r0))) { r0 = r; why.gains = [h.name]; was[GI] = h; }
        z.gems = was; await breath(); if (me.stop) return null; } }
    // the buffs changed on the way, each undone now that the build is whole, the last first: the steps after it change what each
    // is worth (the Ethereal Knives Acolyte: Iron Ward for Eternal Rage 99 s, undone 90). One kept that took the place of
    // another's (Herald of Ice, then Berserk for it) goes with that one's
    for (let u; r0 && (u = undo.pop());) {
      const was = z.gems, i = was.findIndex(h => u.now.includes(h.name)), d0 = dryOf(z).length;
      if (!u.now.every(n => was.some(h => h.name === n)) || was.some(h => h.name === u.out?.name)) continue;
      const mine = z.gems = was.flatMap((h, k) => [...k === i && u.out ? [u.out] : [], ...u.now.includes(h.name) ? [] : [h]]), dry = dryOf(z).length > d0; z.gems = was;
      const r = dry ? null : await duel(() => { z.gems = mine; }, () => { z.gems = was; }); if (me.stop) return null;
      if (r) { z.gems = mine; r0 = r; for (const s of u.swaps) swaps.splice(swaps.indexOf(s), 1); why.buffs = [...why.buffs.filter(x => !u.now.includes(x[0])), ...u.buff ? [u.buff] : []]; }
      else for (const e of undo) if (e.now.includes(u.out?.name)) { e.now = e.now.flatMap(n => n === u.out.name ? u.now : [n]); e.swaps.push(...u.swaps); } }
    // still out of mana a time or more a map: the cost once more, now that the tree and the gear are settled (Viper's Bite beside
    // Viper Strike: each swap lost before the toughness, and then one took its deaths from .38 a run to .22)
    if (r0?.dry >= 1) await swapSupports(true); if (me.stop) return null;
    // Mind Over Matter pays the hits with the mana the skills need: a build that runs out of it in the test is tried without it, its
    // point spent again. The test tells: Eviscerate lost 115 mana a second to its boss and in 4 runs of 72 never attacked again
    // (none of 72 without it, the boss in 25 s, not 40); Whirling Blades and Ethereal Knives die far more without it
    const mind = z.nodes.find(id => ctx.N[id]?.stats?.[MIND]), kept0 = new Set();
    if (r0?.dry && mind && ctx.N[mind].links.filter(id => z.nodes.includes(String(id))).length < 2) {
      const was = snap(); ctx.setNodes(z, z.nodes.filter(id => id !== mind)); await spend(x => x[MIND] ? 0 : all(z, x)); if (me.stop) return null;
      const now = snap(); put(was); const r = await duel(() => put(now), () => put(was)); if (me.stop) return null;
      if (r) { r0 = r; put(now); } }
    // still dying as made: what costs its damage nothing. The charm
    // against each of the two ailments that cost it the most, as what they cost does not tell which charm saves it (Whirling
    // Blades, 24 runs: 1.1 deaths, 1.3 with the one against Freeze, its costliest, .6 with the one against Bleeding), the one it
    // wears too, picked before the build was whole; then life in the rings for the prefix Balanced misses the least (not mana,
    // which it does not count: without it Eviscerate stopped attacking and its boss lived). Eviscerate, the mean of 24: 4.2
    // deaths a run, 2.9 with the charm, 1.9 with all
    if (r0?.deaths >= .5) {
      const put = (slot, it) => { z.items = { ...z.items, [slot]: it }; }, top = (L, v) => L.map(x => [x, v(x)]).sort((p, q) => q[1] - p[1])[0]?.[0];
      const swap = (it, from, m) => ({ ...it, mods: it.mods.map(x => x.id === from ? { id: m.id, values: [...m.values] } : x) }), line = (it, m) => modsOf({ item: { base: it.base, mods: it.mods.filter(x => x.id === m.id) }, missed: [] }).at(-1);
      const was = z.items, CH = charmsBy(r0).filter(c => c.name !== was.charm1?.base).slice(0, 2); let best = null;
      for (const c of !was.charm2 ? CH : []) {
        const on = { ...was, charm1: newItem(c.name) }, r = await duel(() => { z.items = on; }, () => { z.items = best?.on || was; }); if (me.stop) return null;
        if (r) { best = { on, c }; r0 = r; z.items = on; } }
      if (best) { swaps.push([was.charm1?.base || '', best.c.name]); why.charms = [tn(best.c)]; }
      const mine = z.items, now = [];
      for (const s of ['ring1', 'ring2']) { const it = z.items[s], R = it?.mods && !it.unique ? rollable(it.base) : [], L = R.filter(m => /^IncreasedLife\d/.test(m.id)).at(-1), keep = z.items;
        const M = L && !it.mods.some(m => /^IncreasedLife\d/.test(m.id)) && top(it.mods.filter(m => /prefix/i.test(R.find(x => x.id === m.id)?.affix) && !/Mana/.test(m.id)), m => { put(s, swap(it, m.id, L)); return f(); });
        z.items = keep; if (M) { put(s, swap(it, M.id, L)); now.push([line(it, M), line(z.items[s], L)]); } }
      const on = z.items; z.items = mine; const r = now.length ? await duel(() => { z.items = on; }, () => { z.items = mine; }) : null; if (me.stop) return null;
      if (r) { z.items = on; r0 = r; swaps.push(...now); } }
    // what the calculation prefers, kept unless 24 runs with it come out worse than 24 without
    const unless = async (on, off) => { const all = () => true; r0 = often(r0, all, 24); await breath(); on(); const r = often(trialRun(), all, 24); await breath(); if (r && !better(met(r0), met(r))) r0 = r; else off(); };
    // whole: the attribute passives nothing hangs from, their points spent again on what raises Balanced the most, unless their
    // attributes are what a weapon, a gem or its supports need, or what they buy is worth less
    const over = () => { const A = forGems(ctx.sumOf(z), z.asc), n = {}; for (const h of z.gems) for (const s of h.supports || []) { const c = GEM[s] && colour(GEM[s]); if (c) n[c] = (n[c] || 0) + 1; }
      return Object.entries(n).reduce((t, [k, x]) => t + Math.max(0, x - Math.floor((A[k] || 0) / SK.support_capacity_per_attribute)), 0); };
    const made = snap();
    for (let k = 0; k < 6 && !me.stop; k++) {
      const was = snap(), v0 = f(), o0 = over(), e0 = resLack(z), d0 = dryOf(z).length, fits = () => lack(z) <= 0 && roomOf(z) >= 0 && resLack(z) <= e0 && dryOf(z).length <= d0 && over() <= o0;
      for (let id; (id = loose(new Set([ctx.rootOf(z), ...z.set1 || [], ...z.set2 || [], ...kept0])).find(x => ctx.N[x].type === 'attribute'));) { const had = snap(); ctx.setNodes(z, z.nodes.filter(x => x !== id)); if (!fits()) { put(had); kept0.add(id); } }
      if (z.nodes.length === was[0].nodes.length && spentOf(z) >= POINTS + pointsOf(z)) break;
      await spend(x => !was[0].nodes.includes(mind) && x[MIND] ? 0 : all(z, x)); if (me.stop) return null;
      if (!(fits() && above(f(), v0))) { put(was); break; }
    }
    // tested too (the Skeletal Reaver Infernalist's four points: its boss in 20 s, not 10, and .7 deaths a run, not none)
    const spent = snap(); if (r0 && JSON.stringify(spent) !== JSON.stringify(made)) { put(made); await unless(() => put(spent), () => put(made)); if (me.stop) return null; }
    // one that dies at all: a life flask that recovers part at once instead of more in all. The calculation does not tell them apart and neither is best for all (72 runs with each: Whirling Blades .49 deaths
    // and .26, Ethereal Knives .28 and .15, Gas Arrow .06 and .33). Last: made with it from the start every choice after it
    // changed, some for worse
    const F1 = z.items.flask1, IN = r0?.deaths > 0 && F1?.mods?.some(m => /^FlaskIncreasedRecoveryAmount/.test(m.id)) && !flaskOf(F1, ctx.sumOf(z)).always && rollable(F1.base).filter(m => /^FlaskPartialInstantRecovery/.test(m.id)).at(-1);
    if (IN) {
      const was = z.items; await unless(() => { z.items = { ...was, flask1: { ...F1, mods: F1.mods.map(m => /^FlaskIncreasedRecoveryAmount/.test(m.id) ? { id: IN.id, values: [...IN.values] } : m) } }; }, () => { z.items = was; }); if (me.stop) return null; }
    why.trial = r0 && { r: r0, swaps, free };
    why.ragers = rager && [rager, ragers(z, ctx.sumOf(z))]; fill(z, crowd()); herding = false;   // made: its minions in whole numbers
    // the mana has to last: one whose regeneration and leech still do not cover a skill's cost is not kept by Surprise me!
    // (another skill is tried); the build creator keeps it and says so
    const sum = ctx.sumOf(z), dry = dryOf(z);
    if (dry.length && !want) return null;
    const asc = ctx.ascs.find(a => a.name === z.asc), names = gs.map(labelOf);
    z.name = `${names.join(' + ')} · ${tn(asc)}`;
    const held = [...new Set(D.flatMap(h => statesOf(z, sum, h)))];
    z.conds = { ...Object.fromEntries(held.map(k => [k, true])), ...z.conds };
    z.notes = explain(z, { ...why, gs, D, both: (want?.both || want?.gains) && gs[1].name, g, F, pick, dry, held });
    for (const h of z.gems) { delete h.sub; delete h.all; }
    return z;
  }
  // what the build creator made and why, in the build's notes: how it plays, and each choice with the numbers it was made
  // by (the planner's: damage × toughness, Balanced, as the searches weigh it)
  function explain(z, { weapons, ascs, buffs, curses = [], partners = [], metas = [], passes, split, gs, D, g, F, pick, dry, held = [], trial = null, clear = null, cry = null, slayer = null, dropped = [], gains = null, charms = [], tough = false, both = '', herd: beside = [], ragers: raging = null }) {
    const sum = ctx.sumOf(z), asc = ctx.ascs.find(a => a.name === z.asc), cls = tn(asc.class_names) || asc.class, name = n => tn(GEM[n] || ctx.N[n] || baseOf({ base: n })) || n;
    const now = F(z), lost = y => now > 0 ? (now - F({ ...z, ...y })) / now : 0;   // what the build loses without something
    const pc = x => fmt(x * 100, Math.abs(x) < .01 ? 1 : 0) + '%', N = id => tn(ctx.N[id]), list = L => L.join(', ');
    const P = [t('How it plays')], W = [t('Why it was made this way')], dot = s => '• ' + s;
    // how it plays: each skill's damage and its kinds, the buffs, moving, the character; the mana only when it runs out
    for (const h of D) {
      const r0 = skill(h, z, sum);
      for (const key of h.all ? [null, ...subsOf(h, r0).map(y => y.key)] : [h.sub || null]) {   // made for all of them: each one's line
        // its kinds of damage a second: its hits', its damage over time's and its ailments' (Poison's chaos); a part dealt per hit, its hit's
        const X = key && subsOf(h, r0).find(y => y.key === key), r = X?.s || r0, per = r.dps == null ? 1 : r.speed || 0, D2 = r.dps == null ? {} : ailDot(r, z, sum), mid = ['physical', 'fire', 'cold', 'lightning', 'chaos'].map(k => [k, (r.hits?.[k] ? (r.hits[k][0] + r.hits[k][1]) / 2 * per : 0) + (r.dot?.[k] || 0) + (D2[k] || 0)]).filter(x => x[1] > 0), all = mid.reduce((a, x) => a + x[1], 0), shown = mid.filter(x => x[1] >= all / 100);
        const nm = X ? `${name(h.name)} · ${tabName(X.tab, GEM[h.name])}` : labelOf(h);
        P.push(t(X && r.dps == null ? '{0}: {1} damage per hit' : '{0}: {1} damage per second', nm, fmt(dps(z, { ...h, all: false, sub: key || undefined }) * (h.name === RAGE && raging?.[1] || 1), 0)) + (all ? ' (' + shown.sort((p, q) => q[1] - p[1]).map(([k, v]) => `${fmt(v / all * 100, 0)}% ${t(k[0].toUpperCase() + k.slice(1))}`).join(', ') + ')' : ''));
      }
      for (const y of infused(r0, h, z, sum, foe())) P.push(t('{0} consumes a {1} Infusion in {2} of its uses: the {3} {5} leaves of its {4}.', name(h.name), t(y.el[0].toUpperCase() + y.el.slice(1)), pc(y.p), termOf('Remnant'), termOf({ cold: 'Freeze', fire: 'Ignite', lightning: 'Shock' }[y.el]), name('Siphon Elements')));
    }
    const RS = z.stance && fromStance(z, sum, g);
    if (RS) P.push(t('Use {0} and hold it to enter {1}, then {2} from it, in turn: {3} damage per second against one enemy.', name(z.stance), termOf('ReadyStance'), name(g.name), fmt(RS[0], 0)));
    if (PK) { const s = skill(g, z, sum), v = RS ? RS[1] : (s.dps || 0) * hitsIn(PK, z, sum, g, s);
      P.push(t('Also counted against the {0} enemies placed in the Simulator: {1} damage per second against all of them.', PK.length, fmt(v, 0))); }
    const bv = new Map(buffs.filter(x => x[1] !== 'synergy').map(([n]) => [n, lost({ gems: z.gems.filter(x => x.name !== n) })]));
    { const T = z.gems.filter(h => h.name === TAMED); if (T.length) P.push(t('Beasts to capture with {0}, as many as your Spirit holds: {1}.', name('Tame Beast'), list(T.map(h => { const m = BEASTS.find(x => x.id === h.spectre); const a = m.areas?.find(x => /\(/.test(x)) || m.areas?.[0]; return a ? `${m.name} (${a})` : m.name; })))); }
    for (const h of z.gems) if (h.count > 1) P.push(t('{0} of {1}: as many as your Spirit holds.', h.count, labelOf(h)));
    { const S = z.gems.find(h => h.name === 'Spectre: {0}'), m = S && BINDABLE.find(x => x.id === S.spectre), a = m?.areas.filter(x => /\(/.test(x)).join(', '); if (m) P.push(t('Monster to bind with {0}: {1}.', name('Bind Spectre'), `${m.name}${m.variant ? ` · ${m.variant}` : ''}${a ? ` (${a})` : ''}`)); }
    if (z.gems.some(h => h.name === 'Rhoa Mount') && ['Bows', 'Spears'].includes(classOf(z.items.weapon))) P.push(t('Ride it: use {0} again once it is out, and shoot on the move. The test does not count the Heavy Stun from being hit while mounted: the game\'s tables do not say how much.', name('Rhoa Mount')));
    if (raging) P.push(t('Keep casting {0} near the enemies, with {1} on: each use also summons them, about {2} at once.', name(raging[0]), name('Raging Spirits'), fmt(raging[1], 0)));
    if (beside.length) P.push(t('Beside them, the build clears the test map faster: {0}.', list(beside.map(name))));
    if (buffs.length) P.push(t('Kept on by your Spirit: {0}.', list(buffs.map(([n]) => name(n) + (bv.get(n) > 0 ? ` +${pc(bv.get(n))}` : '')))));
    const more = buffs.filter(x => x[1] === 'spirit').map(([n]) => name(n)), sp = character(z, sum).spirit || 0;
    if (more.length) P.push(t('{0} fits with the Spirit of the gear (amulet, body armour): {1} Spirit in all.', list(more), fmt(sp, 0)));
    if (curses.length) P.push(t(foe() ? 'Curse {0}, the Simulator\'s enemy, with {1}: it lowers its resistances.' : 'Curse the enemies with {1}: it lowers their resistances.', foe()?.name || '', list(curses.map(n => { const x = lost({ gems: z.gems.filter(h => h.name !== n) }); return name(n) + (x > 0 ? ` +${pc(x)}` : ''); }))));
    for (const [m, n] of metas) { const x = lost({ gems: z.gems.filter(h => h.name !== m && h.name !== n) });
      P.push(t('Put {0} in {1}: what your skills do against {2} fills its Energy and it triggers it{3}.', name(n), name(m), foe()?.name || '', x > 0 ? ` +${pc(x)}` : '')); }
    for (const [n, K] of partners) { const x = lost({ gems: z.gems.filter(h => h.name !== n), conds: Object.fromEntries(Object.entries(z.conds || {}).filter(([k]) => !K.includes(k))) });
      P.push(t('Use {0} too: it causes what the build counts on ({1}){2}. It is ticked in the Conditions of the Skills tab.', name(n), list(stateTerms(K).length ? stateTerms(K) : K.map(k => termOf(k.replace(/^enemy:|^#/, '')))), x > 0 ? ` +${pc(x)}` : '')); }
    if (trial) { const { r, swaps, free } = trial, sec = x => fmt(x, x < 10 ? 1 : 0);
      P.push(t('Simulator test on {0} ({1} monsters, its boss among them, area level {2}, with every modifier of a tier {3} waystone at its strongest): cleared in {4} s.', r.foes.name, r.foes.n, r.foes.level, r.foes.tier, sec(r.map)));
      if (r.packs < r.map) P.push(t('Its packs in {0} s, its boss in {1} s.', sec(r.packs), sec(r.map - r.packs)));
      const PG = profile(GEM[g.name]);
      if (gains && PG.needsImpale) P.push(t('Use {0} on the enemies first: {1} makes its blades from the Impales it leaves.', name(gains[0]), name(g.name)));
      else if (gains && PG.needsGlory) P.push(t('Use {0} to build up the Glory {1} needs.', name(gains[0]), name(g.name)));
      else if (gains && PG.needsCombo) P.push(t('Use {0} to build up the Combo {1} needs.', name(gains[0]), name(g.name)));
      else if (gains) { const k = profile(GEM[gains[0]]).gain, c = chargeName(k[0].toUpperCase() + k.slice(1));
        P.push(gains[1] ? t('Use {0} on an enemy, then {1} on it, to gain the {2} {3} needs.', name(gains[1]), name(gains[0]), c, name(g.name)) : t('Use {0} to gain the {1} {2} needs.', name(gains[0]), c, name(g.name))); }
      const wall = PG.kind === 'wall' && PG.earthen && z.gems.filter(h => profile(GEM[h.name]).shatters).map(h => name(h.name));   // what shatters its Shield Wall
      if (wall?.length) P.push(t('Raise {0} on the enemies, then shatter it with {1}: its segments explode.', name(g.name), list(wall)));
      if (clear && !slayer && ['gas', 'oil'].includes(PG.ground)) P.push(t('Alternate {0} and {1}, which sets it alight: the build clears the test map faster.', name(g.name), name(clear)));
      else if (clear && !slayer && g.name === 'Tornado Shot') P.push(t('Fire {0} at the enemies, then shoot {1} through its Tornado, which copies the projectiles.', name(g.name), name(clear)));
      else if (clear && !slayer && PG.needsCorpse) P.push(t('Use {0} on the enemies and {1} on their corpses.', name(clear), name(g.name)));
      else if (clear && !slayer && PG.kind === 'lwarp') P.push(t('Wear the enemies down with {0}, then finish them with {1}.', name(clear), name(g.name)));
      else if (clear && !slayer && PG.holds) P.push(t('Keep {0} on the enemies and use {1} meanwhile.', name(g.name), name(clear)));
      else if (slayer || clear && !wall?.length) P.push(t('Use {0} on the packs and {1} on the bosses: the build clears the test map faster.', name(clear || g.name), name(slayer || g.name)));
      if (cry) P.push(t('Use {0} near the earthen pillars of {1} to shatter them.', name(cry), name(clear)));
      if (charms.length) P.push(t('Charms: {0}, against what cost it the most life in that test.', list(charms)));
      if (dropped.length) P.push(t('Left out after that test (it clears as fast without, with fewer buttons): {0}.', list(dropped.map(name))));
      if (both) P.push(t('Its passives and gear were chosen again for {0} and {1} together, as that test uses both.', name(g.name), name(both)));
      if (tough) P.push(t('It died in that test, so its passives and gear were chosen again with more weight on toughness: it dies less now.'));
      if (r.runs > 1) P.push(t('Its seconds: the mean of {0} tests on other random numbers.', r.runs));
      if (r.died) P.push(r.runs > 1 ? t('It died {0} times in those {1} tests: its defences do not hold up on the hardest maps.', r.died * r.runs, r.runs) : t('It died {0} times in that test: its defences do not hold up on the hardest maps.', r.died));
      if (swaps.length) P.push(t('Changed after that test (it clears faster or dies less): {0}.', list(swaps.map(([a, b]) => `${!b.length ? '− ' + name(a) : a ? name(a) + ' → ' : '+ '}${[b].flat().map(name).join(' + ')}`))));
      if (free.length) P.push(t('Taken as well, free and no slower in that test: {0}.', list(free.map(name)))); }
    P.push(t('Character: {0}.', list(['life', 'es', 'armour', 'evasion', 'res', 'move'].map(k => [k, score(k, z, sum)]).filter(([, v]) => v > 0).map(([k, v]) => `${t(OBJECTIVES[k].label)} ${fmt(v, 0)}${OBJECTIVES[k].unit || ''}`))));
    const il = stateTerms(held);
    if (held.length) P.push(t('Counted as while you fight: the skills just used, and enemies with the ailments their hits inflict{0}. They are ticked in the Conditions of the Skills tab: untick what does not hold.', il.length ? ` (${list(il)})` : ''));
    { const R = Object.entries(resShort(z)); if (R.length) P.push(t('The gear does not bring the resistances where they have to be (75%, chaos 50%): {0}.', list(R.map(([k, d]) => t(k[0].toUpperCase() + k.slice(1)) + ' −' + fmt(d, 0) + '%')))); }
    const lifeDry = dry.filter(h => skill(h, z, sum).lifeCost > 0), manaDry = dry.filter(h => !lifeDry.includes(h));
    if (manaDry.length) P.push(t('The mana does not last for {0}: its regeneration and leech do not cover the cost.', list(manaDry.map(h => name(h.name)))));
    if (lifeDry.length) P.push(t('The life does not last for {0}: its regeneration and leech do not cover its life cost.', list(lifeDry.map(h => name(h.name)))));
    // why: the weapon, the ascendancy, the passives that give the most, the supports (each by what it adds)
    const same = weapons.length > 1 && !above(weapons[0][1].v, weapons[1][1].v) && weapons[0][1].n === weapons[1][1].n;   // the weapon does not change the skills' damage (spells)
    if (z.items.weapon && weapons.length) W.push(t(same ? 'Weapon: {0} (the skills deal the same with any).' : 'Weapon: {0}, the kind that deals the skills the most damage.', t(classOf(z.items.weapon))));
    { const II = z.gems.filter(h => h.wset === 2); if (z.swap?.weapon && II.length) W.push(t('Weapon set II: {0}, for {1}, which the weapon in hand cannot use (the game swaps to it for that skill). The other skills that need a weapon are used with set I.', t(classOf(z.swap.weapon)), list(II.map(h => name(h.name))))); }
    if (z.items.weapon && classOf(z.items.offhand) === classOf(z.items.weapon)) W.push(t('One in each hand: the skills use them in turn, and {0}.', sum.keystone_giants_blood ? t('Giant\'s Blood holds a two-handed one in one hand') : t('their modifiers that do not affect the weapon alone count twice')));
    const best = Math.max(...ascs.map(x => x[1]));
    W.push(pick && !pick.startsWith('class:') ? t('{0}, {1}: as you picked.', cls, tn(asc))
      : t('Ascendancy: {0}, the best for damage and toughness', tn(asc)) + (ascs.length > 1 && best > 0 ? ` (${ascs.sort((p, q) => q[1] - p[1]).slice(0, 3).map(([a, v]) => `${tn(a)} ${fmt(Math.max(0, v) / best * 100, 0)}`).join(' · ')})` : '') + '.');
    const an = z.ascNodes.filter(id => ctx.N[id]?.type === 'notable' && !ctx.N[id].option);
    const big = [...z.nodes.filter(id => ['notable', 'keystone'].includes(ctx.N[id]?.type)).map(id => [id, lost({ nodes: z.nodes.filter(n => n !== id) })]),
      ...an.map(id => [id, lost({ ascNodes: z.ascNodes.filter(n => n !== id) })])].filter(x => x[1] > 0).sort((p, q) => q[1] - p[1]).slice(0, 5);
    if (big.length) W.push(t('Key passives (what the build loses without each): {0}.', list(big.map(([id, x]) => `${N(id)} −${pc(x)}`))));
    if (passes?.[0]) W.push(t('Gone over again {0} times once made (the tree\'s ways shortened and the passives that gave the least, then the gear and the supports): Balanced +{1}.', passes[0], pc(passes[2] / passes[1] - 1)));
    if (split) W.push(t('{0} in a jewel socket: the tree also grows from another class start, {1} passives fewer on the way.', uniqueName('Split Personality'), split));
    const uniqJ = Object.entries(z.items).filter(([k, it]) => k.startsWith('jewel:') && it?.unique && it.unique !== 'Split Personality').map(([, it]) => it.unique);   // those it has in the end (Split Personality may have taken one's socket)
    if (uniqJ.length) W.push(t('Unique jewels, each in the socket where it gives the most: {0}.', list(uniqJ.map(uniqueName))));
    const none = gs.filter(h => !D.includes(h) && h.name !== raging?.[0] && h.name !== 'Rhoa Mount'); if (none.length) W.push(t('{0}: no damage the planner can work out, so the choices do not weigh it.', list(none.map(h => name(h.name)))));
    for (const h of D) if (h.supports.length) {   // each support by what it added to those picked before it
      let was = balOf(z, sum, { ...h, supports: [] });
      W.push(t('Supports of {0}: {1}.', name(h.name), list(h.supports.map((n, i) => { const v = balOf(z, sum, { ...h, supports: h.supports.slice(0, i + 1) }), x = was > 0 ? v / was - 1 : 0; was = v; return `${name(n)} +${pc(Math.max(0, x))}`; }))));
    }
    for (const h of z.gems) if (!D.includes(h) && h.supports.length) {   // those of a buff or the movement skill: what each adds to the build, or else just its name
      const at = k => F({ ...z, gems: z.gems.map(x => x === h ? { ...h, supports: h.supports.slice(0, k) } : x) });
      let was = at(0);
      W.push(t('Supports of {0}: {1}.', labelOf(h), list(h.supports.map((n, i) => { const v = at(i + 1), x = was > 0 ? v / was - 1 : 0; was = v; return x > 5e-4 ? `${name(n)} +${pc(x)}` : name(n); }))));
    }
    const bare = z.gems.filter(h => !D.includes(h) && !h.supports.length && !GEM[h.name]?.cannot_be_supported);   // what they do, the calculation cannot weigh
    if (bare.length) W.push(t('No supports for {0}: none raises a number the planner works out; pick them yourself.', list(bare.map(labelOf))));
    return [...P, ...W].map((s, i) => i && i !== P.length ? dot(s) : s).join('\n');
  }
  let mkMsg = '', mkWhy = '';   // what the last build made was, or why none came out; and how it was made
  async function runSurprise(want = null) {
    const me = { stop: false }, veil = veilOf(me, t('This can take several minutes.'));
    let z = null;
    try {
      await new Promise(r => setTimeout(r, 30));   // the veil gets on screen first
      for (let i = 0; i < (want ? 1 : 5) && !z && !me.stop; i++) { herding = true; try { z = await surprise(me, veil, want); } finally { herding = false; } }
    } finally { veil.remove(); }
    if (me.stop) return;
    if (z) ctx.add(z);   // the new build saved and open
    mkWhy = z ? z.notes : '';
    mkMsg = z ? `${t('«{0}» is saved and open: try it in the planner and the simulator.', z.name)} ${t('How it was made is also in its notes.')}`
      : want ? t('No build came out for these skills: none of them deals damage the planner can work out with a weapon they can all be used with.') : t('No build that works came out: try again.');
    renderMaker();
  }

  // ---------- the Build creator tab (ctx.maker): the skills listed, the class or ascendancy, Create build; and Surprise me!
  const MK = ctx.maker;
  const PICK = Object.values(GEM).filter(x => x.kind !== 'support' && x.source === 'gem_cutting' && !x.nodes && !x.tags?.includes('meta')).sort((p, q) => tn(p).localeCompare(tn(q)));
  S.mk = { names: [], pick: '', subs: {}, ...S.mk };   // as saved: only skills and choices this data still has
  S.mk.names = (Array.isArray(S.mk.names) ? S.mk.names : []).filter(n => PICK.some(x => x.name === n));
  if (S.mk.pick && !ctx.ascs.some(a => S.mk.pick === a.name || S.mk.pick === 'class:' + a.class)) S.mk.pick = '';
  // the skills of a gem that deal damage besides its own (calc.js subsOf: Ancestral Cry's Volcanic Steps and Eruption), with
  // one of its weapons in hand: the build can be made for one of them
  const subMemo = new Map();
  const subsFor = n => { if (!subMemo.has(n)) { const g = gemOf(n), A = armsFor(n), b = { ...ctx.blank(), level: LEVEL, gems: [g], items: armed(A?.weapons?.[0], A?.shields) };
    subMemo.set(n, subsOf(g, skill(g, b, ctx.sumOf(b)), true).map(y => [y.key, tabName(y.tab, GEM[n])])); } return subMemo.get(n); };
  S.mk.subs = Object.fromEntries(Object.entries(S.mk.subs && typeof S.mk.subs === 'object' ? S.mk.subs : {}).filter(([n, k]) => S.mk.names.includes(n) && (k === '*' || subsFor(n).some(([x]) => x === k))));
  function renderMaker() {
    const M = S.mk, classes = [...new Set(ctx.ascs.map(a => a.class))];
    MK.innerHTML = `<div class="opt"><section><h3>${t('Build creator')}</h3>
      <p class="note">${t('A new character for the skills you list: the weapon, tree, gear, buffs and supports that give them the most damage and toughness.')}</p>
      <div class="optrow"><label>${t('Skills')} <input data-mkfind list="mkGems" placeholder="${esc(t('Add a skill…'))}" autocomplete="off"></label>
        <datalist id="mkGems">${PICK.filter(x => !M.names.includes(x.name)).map(x => `<option value="${esc(tn(x))}"></option>`).join('')}</datalist></div>
      <div class="optrow">${M.names.map((n, i) => { const L = subsFor(n);
        return `<span class="fchip">${esc(tn(GEM[n]))}${L.length ? ` <select data-mksub="${esc(n)}" title="${esc(t('The damage the build is made for'))}">${opt('', tn(GEM[n]), !M.subs[n])}${L.map(([k, label]) => opt(k, label, M.subs[n] === k)).join('')}${opt('*', t('All of them'), M.subs[n] === '*')}</select>` : ''}<button data-do="mkdel" data-i="${i}" title="${esc(t('Remove'))}">✕</button></span>`; }).join(' ')}</div>
      <div class="optrow"><label>${t('Class and ascendancy')} <select data-mkpick>${opt('', t('The one that suits the skills best'), !M.pick)}${classes.map(c => {
        const L = ctx.ascs.filter(a => a.class === c), name = tn(L[0].class_names) || c;
        return `<optgroup label="${esc(name)}">${opt('class:' + c, t('{0}: its best ascendancy', name), M.pick === 'class:' + c)}${L.map(a => opt(a.name, tn(a), M.pick === a.name)).join('')}</optgroup>`; }).join('')}</select></label></div>
      <div class="optrow"><button class="optgo" data-do="make"${M.names.length ? '' : ' disabled'}>${t('Create build')}</button></div>
      ${mkMsg ? `<p class="optmsg">${esc(mkMsg)}</p>` : ''}${mkWhy ? `<div class="mkwhy">${mkWhy.split('\n').map(l => l.startsWith('•') ? esc(l) : `<b>${esc(l)}</b>`).join('\n')}</div>` : ''}</section>
      <section><h3>${t('Surprise me!')}</h3>
      <p class="note">${t('The same, around one skill picked at random, at level {0}. It is saved as a new build; your other builds do not change.', LEVEL)}</p>
      ${foe() ? `<p class="note">${t('Damage against {0}, the Simulator\'s enemy: untick it there for the number of the game\'s skill window.', esc(foe().name))}</p>` : ''}
      <div class="optrow"><button class="optgo" data-do="surprise">${t('Surprise me!')}</button></div></section></div>`;
  }
  MK.oninput = e => {   // a skill of the list typed or picked whole: added
    const x = e.target; if (!('mkfind' in x.dataset)) return;
    const v = x.value.trim().toLowerCase(), g = v && PICK.find(y => tn(y).toLowerCase() === v || y.name.toLowerCase() === v);
    if (!g || S.mk.names.includes(g.name)) return;
    S.mk.names.push(g.name); keep(); mkMsg = ''; renderMaker(); MK.querySelector('[data-mkfind]')?.focus();
  };
  MK.onchange = e => { const d = e.target.dataset; if ('mkpick' in d) { S.mk.pick = e.target.value; keep(); }
    if ('mksub' in d) { if (e.target.value) S.mk.subs[d.mksub] = e.target.value; else delete S.mk.subs[d.mksub]; keep(); } };
  MK.onclick = e => {
    const btn = e.target.closest('[data-do]'); if (!btn || btn.disabled) return;
    if (btn.dataset.do === 'mkdel') { delete S.mk.subs[S.mk.names.splice(+btn.dataset.i, 1)[0]]; keep(); renderMaker(); }
    if (btn.dataset.do === 'make' && S.mk.names.length) runSurprise({ names: [...S.mk.names], pick: S.mk.pick, subs: { ...S.mk.subs } });
    if (btn.dataset.do === 'surprise') runSurprise();
  };

  // ---------- the searches stay apart: a change of the build keeps each result it does not undo, worked out again for the
  // build as it is now (supports applied: the tree's path stays; a path applied: the supports found stay)
  const treeOf = b => JSON.stringify([b.asc, b.nodes, b.set1, b.set2, b.attrs, b.ascNodes]);
  function keepTree(b) {
    if (T.tree !== treeOf(b) || skills(b).indexOf(pickOf(b)) !== T.gi) return null;
    const after = withPath(b, T.r, T.fresh), g = pickOf(b), empty = new Set(ctx.sockets(after).filter(id => !after.items?.['jewel:' + id]));
    const buy = (T.buy || []).filter(x => empty.has(x.id)).map(x => { const y = { ...after, items: { ...after.items, ['jewel:' + x.id]: x.it } }; return { ...x, v: T.F(y, ctx.sumOf(y), g) }; });
    return { ...T, rev: ctx.rev(), after, buy };
  }
  function keepSup(b) {
    const g = pickOf(b); if (U.r.error || skills(b).indexOf(g) !== U.gi || g.name !== U.name) return null;
    const sum = ctx.sumOf(b), f = names => U.F(b, sum, { ...g, supports: names });
    const r = { ...U.r, base: f([]), combos: U.r.combos.map(c => ({ ...c, value: f(c.names) })), singles: U.r.singles.map(x => ({ ...x, value: f([x.name]) })) };
    return { ...U, rev: ctx.rev(), r };
  }

  // ---------- the screen
  function render() {
    const b = ctx.build();
    if (at !== ctx.id()) { at = ctx.id(); typed = {}; msg = {}; T = U = null; }
    if (T && T.rev !== ctx.rev()) T = keepTree(b);
    if (U && U.rev !== ctx.rev()) U = keepSup(b);
    netStart();
    const g = pickOf(b), sum = ctx.sumOf(b), list = skills(b), top = el.scrollTop, groups = goalList(b, sum), gs = goalsNow(b, sum), on = new Set(gs.map(x => x.id));
    // why the searches cannot run: no objective (none the skill has), or one of several at 0
    const zero = zeroOf(gs, b, sum, g), why = !gs.length ? t(whyNot('dps', b, sum, g) || 'Pick at least one objective') : zero ? zeroText(zero) : null;
    const keys = new Set(gs.map(x => x.key));
    // the same order whatever the skill: the skill, the objectives (its skills side by side, the character's under them),
    // then the numbers now and the notes
    const box = G => `<div class="optgoalg"><h4>${esc(G.name)}</h4>${G.items.map(x => `<label class="chk"${x.tip ? ` title="${esc(x.tip)}"` : ''}><input type="checkbox" data-goal="${esc(x.id)}"${on.has(x.id) ? ' checked' : ''}> ${esc(x.label)}</label>`).join('')}</div>`;
    el.innerHTML = `<div class="opt"><section class="opthead">
      <div class="optrow"><label>${t('Skill')} ${list.length ? `<select data-gem>${list.map((x, i) => { const M = usedBy(b, b.gems.indexOf(x)); return opt(i, M ? t('{0} (in {1})', tn(GEM[x.name]), tn(GEM[M.name]) || M.name) : tn(GEM[x.name]), x === (g?.of || g)); }).join('')}</select>` : `<span class="note">${t('Add a skill to the build first')}</span>`}</label></div>
      <details class="optgoals"${S.goalsOpen ? ' open' : ''}><summary><span>${t('Objectives')}:</span> <b>${gs.length ? gs.map(x => esc(x.text)).join(' + ') : t('Pick at least one objective')}</b></summary>
        <div class="optgoals-skill">${groups.slice(0, -1).map(box).join('')}</div><div class="optgoalc">${box(groups.at(-1))}</div></details>
      <div class="optnow">${why ? (list.length || gs.length ? `<span class="note">${esc(why)}</span>` : '') : `${t('Now')}: ${gs.map(x => `${gs.length > 1 ? esc(x.text) + ': ' : ''}<b>${show(x.key, b, withSub(g, x.sub), sum)}</b>`).join(' · ')}`}</div>
      ${kindsOf(b, sum, g).length ? `<div class="optrow">${chk('charges', S.charges, t('Count the charges the skill consumes as the most you can hold'), t('Unticked: as many as the Conditions of the Skills tab say.'))}</div>${chargesNote(b, g, sum)}` : ''}
      ${statesOf(b, sum, g, true).length ? `<div class="optrow">${chk('states', S.states, t('Count the states the skill keeps up itself as held'), t('Unticked: only what the Conditions of the Skills tab say.'))}</div>` : ''}
      ${foe() ? `<p class="note">${t('Damage against {0}, the Simulator\'s enemy: untick it there for the number of the game\'s skill window.', esc(foe().name))}</p>` : ''}
      ${Object.keys(NOTES).filter(k => keys.has(k)).map(k => `<p class="note">${t(NOTES[k])}</p>`).join('')}
      ${gs.length > 1 ? `<p class="note">${t('Several objectives: each counts as its change against the build it starts from, all weighted the same (the geometric mean of the changes), so +10% of one is worth as much as +10% of another.')}</p>` : ''}</section>
      ${treeCard(b, g, why)}${supCard(b, g, sum)}${gearCard(b, gearGem(b))}</div>`;
    el.scrollTop = top;
  }
  el.oninput = e => {   // the search over the list of modifiers: only those with its words
    const x = e.target; if (!('likefind' in x.dataset)) return;
    const q = x.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for (const o of el.querySelectorAll('.likeopts button')) o.hidden = !q.every(w => o.textContent.toLowerCase().includes(w));
  };
  el.addEventListener('toggle', e => { if (e.target.classList?.contains('optjx')) { S.jxOpen = e.target.open; keep(); } if (e.target.classList?.contains('optgoals')) { S.goalsOpen = e.target.open; keep(); } }, true);   // the special jewels' list stays as left
  el.onchange = e => {
    const x = e.target, d = x.dataset;
    let other = false;   // the tree search in progress is for something else now
    msg = {};
    if (d.s) { S[d.s] = x.value; if (d.s === 'mode') delete typed.points; if (d.s === 'mode' || d.s === 'pref') { T = null; other = true; } }
    else if (d.goal) { const b = ctx.build(), now = goalsNow(b, ctx.sumOf(b)).map(x => x.id).filter(id => id !== d.goal); S.goals = x.checked ? [...now, d.goal] : now; S.goalsOpen = true; T = U = null; other = true; delete S.gear; }
    else if (d.n) { if (x.value === '') delete typed[d.n]; else typed[d.n] = +x.value; if (d.n === 'lvl' && x.value === '') typed.lvl = 0; if (d.n === 'sockets') U = null; if (d.n === 'points') { T = null; other = true; } }
    else if (d.c) { S[d.c] = x.checked; U = null; if (d.c === 'charges' || d.c === 'states') { T = null; other = true; } }
    else if (d.jx) { S.jx = { ...S.jx, [d.jx]: !x.checked }; S.jxOpen = true; T = null; other = true; }
    else if ('gem' in d) { S.gem[ctx.id()] = +x.value; delete typed.sockets; T = U = null; other = true; }
    else if ('cls' in d) S.cls[gearSel(ctx.build()).slot] = x.value;
    else if (d.like != null) { const l = likeOf(gearSel(ctx.build()).slot)[+d.like]; if (l) l.value = +x.value || 0; }
    else return;
    if (run && other) run.stop = true;
    keep(); render();
  };
  el.onclick = async e => {
    if (likeOpen && !e.target.closest('.likepick')) { likeOpen = false; render(); }   // a click elsewhere closes the list
    const btn = e.target.closest('[data-do]'); if (!btn || btn.disabled) return;
    const what = btn.dataset.do, b = ctx.build();
    msg = {};
    if (what === 'tree') return runTree();
    if (what === 'stop') { if (run) run.stop = true; return; }
    if (what === 'sup') return runSup();
    if (what === 'gear') return runGear();
    if (what === 'like') return runLike();
    const gs = gearSel(b), ls = gs.slot;
    if (what === 'likeOpen') { likeOpen = !likeOpen; render(); el.querySelector('[data-likefind]')?.focus(); return; }
    if (what === 'addlike') { const o = pickable(b, gs).find(o => String(lk(o)) === btn.dataset.k); likeOpen = false; if (o) { likeOf(ls).push({ hash: o.hash, en: o.en, text: o.text, value: 0 }); keep(); } return render(); }
    if (what === 'unlike') { likeOf(ls).splice(+btn.dataset.i, 1); keep(); return render(); }
    if (what === 'clearLike') { S.like[ls] = []; keep(); return render(); }
    if (what === 'fromWorn') { S.like[ls] = wornLines(b.items[ls]); keep(); return render(); }
    if (what === 'showTree' && T) return ctx.showOnTree(T.r.nodes);
    if (what === 'jxAll' || what === 'jxNone') { S.jx = what === 'jxAll' ? {} : Object.fromEntries(JX.map(k => [k, true])); S.jxOpen = true; T = null; if (run) run.stop = true; keep(); return render(); }
    if (what === 'showSock' && T?.buy?.[+btn.dataset.i]) return ctx.showOnTree([T.buy[+btn.dataset.i].id]);
    if (what === 'buyJewel' && T?.buy?.[+btn.dataset.i]) {   // in an empty socket of the path: it stays there until the path is applied
      const x = T.buy[+btn.dataset.i];
      msg.tree = t('{0} put in a jewel socket.', uniqueName(x.name));
      return ctx.change(b => { (b.items ||= {})['jewel:' + x.id] = structuredClone(x.it); });
    }
    if (what === 'applyTree' && T) {
      const { r, fresh } = T, had = spentOf(b);
      if (fresh && had && await ask(t('Replace the current tree? {0} allocated points will be removed.', had), t('Replace')) !== 0) return;
      if (T?.r !== r) return;   // the build changed while the question was open
      // a level typed or imported (Manual) too low for the points spent goes up to the level they need, with a warning
      const z = withPath(b, r, fresh), need = requiredLevel(spentOf(z) - pointsOf(z)), up = b.lvl && b.lvl < need ? need : 0;
      msg.tree = t('{0} passives added to the tree.', r.nodes.length);
      if (up) msg.lvl = t('The character level was changed to {0} to fit these points.', up);
      ctx.change(b => { Object.assign(b, { nodes: z.nodes, set1: z.set1, set2: z.set2, attrs: z.attrs }); if (up) b.lvl = up; });
    }
    if (what === 'useSup' && U) {
      const names = U.r.combos[+btn.dataset.i]?.names, i = skills(b).indexOf(pickOf(b)); if (!names) return;
      msg.sup = t('Supports changed: {0}.', names.map(n => tn(GEM[n])).join(', '));
      ctx.change(b => { const g = skills(b)[i], m = g.meta && b.gems.find(x => x.name === g.meta);   // in a meta gem: the supports go in its sockets
        const to = m || g, held = m ? b.gems.filter(x => x.meta === m.name).length : 0;
        to.sockets = Math.max(to.sockets ?? 2, names.length + held); to.supports = [...names]; });
    }
    if (what === 'equip') {
      const sel = gearSel(b), l = G[gearKey(b, sel) + (likeNow(sel) ? '|like' : '')]?.res.found[+btn.dataset.i], item = l?.item; if (!item) return;
      // a rare keeps its name, as one read from the game's text does
      ctx.change(b => wear(b, sel.slot, { ...structuredClone(item), ...l.name && !item.unique && { name: l.name } }, ctx.sumOf(b).keystone_giants_blood));   // the one it wore stays in the saved items
    }
  };
  render.money = () => CURRENCY.map(c => [c, moneyName(c)]);
  render.price = priceHtml;
  render.maker = renderMaker;
  // from the Equipment tab: items better than the one worn in `slot`, up to that price (trade.js findBetter), in the
  // league and with the sellers picked here. -> its answer and the league, or { error } (the text to show)
  render.better = async (slot, max, currency, base, skip, use, tick) => {
    const b = ctx.build();
    try {
      const ls = net?.leagues?.length ? net.leagues : await leagues(), league = ls.includes(S.league) ? S.league : ls[0];
      const res = await findBetter({ league, item: b.items[slot], base, skip, price: { max: +max || 0, currency: CURRENCY.includes(currency) ? currency : '' }, req: reqFor(b, slot, use),
        state: STATUS[S.state] ? S.state : 'securable', tick: (text, ...a) => tick(t(text, ...a)) });
      return { ...res, league };
    } catch (e) { if (!e.kind) throw e; return { error: errText(e) }; }
  };
  return render;
}
