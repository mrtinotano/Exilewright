"""What the game's tables do not say, read from Path of Building 2's data (generated from the same tables -
"(c) Grinding Gear Games" - plus its own reading of them):
- ../available/pob2.json: for every support gem, what each of its stats does to the calculation (Damage MORE, Speed
  INC, a NeverCrit flag...), so calc.js need not guess it from the stat id; and which permanent quest rewards the
  campaign gives, with the choices among them; and which monster each minion gem raises.
- ../available/trade_mods.json: for every item modifier of items.json and unique_items.json, its English name and the
  number the official trade site gives each of its lines (the gear search, trade.js).
Everything else (gems per level, character constants, monsters) comes from the game itself: available.py.
Files are cached in ../pob2_cache so re-runs don't hit GitHub.
Usage: python -I pob2.py, after available.py and uniques.py"""
import json, os, re, time, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CACHE = os.path.join(ROOT, 'pob2_cache')
URL = 'https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/dev/src/Data/'
os.makedirs(CACHE, exist_ok=True)


# Path of Building 2 dropped its list of the campaign's rewards on 2026-12-19: read as it last was
AT = {'QuestRewards.lua': '053105e8227a01a31fc5b9f552bf0aa508afe440'}


def get(path):
    f = os.path.join(CACHE, path.replace('../', '').replace('/', '_'))
    if not os.path.exists(f) or time.time() - os.path.getmtime(f) > 7 * 86400:  # re-read after a week: patches change gems and modifiers
        req = urllib.request.Request(URL.replace('/dev/', f'/{AT[path]}/') + path if path in AT else URL + path, headers={'User-Agent': 'Mozilla/5.0 (personal build planner)'})
        d = urllib.request.urlopen(req, timeout=60).read()   # before the file is opened: a failed download keeps the one there
        open(f, 'wb').write(d)
    return open(f, encoding='utf8').read()


FUNC = re.compile(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'|--[^\n]*|\b(function|if|do|end)\b')


class Lua:
    """Just enough Lua to read the generated data tables: nested tables, strings, numbers, booleans; calls are skipped."""

    def __init__(self, src, at=0):
        self.s, self.i = src, at

    def ws(self):
        s = self.s
        while self.i < len(s):
            if s[self.i].isspace():
                self.i += 1
            elif s.startswith('--', self.i):
                self.i = s.find('\n', self.i) % (len(s) + 1)
            else:
                break

    def string(self):
        s, j = self.s, self.i + 1
        out = []
        while s[j] != '"':
            if s[j] == '\\':
                j += 1
                out.append({'n': '\n', 't': '\t'}.get(s[j], s[j]))
            else:
                out.append(s[j])
            j += 1
        self.i = j + 1
        return ''.join(out)

    def call(self):  # skip a balanced (...) argument list
        depth = 0
        while True:
            c = self.s[self.i]
            if c == '"':
                self.string()
                continue
            depth += (c == '(') - (c == ')')
            self.i += 1
            if not depth:
                return None

    def function(self):  # skip a function ... end body (the calculation hooks Path of Building adds to some skills)
        depth = 0
        while True:
            m = FUNC.search(self.s, self.i)
            self.i = m.end()
            if m.group(1):
                depth += -1 if m.group(1) == 'end' else 1
                if not depth:
                    return None

    def value(self):
        self.ws()
        s, c = self.s, self.s[self.i]
        if s.startswith('function', self.i):
            return self.function()
        if c == '{':
            return self.table()
        if c == '"':
            return self.string()
        m = re.compile(r'-?(?:\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)(?:\s*/\s*\d+\.?\d*)?').match(s, self.i)  # a number, or a plain a/b
        if m:
            self.i = m.end()
            a, _, b = m.group().partition('/')
            n = float(a) / float(b or 1)
            return int(n) if n == int(n) else round(n, 6)
        m = re.compile(r'[A-Za-z_][\w.]*').match(s, self.i)
        self.i = m.end()
        self.ws()
        if self.i < len(s) and s[self.i] == '(':
            return self.call()
        return {'true': True, 'false': False, 'nil': None}.get(m.group(), m.group().split('.')[-1])

    def table(self):
        s, keyed, arr = self.s, {}, []
        self.i += 1
        while True:
            self.ws()
            if s[self.i] == '}':
                self.i += 1
                break
            m = re.compile(r'([A-Za-z_]\w*)\s*=(?!=)').match(s, self.i)
            if s[self.i] == '[':
                self.i += 1
                k = self.value()
                self.ws()
                self.i = s.index('=', self.i) + 1
                keyed[k] = self.value()
            elif m:
                self.i = m.end()
                keyed[m.group(1)] = self.value()
            else:
                arr.append(self.value())
            self.ws()
            if s[self.i] in ',;':
                self.i += 1
        if not keyed:
            return arr
        keyed.update({i + 1: v for i, v in enumerate(arr)})
        return keyed


