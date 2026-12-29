"""Which mods each unique has. The game client has every unique mod (Mods.GenerationType 3) but not the unique -> mods
link (server side), so that link comes from poe2db.tw pages; each mod is then matched to the game's own Mods row by
family + stats + value ranges. Anything that doesn't match exactly is listed as unmatched, never guessed.
Pages are cached in ../poe2db_cache so re-runs don't hit the site. Writes ../available/unique_items.json
Usage: python -I uniques.py"""
import html, json, os, re, subprocess, sys, time, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CACHE = os.path.join(ROOT, 'poe2db_cache')
os.makedirs(CACHE, exist_ok=True)
load = lambda t: json.load(open(os.path.join(ROOT, 'tables', 'English', t + '.json'), encoding='utf8'))


def get(page):
    f = os.path.join(CACHE, re.sub(r'[^\w.-]', '_', page) + '.html')
    if not os.path.exists(f) or time.time() - os.path.getmtime(f) > 7 * 86400:  # re-read after a week: patches change uniques
        req = urllib.request.Request('https://poe2db.tw/us/' + page, headers={'User-Agent': 'Mozilla/5.0 (personal build planner)'})
        data = urllib.request.urlopen(req, timeout=30).read()
        open(f, 'wb').write(data)
        time.sleep(1)  # be gentle with the site
    return open(f, encoding='utf8').read()


text = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s)).strip()


def picks_of(doc):   # how many of its list a unique has, by affix ('any' when not told): the item's lines in [] (its first box)
    # "[3 Random Socket Modifiers]": 3; "[Random Curse]", "[Azmeri Spirit]": 1; "[Custom Desecrated prefix]": 1 prefix
    out, seen = {}, set()
    for li in re.findall(r'class="explicitMod">(.*?)</div>', doc, re.S):
        line = text(li)
        if line in seen and not line.startswith('[Custom'):   # the page's second box (its Runeforged one) says the same
            break
        seen.add(line)
        b = re.search(r'\[([^\]]*[A-Za-z][^\]]*)\]', line)   # (not a number: Against the Darkness's radius [1000])
        if b:
            n, k = re.match(r'(\d+) Random', b.group(1)), re.search(r'(prefix|suffix)$', b.group(1))
            key = k.group(1) if k else 'any'
            out[key] = out.get(key, 0) + (int(n.group(1)) if n else 1)
    return out
norm = lambda s: re.sub(r'\s+', ' ', s.replace('_', ' ')).strip().lower()

stats, fams, mods = load('Stats'), load('ModFamily'), load('Mods')
by_family = {}
no_family = [m for m in mods if m['GenerationType'] == 3 and not m['Families']]   # 1.0 has some without (Fidelio's Curtain Call)
for m in mods:
    if m['GenerationType'] == 3:
        for f in m['Families']:
            by_family.setdefault(fams[f]['Id'], []).append(m)
# a stat that is 0 is left out on both sides: poe2db stopped listing them in 1.0 (the timeless jewels'
# local_unique_jewel_break_timeless_jewel_calculators)
mod_stats = lambda m: {norm(stats[m[f'Stat{k}']]['Id']): tuple(m[f'Stat{k}Value']) for k in range(1, 9) if m[f'Stat{k}'] is not None and tuple(m[f'Stat{k}Value']) != (0, 0)}

# a modifier's text by its stats (stat_texts.json, the game's descriptions): "+# to all attributes per socket filled" ->
# [(the stats in the order the text shows their values, their mods)]; a list unique's lines are matched by it
TEMPLATE = lambda t: re.sub(r'\s+', ' ', re.sub(r'\+?\{(\d+)(?::[^}]*)?\}', '#', re.sub(r'\[(?:[^|\]]*\|)?([^\]]*)\]', r'\1', t))).strip().lower()
by_text, SCALE = {}, {'per_minute_to_per_second': 60, 'divide_by_ten': 10, 'milliseconds_to_seconds': 1000, 'divide_by_one_hundred': 100}
for e in json.load(open(os.path.join(ROOT, 'available', 'stat_texts.json'), encoding='utf8')):
    for r in e['rows']:
        h, k = r['h'] or [], {}   # [handler, its stat's number from 1]...: a value shown per second, in seconds... is the stat's over its scale
        name = None
        for x in h:
            if str(x).isdigit() and name:
                k[int(x) - 1] = next((v for w, v in SCALE.items() if name.startswith(w)), 1)
            else:
                name = x
        idx = [int(i) for i in re.findall(r'\{(\d+)', r['t']) if int(i) < len(e['stats'])]
        by_text.setdefault(TEMPLATE(r['t']), []).append(([e['stats'][i] for i in idx], [k.get(i, 1) for i in idx]))
unique_by_stats = {}
for m in mods:
    if m['GenerationType'] == 3:
        unique_by_stats.setdefault(frozenset(stats[m[f'Stat{k}']]['Id'] for k in range(1, 9) if m[f'Stat{k}'] is not None), []).append(m)
NUM = r'\((-?\d+)—(-?\d+)\)|(-?\d+)'


