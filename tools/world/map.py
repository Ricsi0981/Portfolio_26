"""World builder: stacks the zones from data/world.json (north → south), paints the ground,
places props / villagers / spots / critters, scatters flora and writes the collision grid.

A zone is a Python module in tools/world/zones/<id>.py. It works in LOCAL tile coordinates
(x: 0..64 tiles, y: 0..zone height) and may define:

    GRASS   = [4 hex colours, dark → light]          ground palette
    DETAIL  = dict(colors=[...], density=.01, style='leaf'|'flower'|'dot')
    TREES   = [prop names]   SMALL = [prop names]    flora used by the scatterer
    TREE_COUNT, SMALL_COUNT                           how many to try to place
    ROAD    = [(x, y), ...]                           this zone's piece of the main road
    RIVER   = [(x, y), ...]                           this zone's piece of the river
    build(ctx)      required: props, paths, ponds, critters ... (see ZoneCtx below)
    decorate(ctx)   optional: runs after painting (can test water / free space)
    post(img, ctx)  optional: extra painting on the finished ground (numpy RGB float array)

Villagers and spots are NOT placed here: they come from data/villagers.json and data/spots.json.
"""
import importlib, json, math, os, random, zlib
import numpy as np
from PIL import Image

from art.px import hexc
from art import props as PR

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T = 16


def C(h):
    return np.array(hexc(h)[:3], dtype=np.float32)


def stable_rng(*key):
    """Deterministic RNG from any key: the same key always gives the same numbers,
    so editing one part of the map never reshuffles another."""
    return random.Random(zlib.crc32('|'.join(map(str, key)).encode()))


def smooth_path(pts, steps=6):
    """Catmull-Rom smoothing for nicer winding paths."""
    if len(pts) < 3:
        return pts
    out = []
    P = [pts[0]] + list(pts) + [pts[-1]]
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


