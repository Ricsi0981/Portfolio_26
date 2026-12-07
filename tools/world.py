"""Bakes the whole village: paints the ground pixel by pixel, places props, NPCs and
interactive spots, and writes the collision map. Run:  python3 tools/build.py"""
import numpy as np, random, math, json
from PIL import Image
from px import hexc
import props as PR

T = 16
MW, MH = 64, 118            # map size in tiles
W, H = MW * T, MH * T
NY, FY, OY = 0, 34, 70      # zone origins (tile rows): North road, Flower Fields, Old Quarter
rng = np.random.default_rng(7)
R = random.Random(7)


def C(h):
    c = hexc(h)
    return np.array(c[:3], dtype=np.float32)


def noise(scale, seed):
    """Smooth value noise in 0..1, full map size."""
    r = np.random.default_rng(seed)
    gw, gh = W // scale + 2, H // scale + 2
    small = (r.random((gh, gw)) * 255).astype(np.uint8)
    im = Image.fromarray(small).resize((gw * scale, gh * scale), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32)[:H, :W] / 255.0


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dtype=np.float32)
BAY = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# --------------------------------------------------------------------------- zones
GRASS = {
    'north': ['#36584e', '#466e5e', '#5a8672', '#76a08a'],
    'fields': ['#368238', '#469e42', '#5eb84e', '#86d260'],
    'old': ['#6e8a2e', '#8aa436', '#a8bc46', '#c8d466'],
}


def zone_weights():
    n1 = noise(24, 1) * 48 - 24
    fy = (FY * T) + n1
    oy = (OY * T) + n1
    zf = np.clip((yy - fy) / 56 + .5, 0, 1)
    zo = np.clip((yy - oy) / 56 + .5, 0, 1)
    return zf, zo


def paint_grass():
    zf, zo = zone_weights()
    big = noise(48, 2)
    mid = noise(12, 3)
    fine = rng.random((H, W)).astype(np.float32)
    v = big * 1.4 + mid * .9 + fine * .45
    v = (v - v.min()) / (v.max() - v.min())
    idx = np.clip((v * 3.6 - .3 + (BAY - .5) * .5), 0, 3).astype(int)
    out = np.zeros((H, W, 3), np.float32)
    pals = {k: np.stack([C(c) for c in v_]) for k, v_ in GRASS.items()}
    gn, gf, go = pals['north'][idx], pals['fields'][idx], pals['old'][idx]
    # dithered zone switch
    sel_f = BAY < zf
    sel_o = BAY < zo
    out[:] = gn
    out[sel_f] = gf[sel_f]
    out[sel_o] = go[sel_o]
    # grass blades: short vertical darker/lighter strokes
    blade = (rng.random((H, W)) < .035)
    blade_dark = blade & (rng.random((H, W)) < .5)
    shifted = np.roll(blade, 1, axis=0)
    out[blade_dark | (shifted & blade_dark)] *= .82
    out[blade & ~blade_dark] = np.minimum(255, out[blade & ~blade_dark] * 1.12)
    # northern darkening toward the top (mist)
    k = np.clip(1 - yy / (FY * T), 0, 1)[..., None]
    mistc = C('#a8bcc0')
    out = out * (1 - k * .25) + mistc * k * .25
    return out, zf, zo


def seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    L = dx * dx + dy * dy + 1e-9
    t = np.clip(((px - ax) * dx + (py - ay) * dy) / L, 0, 1)
    return np.hypot(px - (ax + t * dx), py - (ay + t * dy))


def poly_dist(pts, pad):
    """distance (px) from every pixel to a polyline given in tile coords."""
    d = np.full((H, W), 1e9, np.float32)
    P = [(x * T, y * T) for x, y in pts]
    for (ax, ay), (bx, by) in zip(P[:-1], P[1:]):
        x0, x1 = int(max(0, min(ax, bx) - pad)), int(min(W, max(ax, bx) + pad))
        y0, y1 = int(max(0, min(ay, by) - pad)), int(min(H, max(ay, by) + pad))
        if x1 <= x0 or y1 <= y0:
            continue
        sub = seg_dist(xx[y0:y1, x0:x1], yy[y0:y1, x0:x1], ax, ay, bx, by)
        d[y0:y1, x0:x1] = np.minimum(d[y0:y1, x0:x1], sub)
    return d


def smooth_path(pts, steps=6):
    """Catmull-Rom smoothing for nicer winding paths."""
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for s in range(steps):
            t = s / steps
            t2, t3 = t * t, t * t * t
            x = .5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            y = .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((x, y))
    out.append(pts[-1])
    return out


def O(x, y):  # Old Quarter local -> global tiles
    return (x, y + OY)


def F(x, y):
    return (x, y + FY)


