"""Checks that all data fits together.          python3 tools/check.py
Run it after editing anything in data/. Exit code 1 if something is broken."""
import json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
errors, warnings = [], []


def load(name):
    return json.load(open(os.path.join(ROOT, 'data', name), encoding='utf-8'))


def err(msg): errors.append(msg)
def warn(msg): warnings.append(msg)


world, projects, people, spots, story = load('world.json'), load('projects.json'), load('villagers.json'), load('spots.json'), load('story.json')
villagers = people['villagers']
zone_ids = [z['id'] for z in world['zones']]
zone_h = {z['id']: z['height'] for z in world['zones']}

for z in world['zones']:
    for k in ('id', 'height', 'title', 'sub', 'line', 'period', 'music', 'tint', 'sky'):
        if k not in z:
            err(f'zone {z.get("id")}: missing "{k}"')
    if not os.path.exists(os.path.join(ROOT, 'tools', 'world', 'zones', f'{z["id"]}.py')):
        err(f'zone {z["id"]}: no tools/world/zones/{z["id"]}.py')
    if z.get('music') not in ('autumn', 'spring', 'mist'):
        warn(f'zone {z["id"]}: music preset "{z.get("music")}" is not defined in js/audio/music.js PRESETS (falls back)')

owned = {}
for vid, v in villagers.items():
    for k in ('name', 'role', 'zone', 'place', 'look', 'projects', 'dialogue'):
        if k not in v:
            err(f'villager {vid}: missing "{k}"')
    if v.get('zone') not in zone_ids:
        err(f'villager {vid}: unknown zone "{v.get("zone")}"')
    else:
        pl = v['place']
        if not (0 <= pl['x'] <= world['widthTiles'] and 0 <= pl['y'] <= zone_h[v['zone']]):
            err(f'villager {vid}: place {pl} is outside zone {v["zone"]} (0..{world["widthTiles"]} x 0..{zone_h[v["zone"]]})')
    if v.get('place', {}).get('face', 'down') not in ('down', 'up', 'left', 'right'):
        err(f'villager {vid}: face must be down/up/left/right')
    for pid in v.get('projects', []):
        if pid not in projects:
            err(f'villager {vid}: unknown project "{pid}"')
        elif pid in owned:
            warn(f'project {pid} is kept by both {owned[pid]} and {vid}')
        owned.setdefault(pid, vid)
    d = v.get('dialogue', {})
    if not d.get('greet'):
        err(f'villager {vid}: dialogue.greet is empty')
    if v.get('projects') and not d.get('work'):
        err(f'villager {vid}: has projects but no dialogue.work lines')
    if 'gossipOnly' in v.get('tags', []) and not d.get('gossip'):
        err(f'villager {vid}: gossipOnly but no gossip lines')

for pid, p in projects.items():
    for k in ('title', 'zone', 'date', 'tags', 'url', 'task', 'learned'):
        if k not in p:
            err(f'project {pid}: missing "{k}"')
    if p.get('zone') not in zone_ids:
        err(f'project {pid}: unknown zone "{p.get("zone")}"')
    url = p.get('url', '')
    if not url.startswith('http') and not os.path.exists(os.path.join(ROOT, url)):
        err(f'project {pid}: file not found: {url}')
    if p.get('img') and not os.path.exists(os.path.join(ROOT, p['img'])):
        err(f'project {pid}: screenshot not found: {p["img"]}  (make one: python3 tools/shots.py {pid})')
    if pid not in owned and not any(s.get('project') == pid for s in spots.values()):
        warn(f'project {pid} is not kept by any villager or spot (only visible in the Krónika)')

for sid, s in spots.items():
    if s.get('zone') not in zone_ids:
        err(f'spot {sid}: unknown zone "{s.get("zone")}"')
    if s.get('project') and s['project'] not in projects:
        err(f'spot {sid}: unknown project "{s["project"]}"')
    if not s.get('lines') and not s.get('rest'):
        err(f'spot {sid}: needs "lines" (or "rest": true)')

if world['start']['zone'] not in zone_ids:
    err('world.start: unknown zone')

gen = os.path.join(ROOT, 'assets', 'gen', 'world.json')
if os.path.exists(gen):
    g = json.load(open(gen, encoding='utf-8'))
    built = {n['id'] for n in g['npcs']}
    missing = set(villagers) - built
    if missing:
        err(f'villagers not in the built world (run python3 tools/build.py): {", ".join(sorted(missing))}')
    if [z['id'] for z in g['zones']] != zone_ids:
        err('zones changed since the last build (run python3 tools/build.py)')
    # villagers standing on blocked cells
    G = g['grid']
    for n in g['npcs']:
        cx, cy = n['x'] // G['cell'], (n['y'] - 2) // G['cell']
        around = [(cx + dx, cy + dy) for dx in (-2, -1, 0, 1, 2) for dy in (-2, -1, 0, 1, 2)]
        if all(G['rows'][y][x] == '1' for x, y in around if 0 <= y < G['h'] and 0 <= x < G['w']):
            warn(f'villager {n["id"]} stands on a blocked cell ({n["x"] / 16:.1f}, {n["y"] / 16:.1f} tiles) – the player may not reach them')
else:
    err('assets/gen/world.json missing (run python3 tools/build.py)')

for w in warnings:
    print('  warn ', w)
for e in errors:
    print('  ERROR', e)
print(f'{len(errors)} error(s), {len(warnings)} warning(s) · {len(villagers)} villagers · {len(projects)} projects · {len(spots)} spots · zones: {" → ".join(zone_ids)}')
sys.exit(1 if errors else 0)