class World:
    def __init__(self):
        self.cfg = json.load(open(os.path.join(ROOT, 'data', 'world.json'), encoding='utf-8'))
        self.villagers = json.load(open(os.path.join(ROOT, 'data', 'villagers.json'), encoding='utf-8'))
        self.spots_data = json.load(open(os.path.join(ROOT, 'data', 'spots.json'), encoding='utf-8'))
        T_ = self.cfg.get('tileSize', 16)
        assert T_ == T, 'tileSize other than 16 is not supported by the art generators'
        self.MW = self.cfg['widthTiles']
        self.zones = []
        top = 0
        for z in self.cfg['zones']:
            mod = importlib.import_module(f'world.zones.{z["id"]}')
            self.zones.append(dict(id=z['id'], top=top, height=z['height'], mod=mod))
            top += z['height']
        self.MH = top
        self.W, self.H = self.MW * T, self.MH * T
        self.objs, self.npcs, self.spots, self.critters = [], [], [], []
        self.block_rects, self.clear_rects, self.keep_clear = [], [], []
        self.features = []        # painting instructions (global tile coords)
        self.road, self.river = [], []

    def zone(self, zid):
        return next(z for z in self.zones if z['id'] == zid)

    def ctx(self, zid):
        return ZoneCtx(self, self.zone(zid))

    # --------------------------------------------------------------- placing
    def put(self, name, x, y, solid=True, depth=None, extra=None):
        """Place a prop with its bottom-centre at global tile coords (x, y)."""
        if name not in PR.PROPS:
            raise KeyError(f'unknown prop "{name}"')
        p = PR.PROPS[name]
        o = dict(k=name, x=round(x * T), y=round(y * T))
        if depth is not None:
            o['d'] = depth
        if extra:
            o.update(extra)
        self.objs.append(o)
        if solid and p['foot']:
            fx, fy, fw, fh = p['foot']
            c = p['c']
            self.block_rects.append((x * T - c.w / 2 + fx, y * T - c.h + fy, fw, fh))
        return o

    def place_people_and_spots(self):
        for vid, v in self.villagers['villagers'].items():
            z = self.zone(v['zone'])
            pl = v['place']
            self.npcs.append(dict(id=vid, x=round(pl['x'] * T), y=round((pl['y'] + z['top']) * T), face=pl.get('face', 'down'),
                                  wander=pl.get('wander', 0), zone=v['zone']))
        for sid, s in self.spots_data.items():
            z = self.zone(s['zone'])
            pl = s['place']
            self.spots.append(dict(id=sid, x=round(pl['x'] * T), y=round((pl['y'] + z['top']) * T), r=round(pl.get('r', 1.4) * T)))

    # --------------------------------------------------------------- painting
    def paint(self):
        W, H = self.W, self.H
        rng = np.random.default_rng(7)
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        self.yy, self.xx = yy, xx
        BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dtype=np.float32)
        BAY = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16

        def noise(scale, seed):
            r = np.random.default_rng(seed)
            gw, gh = W // scale + 2, H // scale + 2
            small = (r.random((gh, gw)) * 255).astype(np.uint8)
            im = Image.fromarray(small).resize((gw * scale, gh * scale), Image.BICUBIC)
            return np.asarray(im, dtype=np.float32)[:H, :W] / 255.0
        self.noise = noise

        # ---- grass: one palette per zone, dithered blend across each boundary
        big, mid = noise(48, 2), noise(12, 3)
        fine = rng.random((H, W)).astype(np.float32)
        v = big * 1.4 + mid * .9 + fine * .45
        v = (v - v.min()) / (v.max() - v.min())
        idx = np.clip((v * 3.6 - .3 + (BAY - .5) * .5), 0, 3).astype(int)
        edge_noise = noise(24, 1) * 48 - 24
        img = np.stack([C(c) for c in self.zones[0]['mod'].GRASS])[idx]
        zone_idx = np.zeros((H, W), np.int16)
        for i, z in enumerate(self.zones[1:], start=1):
            yb = z['top'] * T + edge_noise
            t = np.clip((yy - yb) / 56 + .5, 0, 1)
            sel = BAY < t
            pal = np.stack([C(c) for c in z['mod'].GRASS])[idx]
            img[sel] = pal[sel]
            zone_idx[yy >= yb] = i
        blade = rng.random((H, W)) < .035
        dark = blade & (rng.random((H, W)) < .5)
        img[dark] *= .82
        img[blade & ~dark] = np.minimum(255, img[blade & ~dark] * 1.12)

        F = self.features
        # ---- hills, crops, dirt patches
        for f in [f for f in F if f['type'] == 'hill']:
            cx, cy, rx, ry = f['c'][0], f['c'][1], f['rx'], f['ry']
            m = ((xx - cx * T) / (rx * T)) ** 2 + ((yy - cy * T) / (ry * T)) ** 2 < 1
            img[m] = img[m] * 1.06 + 6
        for f in [f for f in F if f['type'] == 'crops']:
            (x0, y0), (x1, y1) = f['a'], f['b']
            m = (xx >= x0 * T) & (xx < x1 * T) & (yy >= y0 * T) & (yy < y1 * T)
            ry_ = (yy - y0 * T) % 6
            img[m & (ry_ < 2)] = C('#8a5e3a')
            mm = m & (ry_ >= 2) & (rng.random((H, W)) < .75)
            img[mm] = np.where((xx[mm] % 3 == 0)[:, None], C('#c8a040'), C('#e8c45a'))
        for f in [f for f in F if f['type'] == 'dirt']:
            (x0, y0), (x1, y1) = f['a'], f['b']
            m = (xx >= x0 * T) & (xx < x1 * T) & (yy >= y0 * T) & (yy < y1 * T) & (noise(6, 11) > .35)
            img[m] = img[m] * .4 + C('#b0885a') * .6
        # ---- paths (the main road is assembled from every zone's ROAD piece)
        dirt = [C('#9a6e44'), C('#b8895a'), C('#cca06c'), C('#dcb880')]
        en = noise(5, 21)
        self.pathd = np.full((H, W), 1e9, np.float32)
        for f in [f for f in F if f['type'] == 'path']:
            pts, w = smooth_path(f['pts']), f['w']
            d = self.poly_dist(pts, (w + 4) * T)
            self.pathd = np.minimum(self.pathd, d - w * T)
            r = w * T + (en - .5) * 6
            m = d < r
            tone = np.where(d < r - 3, 2, 1)
            tone = np.where(rng.random((H, W)) < .08, 3, tone)
            tone = np.where(rng.random((H, W)) < .05, 0, tone)
            for k in range(4):
                img[m & (tone == k)] = dirt[k]
            edge = m & (d > r - 1.5)
            img[edge] = img[edge] * .82
        # ---- cobblestone squares
        self.cobble = np.zeros((H, W), bool)
        for f in [f for f in F if f['type'] == 'cobble']:
            (x0, y0), (x1, y1) = f['a'], f['b']
            X0, Y0, X1, Y1 = x0 * T, y0 * T, x1 * T, y1 * T
            rad = 30
            cx_ = np.clip(xx, X0 + rad, X1 - rad); cy_ = np.clip(yy, Y0 + rad, Y1 - rad)
            inside = (np.hypot(xx - cx_, yy - cy_) < rad + (en - .5) * 4) & (xx >= X0 - 4) & (xx < X1 + 4) & (yy >= Y0 - 4) & (yy < Y1 + 4)
            self.cobble |= inside
            self.pathd[(xx >= X0 - 16) & (xx < X1 + 16) & (yy >= Y0 - 16) & (yy < Y1 + 16)] = -1
            cw, ch = 8, 6
            rowi = (yy // ch).astype(int)
            offx = np.where(rowi % 2 == 0, 0, cw // 2)
            cellx = ((xx + offx) // cw).astype(int)
            lx = (xx + offx) % cw; ly = yy % ch
            mortar = (lx == 0) | (ly == 0)
            h = (cellx * 73856093 ^ rowi * 19349663) % 7
            stones = ['#c8b8a2', '#b8a892', '#d6c8b2', '#bfb09c', '#cdbfa8', '#b0a08c', '#d0c4ae']
            for k in range(7):
                img[inside & ~mortar & (h == k)] = C(stones[k])
            img[inside & ~mortar & (ly == 1)] *= 1.06
            img[inside & ~mortar & (lx == cw - 1)] *= .9
            img[inside & mortar] = C('#8c7e72')
            if f.get('ring'):
                fx_, fy_ = f['ring'][0] * T, f['ring'][1] * T
                ring = inside & (np.abs(np.hypot((xx - fx_) / 1.6, yy - fy_) - 46) < 3)
                img[ring & ~mortar] = C('#a88a6a')
        # ---- flower-row gardens (every 2nd row blue, the 3rd row red: nth-child)
        for f in [f for f in F if f['type'] == 'garden']:
            (x0, y0), (x1, y1) = f['a'], f['b']
            m = (xx >= x0 * T) & (xx < x1 * T) & (yy >= y0 * T) & (yy < y1 * T)
            gr = ((yy - y0 * T) // 12).astype(int)
            lyy = (yy - y0 * T) % 12
            img[m & (lyy >= 8)] = C('#7a5034')
            img[m & (lyy < 8)] = C('#4e8e3a')
            flower = m & (lyy >= 2) & (lyy < 7) & ((xx % 6) < 3) & (((xx // 6) + gr) % 2 == 0)
            col = np.zeros((H, W, 3), np.float32)
            col[:] = C('#ece8f0')
            col[gr % 2 == 1] = C('#6ab0ff')
            col[gr == 2] = C('#ff3a4a')
            img[flower] = col[flower]
        # ---- water: river (assembled from every zone's RIVER piece) + ponds, sandy shores
        depth = np.full((H, W), -1e9, np.float32)
        if len(self.river) > 1:
            dr = self.poly_dist(smooth_path(self.river, 8), 5 * T)
            hw = (1.7 + np.clip(yy / H, 0, 1) * 1.3) * T + (noise(8, 31) - .5) * 8
            depth = np.maximum(depth, hw - dr)
        for f in [f for f in F if f['type'] == 'pond']:
            (px_, py_), prx, pry = f['c'], f['rx'], f['ry']
            dp = np.sqrt(((xx - px_ * T) / (prx * T)) ** 2 + ((yy - py_ * T) / (pry * T)) ** 2)
            depth = np.maximum(depth, (1 - dp) * pry * T + (noise(6, 33) - .5) * 5)
        sand = (depth > -4) & (depth <= 0)
        img[sand] = np.where((rng.random((H, W))[sand] < .15)[:, None], C('#d4bc78'), C('#e6d28e'))
        water = depth > 0
        deep = [C('#6cc0ea'), C('#4aa4de'), C('#3a8ad0'), C('#2e74ba')]
        lvl = np.clip((depth / 5 + (BAY - .5) * .9).astype(int), 0, 3)
        for k in range(4):
            img[water & (lvl == k)] = deep[k]
        sparkle = water & (rng.random((H, W)) < .006) & (depth > 6)
        img[sparkle] = C('#d8f2ff')
        img[np.roll(sparkle, 1, axis=1) & water] = C('#a8dcf6')
        img[water & (depth < 1.5)] = C('#a8dcf2')
        self.depth = depth
        # ---- per-zone details: fallen leaves, flowers, pale specks
        grassy = ~water & ~sand & ~self.cobble
        R = random.Random(7)
        for i, z in enumerate(self.zones):
            det = getattr(z['mod'], 'DETAIL', None)
            if not det:
                continue
            pick = grassy & (zone_idx == i) & (rng.random((H, W)) < det['density'])
            ys, xs = np.nonzero(pick)
            cols = [C(c) for c in det['colors']]
            for y, x in zip(ys, xs):
                col = R.choice(cols)
                if det['style'] == 'flower' and R.random() < .5:
                    for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, -1), (0, 1)):
                        if 0 <= y + dy < H and 0 <= x + dx < W:
                            img[y + dy, x + dx] = col if (dx, dy) != (0, 0) else C('#fff2a0')
                    if y + 2 < H:
                        img[y + 2, x] = C('#2e7a32')
                else:
                    img[y, x] = col
                    if det['style'] == 'leaf' and x + 1 < W:
                        img[y, x + 1] = col * .8
        for z in self.zones:
            if hasattr(z['mod'], 'post'):
                z['mod'].post(img, self.ctx(z['id']))
        return np.clip(img, 0, 255).astype(np.uint8)

    def poly_dist(self, pts, pad):
        """Distance (px) from every pixel to a polyline given in global tile coords."""
        W, H, xx, yy = self.W, self.H, self.xx, self.yy
        d = np.full((H, W), 1e9, np.float32)
        P = [(x * T, y * T) for x, y in pts]
        for (ax, ay), (bx, by) in zip(P[:-1], P[1:]):
            x0, x1 = int(max(0, min(ax, bx) - pad)), int(min(W, max(ax, bx) + pad))
            y0, y1 = int(max(0, min(ay, by) - pad)), int(min(H, max(ay, by) + pad))
            if x1 <= x0 or y1 <= y0:
                continue
            px, py = xx[y0:y1, x0:x1], yy[y0:y1, x0:x1]
            dx, dy = bx - ax, by - ay
            L = dx * dx + dy * dy + 1e-9
            t = np.clip(((px - ax) * dx + (py - ay) * dy) / L, 0, 1)
            sub = np.hypot(px - (ax + t * dx), py - (ay + t * dy))
            d[y0:y1, x0:x1] = np.minimum(d[y0:y1, x0:x1], sub)
        return d

    # --------------------------------------------------------------- scatter
    def build_occupancy(self):
        occ = np.zeros((self.MH * 2, self.MW * 2), bool)   # 8px cells

        def mark(x, y, w, h):
            occ[max(0, int(y // 8)):int((y + h) // 8) + 1, max(0, int(x // 8)):int((x + w) // 8) + 1] = True
        for r in self.block_rects:
            mark(*r)
        for o in self.objs:
            c = PR.PROPS[o['k']]['c'] if o['k'] in PR.PROPS else None
            if c:
                mark(o['x'] - c.w / 2, o['y'] - c.h * .5, c.w, c.h * .5)
        for n in self.npcs:
            mark(n['x'] - 24, n['y'] - 24, 48, 40)
        for s in self.spots:
            mark(s['x'] - s['r'], s['y'] - s['r'], s['r'] * 2, s['r'] * 2)
        for (x0, y0, x1, y1) in self.keep_clear:
            mark(x0 * T - 8, y0 * T - 24, (x1 - x0) * T + 16, (y1 - y0) * T + 32)
        self.occ = occ

    def free(self, x, y, rad=1.2, path_margin=2.4):
        x0, x1 = int((x - rad) * 2), int((x + rad) * 2) + 1
        y0, y1 = int((y - rad * .6) * 2), int((y + .3) * 2) + 1
        if x0 < 0 or y0 < 0 or x1 >= self.MW * 2 or y1 >= self.MH * 2:
            return False
        if self.occ[y0:y1, x0:x1].any():
            return False
        px_, py_ = min(self.W - 1, int(x * T)), min(self.H - 1, int(y * T))
        if self.pathd[py_, px_] < path_margin * T:
            return False
        if self.depth[py_, px_] > -10:
            return False
        return True

    def occupy(self, x, y, rad=1.2):
        self.occ[int((y - rad * .8) * 2):int((y + .4) * 2) + 1, max(0, int((x - rad) * 2)):int((x + rad) * 2) + 1] = True

    def try_put(self, name, x, y, rad=1.0, solid=True):
        if self.free(x, y, rad):
            self.put(name, x, y, solid=solid)
            self.occupy(x, y, rad)
            return True
        return False

    def scatter(self):
        """Stable scatter: candidate #i always gets the same random numbers, whatever else changed."""
        for z in self.zones:
            m = z['mod']
            top, h = z['top'], z['height']
            trees, small = getattr(m, 'TREES', []), getattr(m, 'SMALL', [])
            # dense west border
            for i, y in enumerate(np.arange(.5, h, 1.25)):
                for j, x in enumerate((0.6, 2.0)):
                    r = stable_rng(z['id'], 'west', i, j)
                    xx_, yy_, k = x + r.uniform(-.4, .4), top + y + r.uniform(-.3, .3), r.random()
                    if trees:
                        self.try_put(trees[int(k * len(trees))], xx_, yy_, .8)
            # forest on the far bank of the river
            for i, y in enumerate(np.arange(.5, h, 1.3)):
                for j, x in enumerate(np.arange(57.5, self.MW + .5, 1.7)):
                    r = stable_rng(z['id'], 'east', i, j)
                    xx_, yy_, k = x + r.uniform(-.5, .5), top + y + r.uniform(-.4, .4), r.random()
                    if trees:
                        self.try_put(trees[int(k * len(trees))], xx_, yy_, .9, solid=False)
            # interior trees, then small things
            placed = 0
            for i in range(3000):
                if not trees or placed >= getattr(m, 'TREE_COUNT', 50):
                    break
                r = stable_rng(z['id'], 'tree', i)
                x, y, k = r.uniform(3, 52), top + r.uniform(0, h), r.random()
                placed += self.try_put(trees[int(k * len(trees))], x, y, 1.4)
            placed = 0
            for i in range(3000):
                if not small or placed >= getattr(m, 'SMALL_COUNT', 50):
                    break
                r = stable_rng(z['id'], 'small', i)
                x, y, k = r.uniform(2, 53), top + r.uniform(0, h), r.random()
                name = small[int(k * len(small))]
                placed += self.try_put(name, x, y, .7, solid=name.startswith(('bush', 'rock', 'stump')))

    # --------------------------------------------------------------- collision + export
    def collision(self):
        G = 8
        gw, gh = self.W // G, self.H // G
        grid = np.zeros((gh, gw), np.uint8)
        wd = self.depth.reshape(gh, G, gw, G).max(axis=(1, 3))
        grid[wd > 2] = 1
        for (x, y, w, h) in self.block_rects:
            grid[max(0, int(y // G)):int(math.ceil((y + h) / G)), max(0, int(x // G)):int(math.ceil((x + w) / G))] = 1
        for (x, y, w, h) in self.clear_rects:
            grid[max(0, int(y // G)):int(math.ceil((y + h) / G)), max(0, int(x // G)):int(math.ceil((x + w) / G))] = 0
        grid[:, :1] = 1; grid[:, -1:] = 1; grid[-1:, :] = 1; grid[:1, :] = 1
        return grid

    def build(self, outdir):
        PR.build_all()
        for z in self.zones:
            ctx = self.ctx(z['id'])
            for pt in getattr(z['mod'], 'ROAD', []):
                self.road.append((pt[0], pt[1] + z['top']))
            for pt in getattr(z['mod'], 'RIVER', []):
                self.river.append((pt[0], pt[1] + z['top']))
            z['mod'].build(ctx)
        if self.road:
            self.features.insert(0, dict(type='path', pts=self.road, w=1.35))
        self.place_people_and_spots()
        ground = self.paint()
        self.build_occupancy()
        for z in self.zones:
            if hasattr(z['mod'], 'decorate'):
                z['mod'].decorate(self.ctx(z['id']))
        self.scatter()
        grid = self.collision()
        # ground split in chunks: keeps every texture well under GPU limits however tall the map grows
        chunks = []
        CH = 512
        for k, y0 in enumerate(range(0, self.H, CH)):
            h = min(CH, self.H - y0)
            Image.fromarray(ground[y0:y0 + h]).save(os.path.join(outdir, f'ground_{k}.png'), optimize=True)
            chunks.append(dict(key=f'ground_{k}', file=f'ground_{k}.png', y=y0, h=h))
        wm = (self.depth > 6).astype(np.uint8) * 255
        Image.fromarray(wm).resize((self.W // 8, self.H // 8), Image.NEAREST).save(os.path.join(outdir, 'watermask.png'))
        start = self.cfg['start']
        sz = self.zone(start['zone'])
        data = dict(
            version=2, tile=T, w=self.W, h=self.H,
            zones=[dict(id=z['id'], top=z['top'] * T, bottom=(z['top'] + z['height']) * T) for z in self.zones],
            ground=chunks,
            grid=dict(cell=8, w=grid.shape[1], h=grid.shape[0], rows=[''.join('1' if v else '0' for v in row) for row in grid]),
            objects=sorted(self.objs, key=lambda o: o['y']), npcs=self.npcs, spots=self.spots, critters=self.critters,
            props={k: dict(fx=v['fx']) for k, v in PR.PROPS.items() if v['fx']},
            critterKinds={k: dict(face=a['face'], behavior=a['behavior'], fps=a['fps'], frames=len(a['frames'])) for k, a in PR.ANIMS.items()},
            start=dict(x=round(start['x'] * T), y=round((start['y'] + sz['top']) * T), face=start.get('face', 'down')))
        return data, ground


class ZoneCtx:
    """What a zone module can do. All coordinates are LOCAL tiles of that zone."""

    def __init__(self, world, zone):
        self.w, self.z = world, zone
        self.id, self.top, self.height = zone['id'], zone['top'], zone['height']
        self.width = world.MW

    def g(self, x, y):
        return (x, y + self.top)

    def put(self, name, x, y, solid=True, depth=None):
        return self.w.put(name, x, y + self.top, solid=solid, depth=depth if depth is None else depth)

    def critter(self, kind, x, y, area=2.0, speed=18):
        if kind not in PR.ANIMS:
            raise KeyError(f'unknown critter "{kind}"')
        self.w.critters.append(dict(k=kind, x=round(x * T), y=round((y + self.top) * T), area=round(area * T), speed=speed))

    def block(self, x0, y0, x1, y1):
        self.w.block_rects.append((x0 * T, (y0 + self.top) * T, (x1 - x0) * T, (y1 - y0) * T))

    def clear(self, x0, y0, x1, y1):
        """Make an area walkable even if water or props block it (e.g. a dock)."""
        self.w.clear_rects.append((x0 * T, (y0 + self.top) * T, (x1 - x0) * T, (y1 - y0) * T))

    def keep_clear(self, x0, y0, x1, y1):
        """No random trees/bushes in this rectangle."""
        self.w.keep_clear.append((x0, y0 + self.top, x1, y1 + self.top))

    def rng(self, *key):
        return stable_rng(self.id, *key)

    # painting features
    def path(self, pts, w=1.0):
        self.w.features.append(dict(type='path', pts=[self.g(*p) for p in pts], w=w))

    def cobble(self, a, b, ring=None):
        self.w.features.append(dict(type='cobble', a=self.g(*a), b=self.g(*b), ring=self.g(*ring) if ring else None))
        self.keep_clear(a[0], a[1], b[0], b[1])

    def pond(self, c, rx, ry):
        self.w.features.append(dict(type='pond', c=self.g(*c), rx=rx, ry=ry))
        self.keep_clear(c[0] - rx - 1, c[1] - ry - 1, c[0] + rx + 1, c[1] + ry + 1)

    def garden(self, a, b):
        self.w.features.append(dict(type='garden', a=self.g(*a), b=self.g(*b)))
        self.keep_clear(a[0], a[1], b[0], b[1])

    def crops(self, a, b):
        self.w.features.append(dict(type='crops', a=self.g(*a), b=self.g(*b)))
        self.keep_clear(a[0], a[1], b[0], b[1])

    def dirt(self, a, b):
        self.w.features.append(dict(type='dirt', a=self.g(*a), b=self.g(*b)))
        self.keep_clear(a[0], a[1], b[0], b[1])

    def hill(self, c, rx, ry):
        self.w.features.append(dict(type='hill', c=self.g(*c), rx=rx, ry=ry))

    # after painting (decorate hook)
    def water_at(self, x, y):
        H, W = self.w.depth.shape
        return self.w.depth[min(H - 1, max(0, int((y + self.top) * T))), min(W - 1, max(0, int(x * T)))] > -24

    def try_put(self, name, x, y, rad=1.0, solid=True):
        return self.w.try_put(name, x, y + self.top, rad, solid)