def N(x, y):
    return (x, y + NY)


# --------------------------------------------------------------------------- layout data
RIVER = smooth_path([(53, -2), (52, 8), (54.5, 18), (52, 30), (53.5, 42), (56, 54), (53.5, 66), (55, 78), (57, 90), (55.5, 102), (57, 112), (56, 120)], 8)
RIVER_W = lambda y: 1.7 + min(1, max(0, y / MH)) * 1.3   # half-width in tiles, wider downstream

PATHS = [
    # main road north -> south (through time)
    (smooth_path([N(32, 14.5), N(30.5, 19), N(34, 24), N(30, 29), F(32, 0), F(30.5, 8), F(28, 15), F(31, 22), F(32, 30), F(32, 36), O(32, 4), O(32, 10), O(32, 16)]), 1.35),
    (smooth_path([O(32, 33), O(32, 40), O(31.5, 48)]), 1.35),
    # Old Quarter branches
    (smooth_path([O(22, 18), O(17, 14), O(16, 10), O(15, 8)]), 1.0),        # to stables
    (smooth_path([O(22, 24), O(19, 25), O(15, 29), O(15.5, 33)]), 1.0),     # to tent & pond
    (smooth_path([O(42, 20), O(46, 20), O(49, 22), O(51, 26)]), 1.0),       # to river / dyer
    (smooth_path([O(42, 27), O(47, 30), O(52, 29)]), .9),                   # to dock
    (smooth_path([O(38, 33), O(42, 36), O(45, 38)]), .9),                   # to tower
    (smooth_path([O(35, 9), O(40, 6), O(45, 3.5)]), .9),                    # to weather hill
    (smooth_path([O(25, 33), O(22, 36), O(20, 39)]), .9),                   # to mason & chess
    # Flower Fields branches
    (smooth_path([F(29, 14), F(22, 13), F(15, 12)]), .9),                   # to cottage & windmill
    (smooth_path([F(31, 22), F(37, 23), F(43, 22)]), .9),                   # to dovecote
    (smooth_path([F(31, 26), F(26, 28), F(24, 30)]), .9),                   # to shepherd
    (smooth_path([F(32, 30), F(37, 30), F(40, 29)]), .9),                   # to theatre
    (smooth_path([F(31, 33.5), F(22, 35.2), F(11, 35.2)]), .9),                   # to training ground
]
SQUARE = (O(22, 16), O(42, 33))   # cobble rect corners (tiles)
POND = (O(9.5, 37), 6.2, 3.9)
GARDEN = (O(34.5, 36), O(43.5, 42))
CROPS = (F(2, 14), F(15, 19))
PADDOCK = (O(3, 12.5), O(15, 17))
HILL = (O(46, 5), 5, 3.4)