def pool_mod(line):   # the game's unique modifier a list line is: its text's stats, the line's values -> the Mods row or None
    vals = [(int(a), int(b)) if a else (int(c), int(c)) for a, b, c in re.findall(NUM, line)]
    tmpl = re.sub(r'\s+', ' ', re.sub(r'\+?(?:' + NUM + ')', '#', line)).strip().lower()
    hits = []
    for order, scale in by_text.get(tmpl, []):
        if len(order) != len(vals):
            continue
        for m in unique_by_stats.get(frozenset(order), []):
            got = {stats[m[f'Stat{k}']]['Id']: tuple(sorted(map(abs, m[f'Stat{k}Value']))) for k in range(1, 9) if m[f'Stat{k}'] is not None}
            if all(got[st] == tuple(sorted(abs(round(x * f)) for x in v)) for st, v, f in zip(order, vals, scale)):
                hits.append(m)
    return hits[0] if hits and len({json.dumps(mod_stats(h)) for h in hits}) == 1 else None


base_types, skill_gems = load('BaseItemTypes'), load('SkillGems')
# the skill a modifier grants, by the gem's name: a "Grants Skill" modifier has no stats to be told by
granted = {mods[x['Mod']]['Id']: base_types[skill_gems[x['Skill']]['BaseItemType']]['Name'] for x in load('ModGrantedSkills')}
inherent = {}
for x in load('ItemInherentSkills'):   # the skills a base gives by itself
    inherent.setdefault(base_types[x['BaseItemType']]['Name'], set()).update(base_types[skill_gems[s]['BaseItemType']]['Name'] for s in x['SkillsGranted'])
base_implicits = {}
for b in base_types:  # poe2db also lists the base implicit among the unique's mods; the base already gives it
    base_implicits.setdefault(b['Name'], set()).update(mods[i]['Id'] for i in b['Implicit_Mods'])
names = {u['name']: u for u in json.load(open(os.path.join(ROOT, 'available', 'uniques.json'), encoding='utf8')) if not u['hidden_in_stash_tab']}
# and only those GGG's trade site lists for the live patch, with their base (written by available.py)
live = json.load(open(os.path.join(CACHE, 'trade2_uniques.json'), encoding='utf8'))
obtainable = names.keys() & live.keys()
listing = get('Unique_item')
# the list page writes a unique in two ways: <a href="/us/Page"><span class="uniqueName">Name</span> ..., and <a href="Page">Name</a> ...
entries = dict.fromkeys(re.findall(r'href="(?:/us/)?([^"]+)"[^>]*>(?:<span class="uniqueName">)?([^<]+)(?:</span>)?(?:</a>)? <span class="uniqueTypeLine">([^<]+)</span>', listing))
# the newest uniques are not on it yet but have their own page: the base comes from the trade list
for name in sorted(obtainable - {html.unescape(n) for _, n, _ in entries}):
    entries[(re.sub(r"[^\w ]", '', name).replace(' ', '_'), name, None)] = None