def entries(src, var):
    """(id, table, position) for every `var["id"] = {...}` in a file."""
    for m in re.finditer(r'^' + var + r'\["([^"]+)"\]\s*=\s*(?=\{)', src, re.M):
        yield m.group(1), Lua(src, m.end()).value(), m.start()


dump = lambda o, name: json.dump(o, open(os.path.join(ROOT, 'available', name), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

# ---- support gems ---------------------------------------------------------------------------------------------------
# What a support gives the skill it is socketed in (supports have one level per tier): its description, and its stats.
# Where Path of Building 2 says what a stat does to the calculation (the support's own statMap, else SkillStatMap.lua:
# Damage MORE, Speed INC, a NeverCrit flag...) the stat is written as that mod - [name, MORE|INC|BASE|FLAG, value, flags,
# conditional] - so calc.js need not guess it from the stat id; conditional = only under a condition (enemy on low
# life, a buff being up...), which the app cannot assume. The stats it has no reading for keep their game id.
STAT_MAP = r'^%s\["([^"]+)"\] = \{\n(.*?)^%s\},'
MOD = re.compile(r'^\t+(mod|flag)\("(\w+)"(?:, "(\w+)", (nil|-?[\d.]+))?(.*)$', re.M)


def reading(body, val):
    div, mult = (re.search(r'^\t+' + k + r' = (-?[\d.]+)', body, re.M) for k in ('div', 'mult'))
    for call, name, kind, fixed, rest in MOD.findall(body):
        if call == 'mod' and not kind:  # a list of minion mods, a granted skill...: nothing the app calculates
            continue
        x = 1 if call == 'flag' else float(fixed) if fixed != 'nil' else val
        if not isinstance(x, (int, float)):
            continue
        x = x / float(div.group(1) if div else 1) * float(mult.group(1) if mult else 1)
        flags = sorted({f.lower() for f in re.findall(r'(?:ModFlag|KeywordFlag)\.(\w+)', rest)})
        # the conditions, as PoB2 tags them: [{type: ActorCondition, actor: enemy, var: Frozen}, {type: Condition, var:
        # HaveMaximumRage, neg: true}, {type: MultiplierThreshold, var: Rage, threshold: 10}, {type: DistanceRamp, ramp: ...}]
        cond = [Lua(rest, k.start()).value() for k in re.finditer(r'\{ ?type = ', rest)]
        yield [name, kind or 'FLAG', int(x) if x == int(x) else round(x, 4), flags, cond or 0]


shared = dict(re.findall(STAT_MAP % ('', ''), get('SkillStatMap.lua'), re.M | re.S))
support_names = {g['name'] for g in json.load(open(os.path.join(ROOT, 'available', 'gems.json'), encoding='utf8')) if g['kind'] == 'support'}
# PoB2 can still name a support as before a patch renamed it ("Pin I", 1.0's "Pin"): available.py's renamed_gems
renamed = json.load(open(os.path.join(ROOT, 'available', 'skills.json'), encoding='utf8')).get('renamed_gems', {})
# the stats each support has in the game's tables (constant, implicit, its first level's), with their numbers: PoB2 only
# says what a stat does. What it reads from a stat the gem no longer has is from before a patch and is left out (1.0's
# Brutality II gains 30% as extra physical; PoB2 still gave it its old 30% more physical damage too), and its numbers
# are the game's (1.0's Controlled Destruction 30% more, PoB2's 25%; a float stat's is BaseResolvedValues, as available.py)
def tab(t):
    return json.load(open(os.path.join(ROOT, 'tables', 'English', t + '.json'), encoding='utf8'))
_st, _ss, _ge, _gr, _bt = tab('Stats'), tab('GrantedEffectStatSets'), tab('GemEffects'), tab('GrantedEffects'), tab('BaseItemTypes')
_lv = {}
for r in sorted(tab('GrantedEffectStatSetsPerLevel'), key=lambda r: -r['GemLevel']):   # the first level last: it stays
    _lv[r['StatSet']] = {**dict(zip(r['AdditionalStats'] + r['FloatStats'], r['AdditionalStatsValues'] + r['BaseResolvedValues'])), **{k: 1 for k in r.get('AdditionalFlags') or []}}
game_stats = {}
for g in tab('SkillGems'):
    ids = game_stats.setdefault(_bt[g['BaseItemType']]['Name'], {})
    for e in g['GemEffects']:
        x = _gr[_ge[e]['GrantedEffect']]
        for i in [x['StatSet'], *(x['AdditionalStatSets'] or [])]:
            ids.update({**dict(zip(_ss[i]['ConstantStats'], _ss[i]['ConstantStatsValues'])), **{k: 1 for k in _ss[i]['ImplicitStats']}, **_lv.get(i, {})})
game_stats = {n: {_st[k]['Id']: x for k, x in d.items()} for n, d in game_stats.items()}
supports = {}
for path in ('Skills/sup_str.lua', 'Skills/sup_dex.lua', 'Skills/sup_int.lua'):
    src = get(path)
    found = list(entries(src, 'skills'))
    for n, (sid, s, pos) in enumerate(found):
        name = renamed.get(s.get('name'), s.get('name'))
        if not s.get('support') or name not in support_names or name in supports:
            continue
        sets = s.get('statSets') or {}
        st = (sets.get(1) if isinstance(sets, dict) else sets[0] if sets else None) or {}
        lv = st.get('levels') or {}
        lv = (lv.get(1) if isinstance(lv, dict) else lv[0] if lv else None) or {}
        lv = lv if isinstance(lv, dict) else {i + 1: v for i, v in enumerate(lv)}
        stats = {a: b for a, b in (st.get('constantStats') or [])}
        stats.update({stat: lv.get(i + 1, 1) for i, stat in enumerate(st.get('stats') or [])})  # no number: a flag
        G = game_stats.get(name, stats)
        stats = {k: G[k] for k in stats if k in G}   # only what the gem has today, with the game's number
        text = src[pos:found[n + 1][2] if n + 1 < len(found) else len(src)]
        text = text[text.find('statMap = {'):text.find('baseFlags = {')] if 'statMap = {' in text else ''
        own = dict(re.findall(STAT_MAP % ('\t' * 4, '\t' * 4), text, re.M | re.S))
        # each mod with the game stat it reads (calc.js uses the game's stat where it does not use the mod)
        mods = [[*m, stat] for stat in list(stats) if stat in own or stat in shared for m in reading(own.get(stat, shared.get(stat)), stats.pop(stat))]
        supports[name] = {k: v for k, v in {'text': s.get('description'), 'stats': stats, 'mods': mods}.items() if v}

# ---- campaign rewards -----------------------------------------------------------------------------------------------
# Which permanent quest rewards the campaign gives today, and which are one choice out of several. The game's table has
# the stats of each (skills.json quest_rewards, available.py) and of rewards it no longer gives, but not that.
# key = the name of the reward in a Path of Building 2 build (<Config>), level = its area's, options = as worded there
# (calc.js meets them with the game's stats line by line); the rewards that are passive points are the tree's business.
src = get('QuestRewards.lua')
quests = [{'key': 'quest' + q['Description'] + q['Area'] + q['Info'], 'act': q['Description'], 'area': q['Area'], 'info': q['Info'], 'level': q['AreaLevel'],
           'options': q.get('Options') or [q['Stat']], **({'pick': 1} if q.get('Options') else {})}
          for q in Lua(src, src.index('{')).value() if q['useConfig']]
# ...and the ones that are passive points: what Path of Building 2 estimates the level from (Build.lua EstimatePlayerProgress;
# act: its act, the Cruel ones after the three of Normal)
# (the area's level the game's: WorldAreas of 1.0 by its name and act; PoB2's are older, Keth 25 for 21. An area 1.0
# no longer has in that act keeps PoB2's)
_areas = {}
for r in tab('WorldAreas'): _areas.setdefault((r['Name'].lower(), r['Act']), r['AreaLevel'])
quest_points = [{'act': q['Act'] + (3 if q.get('Type') == 'Cruel' else 0), 'level': _areas.get((q['Area'].lower(), q['Act']), q['AreaLevel']), 'points': q['questPoints']}
                for q in Lua(src, src.index('{')).value() if q.get('questPoints')]
assert any(q['options'] == ['+30 to Spirit'] for q in quests) and any(q.get('pick') for q in quests), 'QuestRewards.lua'

# ---- minions ----------------------------------------------------------------------------------------------------------
# Which monster a minion gem raises: the game's link (DisplayMinionMonsterType) is empty in the dump, Path of Building 2
# writes it by hand (Export/Skills: #minionList, Export/Minions/Minions.txt: #monster <variety> <name>). The monster's own
# numbers are the game's (monsters.json). A skill named "Skeletal Warrior Minion" there is the gem "Skeletal Warrior"
variety = {n: v for v, n in re.findall(r'^#monster (\S+) (\w+)', get('../Export/Minions/Minions.txt'), re.M)}
gem_names = {g['name'] for g in json.load(open(os.path.join(ROOT, 'available', 'gems.json'), encoding='utf8'))}
minions = {}
for path in ('Skills/act_str.lua', 'Skills/act_dex.lua', 'Skills/act_int.lua', 'Skills/other.lua'):
    for name, body in re.findall(r'^skills\["\w+"\] = \{\s*name = "([^"]+)",(.*?)^\}', get(path), re.M | re.S):
        name = name if name in gem_names else name.removesuffix(' Minion')
        ids = [variety[x] for x in re.findall(r'"(\w+)"', (re.search(r'minionList = \{(.*?)\}', body, re.S) or [''] * 2)[1]) if x in variety]
        if ids and name in gem_names:
            minions.setdefault(name, ids)
assert minions['Raise Zombie'] == ['Metadata/Monsters/Zombies/PlayerSummoned/PlayerSummonedZombie_'] and 'Skeletal Warrior' in minions, 'Minions.txt / minionList'

# ---- stat sets the game's tables leave out ---------------------------------------------------------------------------
# A skill's second stat set that the dump does not have (Midnight Zenith's Crystal: its cold damage, life, duration,
# most): its constant stats and, per gem level, its stats (statInterpolation 1 = the number as it is)
def stat_set(path, skill, label):
    for sid, sk, _ in entries(get(path), 'skills'):
        if sid != skill:
            continue
        for st in sk['statSets'].values():
            if st['label'] == label:
                names = st['stats'] if isinstance(st['stats'], list) else [st['stats'][k] for k in sorted(k for k in st['stats'] if isinstance(k, int))]
                return {'constant': {k: v for k, v in st.get('constantStats', [])},
                        'levels': {n: {**dict(zip(names, (r[i + 1] for i in range(len(names)) if i + 1 in r))), **({'critChance': r['critChance']} if 'critChance' in r else {})}
                                   for n, r in st['levels'].items()}}


stat_sets = {'Midnight Zenith': {'Crystal': stat_set('Skills/other.lua', 'MidnightStarPlayer', 'Crystal')},
             'Tornado Shot': {'Tornado': stat_set('Skills/act_dex.lua', 'TornadoShotPlayer', 'Tornado')}}   # its tornado: copied projectiles, damage over time
assert stat_sets['Midnight Zenith']['Crystal']['levels'][20]['frost_wall_maximum_life'] == 4768, 'MidnightStarPlayer Crystal'
assert stat_sets['Tornado Shot']['Tornado']['constant']['base_number_of_projectiles'] == 3, 'TornadoShotPlayer Tornado'

# ---- Hollow Palm Technique --------------------------------------------------------------------------------------------
# The physical damage an unarmed attack that would use a Quarterstaff deals, by the skill's level (Misc.lua
# hollowPalmAddedPhys; not in the dumped tables): [min, max] per level from 1
src = get('Misc.lua'); at = src.index('data.hollowPalmAddedPhys'); hp = Lua(src, src.index('{', at)).value()
hollow_palm = [hp[k] for k in sorted(hp)] if isinstance(hp, dict) else hp
assert hollow_palm[0] == [11, 17] and len(hollow_palm) >= 20, 'Misc.lua hollowPalmAddedPhys'

dump({'source': 'Path of Building 2 (Skills/sup_*.lua, SkillStatMap.lua, QuestRewards.lua, Misc.lua, minion lists, stat sets) - game data (c) Grinding Gear Games',
      'supports': {k: supports[k] for k in sorted(supports)}, 'quests': quests, 'quest_points': quest_points, 'minions': minions, 'stat_sets': stat_sets, 'hollow_palm': hollow_palm}, 'pob2.json')
print(f'{len(supports)} of {len(support_names)} supports with stats; without: {", ".join(sorted(support_names - set(supports))[:15])}')
print(f'{len(minions)} minion gems with their monster')
print(f'{len(quests)} campaign rewards, {sum(1 for q in quests if q.get("pick"))} of them a choice')

# The trade site's stat of every modifier line. ModItem.lua / ModItemExclusive.lua (ModFlask, ModCharm, ModJewel), one modifier per row:
#   ["Strength1"] = { type = "Suffix", affix = "of the Brute", "+(5-8) to Strength", ..., tradeHashes = { [4080418644] = { "+(5-8) to Strength" }, } },
# -> id: [English name, [hash, lo, hi, lo, hi...] per line]: the site's stat is "explicit.stat_<hash>" and the numbers
# are those the line shows, in order ("(5-8)" is a roll, a bare number is fixed).
ROW = re.compile(r'^\t\["([^"]+)"\] = \{ (?:type = "\w+", )?affix = "([^"]*)".*?tradeHashes = \{ (.*?)\} \},?$', re.M)
SHOWN = re.compile(r'\((-?[\d.]+)-(-?[\d.]+)\)|(-?\d+(?:\.\d+)?)')
used = {a['id'] for a in json.load(open(os.path.join(ROOT, 'available', 'items.json'), encoding='utf8'))['affixes']}
used |= {m['id'] for u in json.load(open(os.path.join(ROOT, 'available', 'unique_items.json'), encoding='utf8')) for m in u['mods']}
num = lambda x: int(float(x)) if float(x) == int(float(x)) else float(x)
trade = {}
for path in ('ModItem.lua', 'ModItemExclusive.lua', 'ModFlask.lua', 'ModCharm.lua', 'ModJewel.lua'):  # a flask's, a charm's and a jewel's own modifiers have their files
    for mod, name, hashes in ROW.findall(get(path)):
        if mod in used:
            trade[mod] = [name] + [[int(h)] + [num(x) for a, b, c in SHOWN.findall(' '.join(re.findall(r'"((?:[^"\\]|\\.)*)"', lines))) for x in ((a, b) if a else (c, c))]
                                   for h, lines in re.findall(r'\[(\d+)\] = \{ (.*?) \},', hashes)]
dump({'source': 'Path of Building 2 game-data export (Mods, trade stat hashes) - (c) Grinding Gear Games', 'mods': {k: trade[k] for k in sorted(trade)}}, 'trade_mods.json')
print(f'{len(trade)} of {len(used)} item modifiers with their trade site stat; without: {", ".join(sorted(used - set(trade))[:15])}')