def paint():
    img, zf, zo = paint_grass()
    # --- weather hill (lighter mound)
    (hx, hy), hrx, hry = HILL
    dh = ((xx - hx * T) / (hrx * T)) ** 2 + ((yy - hy * T) / (hry * T)) ** 2
    m = dh < 1
    img[m] = img[m] * 1.06 + 6
    # --- crops
    (cx0, cy0), (cx1, cy1) = CROPS
    m = (xx >= cx0 * T) & (xx < cx1 * T) & (yy >= cy0 * T) & (yy < cy1 * T)
    row = ((yy - cy0 * T) // 6).astype(int)
    soil = C('#8a5e3a'); wheat = C('#e8c45a'); wheat2 = C('#c8a040')
    mm = m & ((yy - cy0 * T) % 6 < 2)
    img[mm] = soil
    mm2 = m & ((yy - cy0 * T) % 6 >= 2) & (rng.random((H, W)) < .75)
    img[mm2] = np.where((xx[mm2] % 3 == 0)[:, None], wheat2, wheat)
    # --- paddock dirt
    (px0, py0), (px1, py1) = PADDOCK
    m = (xx >= px0 * T) & (xx < px1 * T) & (yy >= py0 * T) & (yy < py1 * T) & (noise(6, 11) > .35)
    img[m] = img[m] * .4 + C('#b0885a') * .6
    # --- paths
    dirt = [C('#9a6e44'), C('#b8895a'), C('#cca06c'), C('#dcb880')]
    en = noise(5, 21)
    for pts, w in PATHS:
        d = poly_dist(pts, (w + 2) * T)
        r = w * T + (en - .5) * 6
        m = d < r
        tone = np.where(d < r - 3, 2, 1)
        tone = np.where((rng.random((H, W)) < .08), 3, tone)
        tone = np.where((rng.random((H, W)) < .05), 0, tone)
        for k in range(4):
            mk = m & (tone == k)
            img[mk] = dirt[k]
        edge = m & (d > r - 1.5)
        img[edge] = img[edge] * .82
    # --- cobble square
    (sx0, sy0), (sx1, sy1) = SQUARE
    X0, Y0, X1, Y1 = sx0 * T, sy0 * T, sx1 * T, sy1 * T
    rad = 30
    cx_ = np.clip(xx, X0 + rad, X1 - rad); cy_ = np.clip(yy, Y0 + rad, Y1 - rad)
    inside = (np.hypot(xx - cx_, yy - cy_) < rad + (en - .5) * 4) & (xx >= X0 - 4) & (xx < X1 + 4) & (yy >= Y0 - 4) & (yy < Y1 + 4)
    cw, ch = 8, 6
    rowi = (yy // ch).astype(int)
    offx = np.where(rowi % 2 == 0, 0, cw // 2)
    cellx = ((xx + offx) // cw).astype(int)
    lx = (xx + offx) % cw; ly = yy % ch
    mortar = (lx == 0) | (ly == 0)
    h = (cellx * 73856093 ^ rowi * 19349663) % 7
    stones = [C('#c8b8a2'), C('#b8a892'), C('#d6c8b2'), C('#bfb09c'), C('#cdbfa8'), C('#b0a08c'), C('#d0c4ae')]
    for k in range(7):
        mk = inside & ~mortar & (h == k)
        img[mk] = stones[k]
    # stone highlight & shadow
    img[inside & ~mortar & (ly == 1)] *= 1.06
    img[inside & ~mortar & (lx == cw - 1)] *= .9
    img[inside & mortar] = C('#8c7e72')
    # mosaic ring around the fountain
    fx, fy = 32 * T, (OY + 23) * T
    ring = inside & (np.abs(np.hypot((xx - fx) / 1.6, yy - fy) - 46) < 3)
    img[ring & ~mortar] = C('#a88a6a')
    # --- garden rows (nth-child joke): every 2nd row blue, the 3rd row red
    (gx0, gy0), (gx1, gy1) = GARDEN
    m = (xx >= gx0 * T) & (xx < gx1 * T) & (yy >= gy0 * T) & (yy < gy1 * T)
    rowh = 12
    gr = ((yy - gy0 * T) // rowh).astype(int)
    lyy = (yy - gy0 * T) % rowh
    soil = C('#7a5034')
    img[m & (lyy >= 8)] = soil
    img[m & (lyy < 8)] = C('#4e8e3a')
    flower = m & (lyy >= 2) & (lyy < 7) & ((xx % 6) < 3) & (((xx // 6) + gr) % 2 == 0)
    col = np.zeros((H, W, 3), np.float32)
    col[:] = C('#ece8f0')
    col[gr % 2 == 1] = C('#6ab0ff')
    col[gr == 2] = C('#ff3a4a')
    img[flower] = col[flower]
    # --- water (river + pond) with sandy shores
    dr = poly_dist(RIVER, 5 * T)
    hw = (1.7 + np.clip(yy / H, 0, 1) * 1.3) * T + (noise(8, 31) - .5) * 8
    (px_, py_), prx, pry = POND
    dp = np.sqrt(((xx - px_ * T) / (prx * T)) ** 2 + ((yy - py_ * T) / (pry * T)) ** 2)
    # unify into "depth" (negative outside)
    depth_r = hw - dr
    depth_p = (1 - dp) * pry * T + (noise(6, 33) - .5) * 5
    depth = np.maximum(depth_r, depth_p)
    sand = (depth > -4) & (depth <= 0)
    img[sand] = np.where((rng.random((H, W))[sand] < .15)[:, None], C('#d4bc78'), C('#e6d28e'))
    water = depth > 0
    deep = [C('#6cc0ea'), C('#4aa4de'), C('#3a8ad0'), C('#2e74ba')]
    lvl = np.clip((depth / 5 + (BAY - .5) * .9).astype(int), 0, 3)
    for k in range(4):
        mk = water & (lvl == k)
        img[mk] = deep[k]
    sparkle = water & (rng.random((H, W)) < .006) & (depth > 6)
    img[sparkle] = C('#d8f2ff')
    sp2 = np.roll(sparkle, 1, axis=1) & water
    img[sp2] = C('#a8dcf6')
    # foam line at the edge
    img[water & (depth < 1.5)] = C('#a8dcf2')
    # --- scattered details: leaves (old), flowers (fields), pale flowers (north)
    grassy = ~water & ~sand & ~inside
    for (cols, dens, zone) in (
            (['#e8843a', '#d0482e', '#f2c048', '#b0602a'], .010, 'old'),
            (['#ff7a9a', '#ffffff', '#ffe05a', '#a88aff', '#6ab4ff', '#ff9a4a'], .016, 'fields'),
            (['#e8f0f4', '#a8c8e8', '#d8d0f0'], .004, 'north')):
        zmask = {'old': zo > .5, 'fields': (zf > .5) & (zo <= .5), 'north': zf <= .5}[zone]
        pick = grassy & zmask & (rng.random((H, W)) < dens)
        ys, xs = np.nonzero(pick)
        for y, x in zip(ys, xs):
            col = C(R.choice(cols))
            if zone == 'fields' and R.random() < .5:
                for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, -1), (0, 1)):
                    if 0 <= y + dy < H and 0 <= x + dx < W:
                        img[y + dy, x + dx] = col if (dx, dy) != (0, 0) else C('#fff2a0')
                if y + 2 < H:
                    img[y + 2, x] = C('#2e7a32')
            else:
                img[y, x] = col
                if x + 1 < W and zone == 'old':
                    img[y, x + 1] = col * .8
    return np.clip(img, 0, 255).astype(np.uint8), water, depth


# --------------------------------------------------------------------------- objects
OBJS, NPCS, SPOTS, CRITTERS, BLOCK_RECTS, CLEAR_RECTS = [], [], [], [], [], []


def put(name, x, y, depth=None, extra=None, solid=True):
    """anchor bottom-centre at tile coords (x, y)."""
    p = PR.PROPS[name]
    o = dict(k=name, x=round(x * T), y=round(y * T))
    if depth is not None:
        o['d'] = depth
    if extra:
        o.update(extra)
    OBJS.append(o)
    if solid and p['foot']:
        fx, fy, fw, fh = p['foot']
        c = p['c']
        left = x * T - c.w / 2
        top = y * T - c.h
        BLOCK_RECTS.append((left + fx, top + fy, fw, fh))
    return o


def npc(id_, x, y, face='down', wander=0, zone='old'):
    NPCS.append(dict(id=id_, x=round(x * T), y=round(y * T), face=face, wander=wander, zone=zone))


def spot(id_, x, y, r=1.6, label=''):
    SPOTS.append(dict(id=id_, x=round(x * T), y=round(y * T), r=round(r * T), label=label))


def critter(kind, x, y, area=2.0, speed=18):
    CRITTERS.append(dict(k=kind, x=round(x * T), y=round(y * T), area=round(area * T), speed=speed))


def block(x0, y0, x1, y1):
    BLOCK_RECTS.append((x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T))


def clear(x0, y0, x1, y1):
    CLEAR_RECTS.append((x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T))


def layout():
    # ============================ OLD QUARTER (last year) ============================
    # wall + arch between Old Quarter and Flower Fields
    ay = OY + 0.9
    put('arch', 32, ay, solid=False)
    block(29.7, ay - 1.2, 30.7, ay); block(33.3, ay - 1.2, 34.3, ay)
    x = 29.7
    while x - 4 > -0.5:
        put('wall4', x - 2, ay); x -= 4
    x = 34.3
    while x + 4 < 52:
        put('wall4', x + 2, ay); x += 4
    put('wall1', x + 0.5, ay)

    # square
    put('fountain', 32, OY + 25.2)
    put('scrolldesk', 27, OY + 24.6)
    npc('irnok', 25.4, OY + 24.9, 'right')
    put('notice', 35.5, OY + 17.6)
    spot('tabla', 35.5, OY + 18.4, 1.4, 'Hirdetőtábla')
    for (lx, ly) in ((22.6, 16.9), (41.4, 16.9), (22.6, 33), (41.4, 33), (30.6, 41), (33.4, 47), (30.4, 4), (33.6, 4)):
        put('lamp', lx, OY + ly)
    put('bench', 28, OY + 30.5); put('bench', 36, OY + 30.5)
    put('boxes9', 37.8, OY + 27.6)
    npc('buvesz', 40.4, OY + 27.9, 'left')
    put('stall_red', 25.6, OY + 32.3)
    npc('arus', 28.6, OY + 32.6, 'down')
    put('stall_blue', 38.6, OY + 32.3)
    npc('szabo', 41.6, OY + 31.8, 'left')
    put('cart', 24, OY + 21.5)
    put('pot0', 22.8, OY + 26); put('pot1', 41.2, OY + 23); put('pot2', 41.2, OY + 26)
    npc('lampas', 33.5, OY + 19.5, 'down', wander=4.5)

    # inn (north-west of square)
    put('inn', 26, OY + 15.6)
    npc('fogados', 28.8, OY + 16.6, 'down')
    put('barrel', 21.8, OY + 15.3); put('barrel', 22.6, OY + 15.6); put('crate', 30.2, OY + 15.4)
    put('dicetable', 19.6, OY + 18.4)
    put('barrel', 18.2, OY + 18.2)
    npc('zsoldos', 20.9, OY + 18.7, 'left')
    critter('cat', 24.5, OY + 16.6, 1.2, 8)
    # gallery
    put('gallery', 38.5, OY + 15.6)
    put('easel', 42.8, OY + 15.8)
    npc('keretezo', 41.4, OY + 16.6, 'down')
    # weather hill (north-east)
    put('vane', 47.6, OY + 5.3)
    put('telescope', 45.3, OY + 5.6)
    npc('idojos', 46.4, OY + 6.6, 'down')
    put('house_d', 40, OY + 8.3)
    # tailor's house & smithy (east)
    put('tailor_house', 47, OY + 15.6)
    put('smithy', 46.5, OY + 24.4)
    npc('kovacs', 43.4, OY + 25.4, 'left')
    put('anvil', 41.6, OY + 25.6) if False else None
    put('crate', 50.6, OY + 24.2); put('barrel', 51.2, OY + 23.6)
    # dyer at the river
    put('vats', 49.4, OY + 21.2)
    npc('festo', 51.4, OY + 21.8, 'left')
    npc('mosono', 52.3, OY + 16.8, 'left')
    # dock + ferryman
    put('dock3', 54, OY + 30.4, solid=False)
    clear(51.5, OY + 29.2, 56.5, OY + 30.3)
    put('boat', 55.6, OY + 31.8, solid=False)
    npc('revesz', 55.2, OY + 30.2, 'down')
    # alchemist tower (south-east)
    put('tower', 47.6, OY + 41.2)
    npc('alkimista', 44.6, OY + 41.6, 'left')
    put('barrel', 50.8, OY + 41); put('crate', 51.6, OY + 41.4)
    # garden (nth-child)
    for gx in range(int(GARDEN[0][0]), int(GARDEN[1][0]), 2):
        pass
    put('fence_h4', 36.5, OY + 35.9); put('fence_h1', 42.5, OY + 35.9)
    put('fence_h4', 36.5, OY + 42.7); put('fence_h1', 42.5, OY + 42.7)
    put('fence_v3', 34.2, OY + 42.6); put('fence_v3', 43.8, OY + 42.6)
    clear(34.5, OY + 38.4, 35.5, OY + 39.6)
    npc('kertesz', 39.4, OY + 43.8, 'up')
    put('pot1', 44.8, OY + 43.5)
    # mason + ruin (south-west)
    put('ruin', 19, OY + 42.6)
    npc('komuves', 23.6, OY + 42.4, 'left')
    put('crate', 15.4, OY + 42.3)
    # chess under a red tree
    put('tree_autumn_r_b0', 23.2, OY + 35.4)
    put('chess', 21.6, OY + 38.2)
    npc('szerzetes', 19.6, OY + 38.2, 'right')
    # Nagyi on a bench
    put('bench', 27.6, OY + 37.2)
    npc('nagyi', 27.6, OY + 36.9, 'down')
    # kids
    npc('gyerek1', 31, OY + 37, 'down', wander=3.2)
    npc('gyerek2', 35, OY + 46, 'left', wander=3.2)
    # pond + fisherman
    put('stump', 16.4, OY + 37.6)
    npc('halasz', 16.6, OY + 37.3, 'left')
    put('log', 4.4, OY + 33.2)
    for k in range(3):
        critter('duck', 8 + k * 1.8, OY + 36.6 + (k % 2), 2.4, 6)
    # fortune teller's tent
    put('tent', 17, OY + 25.4)
    npc('josno', 19.6, OY + 26.2, 'down')
    # menagerie
    put('fence_h4', 3.4, OY + 20.4); put('fence_h4', 7.4, OY + 20.4); put('fence_h3', 10.9, OY + 20.4); put('fence_h1', 12.9, OY + 20.4)
    put('fence_h4', 3.4, OY + 29.6); put('fence_h4', 7.4, OY + 29.6); put('fence_h1', 9.9, OY + 29.6); put('fence_h1', 12.9, OY + 29.6)
    put('fence_v4', 1.4, OY + 29.6); put('fence_v4', 13.2, OY + 29.6); put('fence_v4', 1.4, OY + 25.2); put('fence_v4', 13.2, OY + 25.2)
    for (k, xx_, yy_) in (('fox', 4, 23), ('pelican', 9, 24), ('gator', 5, 27.5), ('leopard', 10, 27.6), ('camel', 7, 25.5)):
        critter(k, xx_, OY + yy_, 2.2, 10)
    npc('allatgondozo', 12.2, OY + 31.1, 'up')
    put('haystack', 2.8, OY + 32.6)
    # stables + paddock
    put('stable', 9.4, OY + 12.1)
    put('fence_h4', 4.4, OY + 17.7); put('fence_h4', 8.4, OY + 17.7); put('fence_h4', 12.4, OY + 17.7)
    put('fence_v1', 2.4, OY + 17.6); put('fence_v1', 15.0, OY + 17.6); put('fence_v2', 2.4, OY + 15.9)
    for k, h in enumerate(('horse_red', 'horse_orange', 'horse_white', 'horse_black')):
        critter(h, 4.5 + k * 2.6, OY + 14.4 + (k % 2) * 1.2, 1.6, 12)
    npc('lovasz', 16.9, OY + 15.4, 'left')
    put('haystack', 15.8, OY + 12.2)
    for k in range(4):
        critter('chicken', 18.5 + k * .8, OY + 10.5 + (k % 2), 2.0, 10)
    put('house_e', 19.5, OY + 9.6)
    # hermit's hidden corner (north-west)
    put('crystal', 3.3, OY + 5.6)
    npc('remete', 5.2, OY + 5.7, 'left')
    put('hut', 3.8, OY + 3.6)
    # well + houses in the south
    put('well', 30.6, OY + 44.2)
    put('house_a', 11, OY + 45.6)
    put('house_c', 25.6, OY + 46.8)
    put('house_b', 43, OY + 47)
    put('cottage', 4.5, OY + 41.6)
    put('signpost', 34.4, OY + 46.6)
    # entrance from the south
    spot('dely', 32, OY + 47.3, 1.2, '')

    # ============================ FLOWER FIELDS (this half year) ============================
    put('windmill', 8.6, FY + 12)
    OBJS.append(dict(k='windmill_blades', x=round(8.6 * T), y=round((FY + 12) * T - 52), anim='spin', d=(FY + 12) * T + 2))
    put('cottage', 19.5, FY + 10.6)
    spot('otthon', 19.3, FY + 11.4, 1.3, 'Otthon')
    put('pot0', 16.6, FY + 10.9); put('pot2', 22.4, FY + 10.9)
    npc('molnar', 12.4, FY + 12.8, 'down')
    # rest spot: the knight's blossom tree
    put('tree_blossom_hero', 24.5, FY + 5.8)
    put('flowers_spring', 22.2, FY + 7.2, solid=False); put('flowers0', 26.8, FY + 7.4, solid=False)
    spot('piheno', 25.4, FY + 7.1, 1.4, 'Pihenés')
    # dovecote + messenger
    put('dovecote', 45, FY + 20.6)
    npc('galambasz', 42.2, FY + 22, 'left')
    for k in range(4):
        critter('pigeon', 43 + k * 1.2, FY + 15 + k, 5, 26)
    # shepherd meadow
    for yy_ in (FY + 24.4, FY + 33.6):
        put('fence_h4', 13.6, yy_); put('fence_h4', 17.6, yy_); put('fence_h1', 20.1, yy_)
    put('fence_v4', 11.6, FY + 33.6); put('fence_v4', 11.6, FY + 29.1)
    put('fence_v2', 21.2, FY + 27.4); put('fence_v1', 21.2, FY + 33.6)
    for k, d in enumerate(('dog_a', 'dog_b', 'dog_c')):
        critter(d, 14 + k * 2.4, FY + 27 + k * 1.6, 3, 22)
    npc('pasztorlany', 23.2, FY + 29.2, 'left')
    # theatre wagon
    put('wagon', 42.4, FY + 30.6)
    npc('szinesz', 39.6, FY + 31.6, 'down')
    npc('rendezo', 45.6, FY + 31.6, 'down')
    put('bench', 40.5, FY + 33.6); put('bench', 44.5, FY + 33.6)
    # training ground
    put('rack', 3.8, FY + 28.2)
    put('dummy', 6.5, FY + 30.4); put('dummy', 9.6, FY + 29.8); put('dummy', 5.2, FY + 33.2)
    npc('fegyvermester', 9, FY + 32.8, 'left')
    put('haystack', 13, FY + 21)
    put('signpost', 33.8, FY + 33.6)

    # ============================ ROAD NORTH (next half year) ============================
    put('tower_far', 39.5, NY + 11.2, depth=-5, solid=False)
    put('gate', 32, NY + 14.6)
    clear(29.6, NY + 13.6, 34.4, NY + 14.6)   # gate bars are blocked by a spot instead
    block(28, NY + 12, 36, NY + 14.7)
    x = 28
    while x - 4 > -1:
        put('wall4', x - 2, NY + 14.6); x -= 4
    x = 36
    while x + 4 < 51:
        put('wall4', x + 2, NY + 14.6); x += 4
    put('wall2', x + 1, NY + 14.6)
    block(0, 0, MW, NY + 13.8)
    spot('kapu', 32, NY + 15.4, 1.8, 'A kapu')
    put('milestone', 35.6, NY + 30)
    spot('merfold', 35.6, NY + 30.6, 1.2, 'Mérföldkő')
    for k, (px_, py_) in enumerate(((26.6, 26), (37.8, 22), (25.6, 18.4))):
        put('pedestal', px_, NY + py_)
        OBJS.append(dict(k='ghost', x=round(px_ * T), y=round((NY + py_ - 1.0) * T), anim='float', d=round((NY + py_) * T) + 1))
        spot(f'jovo{k + 1}', px_, NY + py_ + 0.8, 1.5, 'Üres talapzat')


def scatter():
    """Fill the edges and empty space with trees, bushes and rocks (rejecting anything that would block the way)."""
    occupied = np.zeros((MH * 2, MW * 2), bool)   # 8px cells

    def mark(x, y, w, h):
        occupied[max(0, int(y // 8)):int((y + h) // 8) + 1, max(0, int(x // 8)):int((x + w) // 8) + 1] = True
    for r in BLOCK_RECTS:
        mark(*r)
    for o in OBJS:
        c = PR.PROPS.get(o['k'], {}).get('c') if o['k'] in PR.PROPS else None
        if c:
            mark(o['x'] - c.w / 2, o['y'] - c.h * .5, c.w, c.h * .5)
    for n in NPCS:
        mark(n['x'] - 24, n['y'] - 24, 48, 40)
    for s in SPOTS:
        mark(s['x'] - s['r'], s['y'] - s['r'], s['r'] * 2, s['r'] * 2)
    for (a, b) in (GARDEN, CROPS, PADDOCK, SQUARE, (O(1, 19.5), O(14, 30.5)), (F(11, 23.5), F(22, 34.5)), (F(2, 26), F(12, 34)), (O(40, 2), O(51, 8)), (F(17, 3), F(29, 9))):
        mark(a[0] * T - 8, a[1] * T - 24, (b[0] - a[0]) * T + 16, (b[1] - a[1]) * T + 32)
    (px_, py_), prx, pry = POND
    mark((px_ - prx - 1) * T, (py_ - pry - 1) * T, (prx * 2 + 2) * T, (pry * 2 + 2) * T)
    return occupied


def place_trees(occupied, pathd, water_depth):
    def free(x, y, rad=1.2):
        x0, x1 = int((x - rad) * 2), int((x + rad) * 2) + 1
        y0, y1 = int((y - rad * .6) * 2), int((y + .3) * 2) + 1
        if x0 < 0 or y0 < 0 or x1 >= MW * 2 or y1 >= MH * 2:
            return False
        if occupied[y0:y1, x0:x1].any():
            return False
        px_, py_ = int(x * T), int(y * T)
        if pathd[min(H - 1, py_), min(W - 1, px_)] < 2.4 * T:
            return False
        if water_depth[min(H - 1, py_), min(W - 1, px_)] > -10:
            return False
        return True

    def occ(x, y, rad=1.2):
        occupied[int((y - rad * .8) * 2):int((y + .4) * 2) + 1, int((x - rad) * 2):int((x + rad) * 2) + 1] = True

    def kinds(y):
        if y < FY:
            return ['pine_mist0', 'pine_mist1', 'pine_mist2', 'pine_mist0', 'bare0', 'bare1', 'tree_mist_s0', 'tree_mist_b0']
        if y < OY:
            return ['tree_green_s0', 'tree_green_b1', 'tree_lush_s1', 'tree_blossom_s0', 'tree_blossom_b1', 'tree_lush_b0', 'pine_green0', 'tree_green_s1']
        return ['tree_autumn_o_s0', 'tree_autumn_o_b1', 'tree_autumn_r_s1', 'tree_autumn_y_s0', 'tree_autumn_y_b0', 'tree_autumn_o_b0', 'tree_autumn_r_s0', 'tree_autumn_y_s1']

    def bushes(y):
        if y < FY:
            return ['bush_mist0', 'bush_mist1', 'bush_mist0', 'rock1']
        if y < OY:
            return ['bush_lush0', 'bush_green1', 'bush_blossom0', 'flowers1', 'flowers2', 'flowers_spring', 'rock0']
        return ['bush_autumn_o0', 'bush_autumn_y1', 'bush_autumn_o1', 'bush_autumn_y0', 'rock0', 'flowers3', 'bush_autumn_o0']

    # dense borders: west edge, east bank beyond river, north mist forest
    for y in np.arange(1.5, MH, 1.25):
        for x in (0.6, 2.0):
            xx_ = x + R.uniform(-.4, .4); y_ = y + R.uniform(-.3, .3)
            if free(xx_, y_, .8):
                put(R.choice(kinds(y_)), xx_, y_); occ(xx_, y_, .8)
    for y in np.arange(0.5, MH, 1.3):
        for x in np.arange(57.5, 64.5, 1.7):
            xx_ = x + R.uniform(-.5, .5); y_ = y + R.uniform(-.4, .4)
            if free(xx_, y_, .9):
                put(R.choice(kinds(y_)), xx_, y_, solid=False); occ(xx_, y_, .9)
    # random interior trees
    tries = 0
    count = 0
    while tries < 6000 and count < 150:
        tries += 1
        x = R.uniform(3, 52); y = R.uniform(15, MH - 1)
        rad = 1.4
        if free(x, y, rad):
            put(R.choice(kinds(y)), x, y); occ(x, y, rad); count += 1
    # small things
    tries = 0
    small = 0
    while tries < 6000 and small < 170:
        tries += 1
        x = R.uniform(2, 53); y = R.uniform(15, MH - .5)
        if free(x, y, .7):
            k = R.choice(bushes(y))
            put(k, x, y, solid=k.startswith(('bush', 'rock', 'stump')))
            occ(x, y, .7); small += 1
        if len(OBJS) > 700:
            break
    # mist pines thick near the gate & road edges
    for y in np.arange(15.5, FY, 1.1):
        for x in np.arange(3, 52, 1.6):
            xx_ = x + R.uniform(-.6, .6); y_ = y + R.uniform(-.4, .4)
            if free(xx_, y_, 1.0) and abs(xx_ - 31) > 5.5 and R.random() < .55:
                put(R.choice(kinds(y_)), xx_, y_); occ(xx_, y_, 1.0)
    # beyond the gate: misty meadow, only decoration
    for y in np.arange(1, 13, 1.4):
        for x in np.arange(1, 56, 2.2):
            px_, py_ = int(x * T), int(y * T)
            if R.random() < .45 and not (35 < x < 45 and y > 1) and water_depth[py_, min(W - 1, px_)] < -24:
                put(R.choice(['pine_mist0', 'pine_mist1', 'bare2', 'tree_mist_s1']), x + R.uniform(-.6, .6), y + R.uniform(-.3, .3), solid=False)


def critters_extra():
    for k in range(14):
        critter(f'butterfly{k % 3}', R.uniform(5, 50), FY + R.uniform(2, 34), 4, 20)
    for k in range(4):
        critter(f'butterfly{k % 3}', R.uniform(10, 48), OY + R.uniform(30, 46), 4, 20)


def collision(water_depth):
    G = 8
    gw, gh = W // G, H // G
    grid = np.zeros((gh, gw), np.uint8)
    # water
    wd = water_depth.reshape(gh, G, gw, G).max(axis=(1, 3))
    grid[wd > 2] = 1
    for (x, y, w, h) in BLOCK_RECTS:
        grid[max(0, int(y // G)):int(math.ceil((y + h) / G)), max(0, int(x // G)):int(math.ceil((x + w) / G))] = 1
    for (x, y, w, h) in CLEAR_RECTS:
        grid[max(0, int(y // G)):int(math.ceil((y + h) / G)), max(0, int(x // G)):int(math.ceil((x + w) / G))] = 0
    grid[:, :1] = 1; grid[:, -1:] = 1; grid[-1:, :] = 1; grid[:1, :] = 1
    # everything east of the river is unreachable anyway
    return grid


def build(outdir):
    PR.build_all()
    layout()
    ground, water, depth = paint()
    # all paths distance for tree rejection
    pathd = np.full((H, W), 1e9, np.float32)
    for pts, w in PATHS:
        pathd = np.minimum(pathd, poly_dist(pts, 4 * T) - w * T)
    (sx0, sy0), (sx1, sy1) = SQUARE
    sq = (xx >= sx0 * T - 16) & (xx < sx1 * T + 16) & (yy >= sy0 * T - 16) & (yy < sy1 * T + 16)
    pathd[sq] = -1
    occ = scatter()
    place_trees(occ, pathd, depth)
    critters_extra()
    grid = collision(depth)
    Image.fromarray(ground).save(f'{outdir}/ground.png', optimize=True)
    # water shimmer mask (for animated sparkles in-game)
    wm = (depth > 6).astype(np.uint8) * 255
    Image.fromarray(wm).resize((W // 8, H // 8), Image.NEAREST).save(f'{outdir}/watermask.png')
    data = dict(tile=T, w=W, h=H, zones=dict(north=[0, FY * T], fields=[FY * T, OY * T], old=[OY * T, H]),
                grid=dict(cell=8, w=grid.shape[1], h=grid.shape[0], rows=[''.join('1' if v else '0' for v in row) for row in grid]),
                objects=sorted(OBJS, key=lambda o: o['y']), npcs=NPCS, spots=SPOTS, critters=CRITTERS,
                start=dict(x=32 * T, y=(OY + 46.4) * T))
    return data, ground