out, total, matched = [], 0, 0
for page, name, _ in entries:
    name = html.unescape(name)
    if name not in obtainable:
        continue
    base = live[name]   # GGG's own name for the base: poe2db's can be out of date
    try:
        doc = get(page)
    except urllib.error.HTTPError:   # no page for it: left out, never guessed
        continue
    found, unmatched = [], []
    for header, table in re.findall(r'<h5 class="card-header">((?:(?!</h5>).)*)</h5>\s*<table[^>]*>(.*?)</table>', doc, re.S):
        row = dict((text(k), v) for k, v in re.findall(r'<tr><th>(.*?)(?:</th>)?<td>(.*?)(?=<tr>|$)', table, re.S))  # poe2db omits closing tags
        if 'Unique (3)' not in text(row.get('GenerationType', '')):
            continue
        total += 1
        want = {}
        for li in re.findall(r'<li>(.*?)</li>', row.get('Stats', ''), re.S):
            nums = [int(n) for n in re.findall(r'-?\d+', text(re.search(r'<span class="badge bg-primary">(.*?)</span>\s*(?:<span class="badge bg-secondary"|$)', li, re.S).group(1)))]
            if (nums[0], nums[-1]) != (0, 0) and not norm(text(li.split('<span')[0])).endswith('keystone hash'):   # From Nothing's keystone is the player's pick: 0 in the game's row, 1 on the page
                want[norm(text(li.split('<span')[0]))] = (nums[0], nums[-1])
        fam = text(row.get('Family', ''))   # a modifier of two families is listed as "Strength, Intelligence"
        family = by_family.get(fam) or [m for f in fam.split(', ') for m in by_family.get(f, [])] or no_family
        cands = [m for m in family if mod_stats(m) == want]
        if not want or not cands:   # or the page has a stat of its own for it (Gatecrasher's Kinetic Overload)
            # "Grants Skill: Level 17 Icestorm" (its only stat is not shown): the modifier of that family that grants a skill
            # the page names and is not on this form of the item yet, its Fists of Stone one on that form (uniques.json stonefist)
            skills = [html.unescape(n) for n in re.findall(r'Grants Skill:\s*Level [^<]*<a[^>]*>([^<]+)</a>', doc)]
            fist = next((i for i, f in enumerate(found) if f['id'].startswith('HandWraps')), None)
            have = {f['id'] for f in found[fist or 0:]}
            pool = [m for m in family if granted.get(m['Id']) in skills and m['Id'] not in have]
            pool = sorted([m for m in pool if m['Id'].startswith('HandWraps') == (fist is not None)] or pool, key=lambda m: skills.index(granted[m['Id']]))
            if not pool and not want and not text(header):   # one with no text and no skill named (1.0's DisplayOnlyCharacterSkill on shields): nothing to match, never guessed
                total -= 1; continue
            cands = pool[:1] or [m for m in cands if m['Id'] not in granted]
        if len(cands) >= 1 and len({json.dumps(mod_stats(c)) for c in cands}) == 1:  # same stats/values: any of them is the same mod
            m = cands[0]
            if any(c['Id'] in base_implicits.get(base, ()) for c in cands):
                total -= 1; continue
            found.append({'id': m['Id'], 'text': text(header),
                          'stats': [[stats[m[f'Stat{k}']]['Id'], *m[f'Stat{k}Value']] for k in range(1, 9) if m[f'Stat{k}'] is not None]})
            matched += 1
        else:
            unmatched.append(text(header))
    # a unique whose modifiers are drawn from a list (1.0: Morior Invictus, Heart of the Well...): its page's "Modifiers"
    # tab lists them by their text alone, each matched to the game's unique modifier of that text and those values (pool)
    pool, tab = [], re.search(r'id="\w+Modifiers" class="tab-pane[^"]*">(.*?)</table>', doc, re.S)
    for li in re.findall(r'<tr><td>(.*?)</td></tr>', tab.group(1) if tab else '', re.S):
        line = text(re.sub(r'<span\s+class="(?:badge|float-end).*', '', li, flags=re.S)); af = re.match(r'(Prefix|Suffix)', line); line = line[af.end():] if af else line   # Heart of the Well's: its affix first
        if not line:
            continue
        m = next((m for m in mods if line == 'Grants Skill: ' + granted.get(m['Id'], '-')), None) or pool_mod(line)   # The Unborn Lich's, one of five
        if m:
            pool.append({'id': m['Id'], 'text': line, 'stats': [[stats[m[f'Stat{k}']]['Id'], *m[f'Stat{k}Value']] for k in range(1, 9) if m[f'Stat{k}'] is not None], **({'affix': af.group(1).lower()} if af else {})})
        else:
            unmatched.append(line)
    # a skill its page names and no row of it grants (Penance's Graven Stakes), not its base's own: the one modifier that grants it
    for n in dict.fromkeys(html.unescape(n) for n in re.findall(r'Grants Skill:\s*(?:Level [^<]*)?<a[^>]*>([^<]+)</a>', doc.split('Fists of Stone')[0])):   # (not one of its Fists of Stone form alone: Dreamer's Benediction)
        by = [m for m in mods if granted.get(m['Id']) == n and m['GenerationType'] == 3 and not m['Id'].startswith('HandWraps')]
        if len(by) == 1 and n not in inherent.get(base, ()) and by[0]['Id'] not in {m['id'] for m in found + pool}:
            found.insert(0, {'id': by[0]['Id'], 'text': '', 'stats': [[stats[by[0]['Stat1']]['Id'], *by[0]['Stat1Value']]] if by[0]['Stat1'] is not None else []})
    picks = picks_of(doc) if pool else {}
    # a gloves' page also lists it as Fists of Stone (the Martial Artist's Way of the Stonefist), implicits first: those
    # modifiers apart, without the implicits (the transformed base's own: available.py)
    cut = next((i for i, m in enumerate(found) if m['id'].startswith('HandWraps')), len(found))
    fists = [m for m in found[cut:] if not m['id'].startswith('HandWrapsImplicit')]
    out.append({**{k: v for k, v in names[name].items() if k.startswith('name')}, 'base': base, 'mods': found[:cut], **({'pool': pool} if pool else {}), **({'picks': picks} if picks else {}), 'unmatched': unmatched, **({'stonefist': fists} if fists else {})})   # name, name_es...

with open(os.path.join(ROOT, 'available', 'unique_items.json'), 'w', encoding='utf8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print(f'{len(out)} uniques, {matched}/{total} mods matched to game data')

# available.py read the uniques of the patch before: it leaves out the skills only a new one grants (1.0's Stormhunt,
# Thunderous Impact and Kinetic Overload were missing until 2026-12-24), so it runs again when there are any
if {granted[m['id']] for u in out for m in u['mods'] if m['id'] in granted} - {g['name'] for g in json.load(open(os.path.join(ROOT, 'available', 'gems.json'), encoding='utf8'))}:
    subprocess.run([sys.executable, '-I', os.path.join(ROOT, '_tool', 'available.py')], check=True)
