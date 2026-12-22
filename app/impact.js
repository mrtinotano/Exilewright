// What a change does to the build: the character panel numbers and every skill's DPS, before and after it
// (two calc.js snapshot()s). The tree tooltip (a passive and the path to it), the item editor and the support
// picker all show these rows.
import { t, esc, fmt } from './i18n.js';

// [snapshot key, label, decimals, unit]; the labels are ones the character panel already uses
const ROWS = [
  ['life', 'Life'], ['es', 'Energy Shield'], ['mana', 'Mana'], ['spirit', 'Spirit'],
  ['armour', 'Armour'], ['evasion', 'Evasion'], ['block', 'Block', 0, '%'],
  ['fire', 'Fire Resistance', 0, '%'], ['cold', 'Cold Resistance', 0, '%'], ['lightning', 'Lightning Resistance', 0, '%'], ['chaos', 'Chaos Resistance', 0, '%'],
  ['str', 'Strength'], ['dex', 'Dexterity'], ['int', 'Intelligence'], ['tribute', 'Tribute'],
  ['lifeRegen', 'Life Recovery per second from Regeneration', 1], ['esRecharge', 'Energy Shield Recharge per second', 1],
  ['move', 'Base Movement Speed', 0, '%'], ['accuracy', 'Accuracy'],
];
const MAX_SKILLS = 3;   // skills listed per change, biggest difference first
const MAX_WIN = 6;      // other numbers of the skills' windows listed per change, biggest share first
// window rows where less is better (a shorter cooldown, use time or delay, less reserved). ponytail: by the row id's
// words; a row named otherwise shows a fall in red
const LESS = /Time$|Cooldown$|Cost$|Reservation$|Delay$|Interval$|LifeLoss/;

// one changed number, or null if it would print as no change. pct: share of the old value (null when there was none
// or the row is a percentage already)
function row(label, x, y, dec = 0, unit = '', dps = false) {
  if (x == null && y == null) return null;
  const d = (y || 0) - (x || 0);
  return Math.abs(d) < .5 / 10 ** dec ? null : { label, d, pct: unit || !x ? null : d / Math.abs(x) * 100, dec, unit, dps };
}
// rows that differ between two snapshots: skills first (what a change is usually taken for), then the panel order
// max: skills listed at most (the Optimizer's path: all of them)
export function diff(a, z, max = MAX_SKILLS) {
  // matched by name (a change can add or take away a skill's sub-skills), the same place first (two of the same gem)
  const skills = a.dps.map(([name, x, hit], i) => { const e = z.dps[i]?.[0] === name ? z.dps[i] : z.dps.find(w => w[0] === name), y = e?.[1];
    return row(t(hit || e?.[2] ? '{0} damage per hit' : '{0} DPS', name), x, y, Math.max(x || 0, y || 0) < 100 ? 1 : 0, '', true); })
    .filter(Boolean).sort((p, q) => Math.abs(q.d) - Math.abs(p.d)).slice(0, max);
  // the rest of each skill's window as it prints it, "4 seconds → 4.6 seconds" (a row it gains or loses: —)
  // the same change in several skills, one line ("Ancestral Cry, Infernal Cry: Ignite chance +0% → +30%")
  const grp = fmt(11111).replace(/\d/g, ''), num = s => parseFloat(String(s ?? '').replace('−', '-').replaceAll(grp || ',', '').replace(/[^\d.,-]/g, '').replace(',', '.')) || 0, G = new Map();
  for (const k of Object.keys({ ...a.win, ...z.win })) { const x = a.win?.[k], y = z.win?.[k]; if (x?.[2] === y?.[2]) continue;
    const p = num(x?.[2]), q = num(y?.[2]), txt = `${x?.[2] ?? '—'} → ${y?.[2] ?? '—'}`, key = (x || y)[1] + '|' + txt;
    if (!G.has(key)) G.set(key, { names: [], lab: (x || y)[1], txt, d: (q - p || (y ? 1 : -1)) * (LESS.test(k) ? -1 : 1), pct: p ? Math.abs((q - p) / p) * 100 : Infinity });
    G.get(key).names.push((x || y)[0]); }
  const win = [...G.values()].sort((p, q) => q.pct - p.pct).slice(0, max === Infinity ? Infinity : MAX_WIN).map(r => ({ label: `${r.names.join(', ')}: ${r.lab}`, txt: r.txt, d: r.d, pct: null }));
  return [...skills, ...win, ...ROWS.map(([k, label, dec, unit]) => row(t(label), a[k], z[k], dec, unit)).filter(Boolean)];
}
// DPS of one skill before and after (support picker)
export const dpsDiff = (x, y) => [row('DPS', x, y, Math.max(x || 0, y || 0) < 100 ? 1 : 0, '', true)].filter(Boolean);

const signed = (d, dec, unit = '') => (d > 0 ? '+' : '−') + fmt(Math.abs(d), dec) + unit;
const share = r => signed(r.pct, Math.abs(r.pct) < 10 ? 1 : 0, '%');
const cls = r => r.d > 0 ? 'up' : 'down';
// short form for lists: a skill by how much of its DPS changes, anything else by the amount
const brief = r => r.txt ? `${r.label}: ${r.txt}` : `${r.dps && r.pct != null ? share(r) : signed(r.d, r.dec, r.unit)} ${r.label}`;

// block for a tooltip or card: a title and one line per changed number (a note when nothing calculated changes)
export const impactHtml = (title, rows) => `<div class="imp"><div class="imph">${esc(title)}</div>${rows.length
  ? rows.map(r => `<div class="${cls(r)}"><span>${esc(r.label)}</span><b>${r.txt ? esc(r.txt) : signed(r.d, r.dec, r.unit)}${r.pct != null ? ` <small>${share(r)}</small>` : ''}</b></div>`).join('')
  : `<p>${t('No change in the calculated numbers')}</p>`}</div>`;
// with its share of the old value too, when there is one ("+394 Energy Shield (+1010%)")
const both = r => r.pct != null && !r.dps ? `${signed(r.d, r.dec, r.unit)} ${r.label} (${share(r)})` : brief(r);
// biggest gain first, down to the biggest loss: by the share of the old value, a percentage row by its points, a
// number that had no old value first among its sign
const worth = r => r.txt ? Math.sign(r.d) * 1e-6 : r.pct ?? (r.unit ? r.d : Math.sign(r.d) * 1e9);
export const byGain = rows => [...rows].sort((p, q) => worth(q) - worth(p));
// every change, one per line, gains first (empty when nothing changes); pct: with the share of each
export const impactList = (rows, pct = false) => rows.length ? `<div class="impv">${[...rows].sort((p, q) => (q.d > 0) - (p.d > 0)).map(r => `<div class="${cls(r)}">${esc((pct ? both : brief)(r))}</div>`).join('')}</div>` : '';
// the biggest changes on one line, for list entries (empty when nothing changes)
export const impactLine = (rows, max = 3, pct = false) => rows.length ? `<small class="impl">${rows.slice(0, max).map(r => `<i class="${cls(r)}">${esc((pct ? both : brief)(r))}</i>`).join('')}${rows.length > max ? '<i>…</i>' : ''}</small>` : '';
// the same as plain text (select options)
export const impactText = (rows, max = 2) => rows.slice(0, max).map(brief).join(', ');
