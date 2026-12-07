"""ÉSZAKI ÚT — the North Road (next half year). Mist, a locked gate, empty pedestals.
Local tile coordinates: x 0..64, y 0..34. Everything above the wall (y < 14) is unreachable scenery.

NEXT SEMESTER: to open the gate, remove the block() calls and the 'kapu' spot (data/spots.json),
then add a new zone above this one in data/world.json (see docs/HOWTO.md)."""
import numpy as np

GRASS = ['#36584e', '#466e5e', '#5a8672', '#76a08a']
DETAIL = dict(colors=['#e8f0f4', '#a8c8e8', '#d8d0f0'], density=.004, style='dot')
TREES = ['pine_mist0', 'pine_mist1', 'pine_mist2', 'pine_mist0', 'bare0', 'bare1', 'tree_mist_s0', 'tree_mist_b0']
SMALL = ['bush_mist0', 'bush_mist1', 'bush_mist0', 'rock1']
TREE_COUNT, SMALL_COUNT = 40, 30

ROAD = [(32, 14.5), (30.5, 19), (34, 24), (30, 29)]
RIVER = [(53, -2), (52, 8), (54.5, 18), (52, 30)]
GATE_Y = 14.6


def build(c):
    c.put('tower_far', 39.5, 11.2, depth=-5, solid=False)     # where she might be
    c.put('gate', 32, GATE_Y)
    c.block(28, 12, 36, GATE_Y + .1)                           # the gate is locked
    x = 28
    while x - 4 > -1:
        c.put('wall4', x - 2, GATE_Y); x -= 4
    x = 36
    while x + 4 < 51:
        c.put('wall4', x + 2, GATE_Y); x += 4
    c.put('wall2', x + 1, GATE_Y)
    c.block(0, 0, c.width, 13.8)                               # nothing beyond the wall is walkable (yet)
    c.put('milestone', 35.6, 30)
    for k, (px, py) in enumerate(((26.6, 26), (37.8, 22), (25.6, 18.4))):
        c.put('pedestal', px, py)
        c.put('ghost', px, py - 1.0, solid=False, depth=round((py + c.top) * 16) + 1)


def decorate(c):
    # thick misty pines along the road
    for i, y in enumerate(np.arange(15.5, c.height, 1.1)):
        for j, x in enumerate(np.arange(3, 52, 1.6)):
            r = c.rng('pines', i, j)
            xx, yy, k, p = x + r.uniform(-.6, .6), y + r.uniform(-.4, .4), r.random(), r.random()
            if abs(xx - 31) > 5.5 and p < .55:
                c.try_put(TREES[int(k * len(TREES))], xx, yy, 1.0)
    # beyond the gate: only scenery
    for i, y in enumerate(np.arange(1, 13, 1.4)):
        for j, x in enumerate(np.arange(1, 56, 2.2)):
            r = c.rng('beyond', i, j)
            p, k, dx, dy = r.random(), r.random(), r.uniform(-.6, .6), r.uniform(-.3, .3)
            if p < .45 and not (35 < x < 45 and y > 1) and not c.water_at(x, y):
                names = ['pine_mist0', 'pine_mist1', 'bare2', 'tree_mist_s1']
                c.put(names[int(k * len(names))], x + dx, y + dy, solid=False)


def post(img, c):
    """Mist: everything gets paler and bluer towards the top of the map."""
    H = img.shape[0]
    yy = np.arange(H, dtype=np.float32)[:, None, None]
    k = np.clip(1 - yy / ((c.top + c.height) * 16), 0, 1)
    img[:] = img * (1 - k * .25) + np.array([168, 188, 192], np.float32) * k * .25
