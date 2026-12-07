"""Builds every generated asset.          python3 tools/build.py

Reads   data/world.json, data/villagers.json, data/spots.json  (+ tools/world/zones/*.py)
Writes  assets/gen/atlas.png + atlas.json   every sprite, prop, portrait (Phaser JSON-hash atlas)
        assets/gen/ground_*.png             the painted ground, in 512px strips
        assets/gen/watermask.png            where water sparkles may appear
        assets/gen/world.json               everything the game needs to place things
        assets/gen/minimap.png, favicon.png

Only needed after changing looks, positions or the map. Dialogue and project texts are read
directly by the game from data/*.json — no rebuild for those.
"""
import json, os, sys, time
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from art import characters as CH
from art import props as PR
from world.map import World, ROOT

OUT = os.path.join(ROOT, 'assets', 'gen')
ATLAS_W, ATLAS_MAX_H = 2048, 4096


def pack(frames, maxw=ATLAS_W):
    """Shelf packer, tallest first."""
    frames = sorted(frames, key=lambda f: (-f[1].height, -f[1].width, f[0]))
    x = y = shelf = 0
    pos = {}
    for name, im in frames:
        if x + im.width > maxw:
            x = 0; y += shelf + 1; shelf = 0
        pos[name] = (x, y)
        x += im.width + 1
        shelf = max(shelf, im.height)
    H = y + shelf
    if H > ATLAS_MAX_H:
        raise SystemExit(f'Atlas is {H}px tall (max {ATLAS_MAX_H}). Split it into two atlases in tools/build.py.')
    sheet = Image.new('RGBA', (maxw, H), (0, 0, 0, 0))
    meta = {}
    for name, im in frames:
        px, py = pos[name]
        sheet.paste(im, (px, py))
        meta[name] = dict(frame=dict(x=px, y=py, w=im.width, h=im.height), rotated=False, trimmed=False,
                          spriteSourceSize=dict(x=0, y=0, w=im.width, h=im.height), sourceSize=dict(w=im.width, h=im.height))
    return sheet, meta


def character_frames(cid, look):
    out = []
    sh = CH.sheet(look)
    for row in range(4):           # rows: down, left, right, up ; 3 frames each (stand, step, step)
        for f in range(3):
            out.append((f'{cid}_{row * 3 + f}', sh.crop((f * CH.FW, row * CH.FH, (f + 1) * CH.FW, (row + 1) * CH.FH))))
    out.append((f'p_{cid}', CH.portrait(look).image()))
    return out


def main():
    t0 = time.time()
    os.makedirs(OUT, exist_ok=True)
    people = json.load(open(os.path.join(ROOT, 'data', 'villagers.json'), encoding='utf-8'))
    frames = []
    player = people['player']
    frames += character_frames('lovag', player['look'])
    stand = CH.Fig(player['look'], 0, 0).render().image()
    frames.append(('lovag_lie', stand.rotate(90, expand=True)))
    for vid, v in people['villagers'].items():
        frames += character_frames(vid, v['look'])

    world = World()
    data, ground = world.build(OUT)
    for name, p in PR.PROPS.items():
        frames.append((name, p['c'].image()))
    for name, a in PR.ANIMS.items():
        for k, c in enumerate(a['frames']):
            frames.append((f'{name}_{k}', c.image()))
    sheet, meta = pack(frames)
    sheet.save(os.path.join(OUT, 'atlas.png'), optimize=True)
    json.dump(dict(frames=meta, meta=dict(image='atlas.png', size=dict(w=sheet.width, h=sheet.height), scale='1')),
              open(os.path.join(OUT, 'atlas.json'), 'w'))
    with open(os.path.join(OUT, 'world.json'), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))

    # composite preview → minimap (the full-size one is for you, it is git-ignored)
    comp = Image.fromarray(ground).convert('RGBA')
    for o in sorted(data['objects'], key=lambda o: o.get('d', o['y'])):
        im = PR.PROPS[o['k']]['c'].image()
        comp.alpha_composite(im, (int(o['x'] - im.width / 2), int(o['y'] - im.height)))
    for n in data['npcs']:
        im = CH.sheet(people['villagers'][n['id']]['look']).crop((0, 0, CH.FW, CH.FH))
        comp.alpha_composite(im, (n['x'] - CH.FW // 2, n['y'] - CH.FH + 2))
    comp.save(os.path.join(OUT, '_preview_full.png'))
    comp.resize((comp.width // 4, comp.height // 4), Image.LANCZOS).save(os.path.join(OUT, 'minimap.png'), optimize=True)
    CH.portrait(player['look']).image().resize((96, 96), Image.NEAREST).save(os.path.join(OUT, 'favicon.png'))
    print(f'built in {time.time() - t0:.1f}s · atlas {sheet.width}x{sheet.height} · {len(data["objects"])} objects · '
          f'{len(data["npcs"])} villagers · {len(data["critters"])} critters · map {data["w"]}x{data["h"]}px')


if __name__ == '__main__':
    main()
