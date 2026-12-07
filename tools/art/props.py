"""Buildings, trees, furniture and critters for the village — all drawn with code.
Each prop registers: image, anchor (bottom-centre) and a collision footprint."""
from .px import Canvas, hexc, shade, mix, dither
import random, math

PROPS = {}   # name -> dict(c=canvas, foot=(x, y, w, h) relative to image top-left, fx=[...]) ; anchor = bottom-centre
ANIMS = {}   # name -> dict(frames=[canvases], face='L'|'R', behavior='walk'|'swim'|'fly'|'circle', fps=n)

# ---------------------------------------------------------------------------
# Effects ("fx") are attached to props here and exported to the game, so the
# engine never needs to know prop names. Offsets are relative to the prop's
# anchor (bottom-centre), in pixels. Types understood by js/engine/effects.js:
#   glow     {key, x, y, alpha, flicker, scale, tint, pulse}
#   smoke    {x, y, tint}
#   fountain {x, y}
#   float    {}                       (gentle bobbing, used by ghosts)
#   sprite   {anim, x, y, fps}        (an animated overlay, e.g. windmill blades)
#   alpha    {value}
# ---------------------------------------------------------------------------


def reg(name, c, foot=None, outline=True, factor=0.4, fx=None):
    if outline:
        c.outline(factor)
    allfx = list(getattr(c, 'fx', [])) + list(fx or [])
    PROPS[name] = dict(c=c, foot=foot, fx=allfx)
    return c


def anim(name, frames, outline=True, factor=0.4, face='L', behavior='walk', fps=4):
    """face: which way the drawn frames look ('L' or 'R'); behavior: how the game moves it."""
    for f in frames:
        if outline:
            f.outline(factor)
    ANIMS[name] = dict(frames=frames, face=face, behavior=behavior, fps=fps)


H = hexc
WOODD = H('#6b4428'); WOOD = H('#8f5e36'); WOODL = H('#b07a48')
STONE = H('#a9a3a0'); STONED = H('#7f7876'); STONEL = H('#c9c4bd')
GLOW = H('#ffd77a'); GLOWD = H('#f0a848')

# ------------------------------------------------------------------ trees
TREE_PALETTES = {
    'autumn_o': ['#a8401e', '#d8642a', '#f09a3a', '#ffd06a'],
    'autumn_r': ['#7e2430', '#b23a3a', '#e0603e', '#f6a05a'],
    'autumn_y': ['#a0701a', '#d6a02a', '#f2cc48', '#fff08a'],
    'green': ['#24603a', '#33874a', '#52ad52', '#8ad66a'],
    'lush': ['#1f5a46', '#2e8250', '#4fae4e', '#9ae070'],
    'blossom': ['#b04a7a', '#e0709a', '#ffa6c4', '#ffe0ee'],
    'mist': ['#3a5054', '#4f6a6a', '#6f8c86', '#9ab4aa'],
}


def tree(kind, big=False, seed=0):
    rnd = random.Random(seed)
    pal = [H(x) for x in TREE_PALETTES[kind]]
    W, Hh = (48, 60) if big else (36, 46)
    c = Canvas(W, Hh)
    cx = W // 2
    trunk_h = 14 if big else 11
    tw = 6 if big else 4
    # trunk
    for j in range(Hh - trunk_h - 2, Hh):
        for i in range(cx - tw // 2, cx + tw // 2):
            c.put(i, j, WOODD if i >= cx + tw // 2 - 1 else (WOODL if i == cx - tw // 2 else WOOD))
    for i in range(cx - tw // 2 - 2, cx + tw // 2 + 2):
        c.put(i, Hh - 1, WOODD)
    c.put(cx - tw // 2 - 1, Hh - 2, WOOD); c.put(cx + tw // 2, Hh - 2, WOODD)
    # canopy blobs
    R = 15 if big else 11.5
    ccy = Hh - trunk_h - R * .85
    blobs = [(cx, ccy, R)]
    for k in range(6 if big else 5):
        a = rnd.uniform(0, math.tau)
        d = R * rnd.uniform(.35, .6)
        blobs.append((cx + math.cos(a) * d * 1.1, ccy + math.sin(a) * d * .8, R * rnd.uniform(.5, .7)))
    for j in range(Hh):
        for i in range(W):
            inside = False
            for (bx, by, br) in blobs:
                if (i + .5 - bx) ** 2 + (j + .5 - by) ** 2 <= br * br:
                    inside = True
                    break
            if not inside:
                continue
            # light from top-left
            lx = (i + .5 - (cx - R * .5)) / (R * 1.6)
            ly = (j + .5 - (ccy - R * .55)) / (R * 1.6)
            dl = math.sqrt(lx * lx + ly * ly)
            t = min(.999, max(0, dl))
            # quantise into 4 tones with dithering on the borders
            v = 3 - t * 3.6
            base = int(math.floor(v))
            frac = v - base
            if dither(i, j, frac):
                base += 1
            base = max(0, min(3, base))
            c.put(i, j, pal[base])
    # leaf clusters texture
    for k in range(60 if big else 40):
        i = rnd.randrange(W); j = rnd.randrange(Hh)
        p = c.get(i, j)
        if p is not None and p in pal[1:]:
            idx = pal.index(p)
            c.put(i, j, pal[max(0, idx - 1)])
            c.put(i + 1, j, pal[max(0, idx - 1)])
    if kind == 'blossom' or kind.startswith('autumn'):
        for k in range(14 if big else 9):
            i = rnd.randrange(W); j = rnd.randrange(Hh)
            if c.get(i, j) is not None and j < Hh - trunk_h:
                c.put(i, j, H('#fff4f8') if kind == 'blossom' else pal[3])
    return c, (cx - tw // 2 - 1, Hh - 5, tw + 2, 5)


def pine(kind='mist', seed=0, h=56):
    rnd = random.Random(seed)
    pal = [H(x) for x in (['#1c3e40', '#2a5552', '#3f706a', '#6a948a'] if kind == 'mist' else ['#163f2c', '#1f5a3a', '#2f7a46', '#4f9e56'])]
    W = 34
    c = Canvas(W, h)
    cx = W // 2
    for j in range(h - 9, h):
        for i in range(cx - 2, cx + 2):
            c.put(i, j, WOODD if i > cx else WOOD)
    tiers = 4
    for t in range(tiers):
        top = int(t * (h - 14) / tiers) - 2
        bot = top + int((h - 10) / tiers * 1.55)
        for j in range(max(0, top), min(h - 8, bot)):
            w = (j - top) / (bot - top) * (W / 2 - 1 - (tiers - t - 1) * 1.2)
            for i in range(int(cx - w), int(cx + w) + 1):
                rel = (i - (cx - w)) / max(1, 2 * w)
                tone = 3 if rel < .25 else (2 if rel < .55 else (1 if rel < .85 else 0))
                if j > bot - 3:
                    tone = max(0, tone - 1)
                if (i + j) % 5 == 0 and tone > 0:
                    tone -= 1
                c.put(i, j, pal[tone])
    if kind == 'mist':
        for j in range(h):
            for i in range(W):
                p = c.get(i, j)
                if p and dither(i, j, .15 + j / h * .25):
                    c.put(i, j, mix(p, H('#c8d8d8'), .35))
    return c, (cx - 3, h - 5, 6, 5)


def bare_tree(seed=0):
    rnd = random.Random(seed)
    c = Canvas(40, 50)
    col = H('#4a4048'); coll = H('#6a5e66')

    def branch(x, y, ang, ln, w):
        if ln < 3:
            return
        x2 = x + math.cos(ang) * ln; y2 = y + math.sin(ang) * ln
        for k in range(int(ln) + 1):
            t = k / ln
            px_, py_ = x + (x2 - x) * t, y + (y2 - y) * t
            for ww in range(max(1, int(w))):
                c.put(px_ + ww, py_, col if ww else coll)
        branch(x2, y2, ang - rnd.uniform(.3, .6), ln * .68, w * .7)
        branch(x2, y2, ang + rnd.uniform(.3, .6), ln * .62, w * .7)
    branch(20, 49, -math.pi / 2, 16, 4)
    return c, (16, 45, 8, 5)


def bush(kind, seed=0):
    pal = [H(x) for x in TREE_PALETTES[kind]]
    rnd = random.Random(seed)
    c = Canvas(20, 14)
    blobs = [(10, 9, 6.5), (5.5, 10, 4.5), (14.5, 10, 4.5), (10, 6, 4.5)]
    for j in range(14):
        for i in range(20):
            if any((i + .5 - bx) ** 2 + (j + .5 - by) ** 2 <= r * r for bx, by, r in blobs):
                v = 3 - (j / 14 * 2.2 + i / 20 * 1.2)
                b = int(v)
                if dither(i, j, v - b):
                    b += 1
                c.put(i, j, pal[max(0, min(3, b))])
    if kind in ('green', 'lush'):
        for k in range(4):
            c.put(rnd.randrange(4, 16), rnd.randrange(3, 11), H(rnd.choice(['#ff6b8b', '#ffffff', '#ffd84a'])))
    return c, (3, 9, 14, 5)


# ------------------------------------------------------------------ buildings
def house(w, wall_h, roof_h, wall='timber', wallcol='#f1e2c0', roof='#c4483a', door=None, windows=(), chimney=None, sign=None,
          flowerbox=True, roofstyle='tile', seed=0):
    rnd = random.Random(seed)
    Ht = roof_h + wall_h + 1
    c = Canvas(w, Ht)
    rc = H(roof); rs = shade(rc, .78); rl = shade(rc, 1.18); rd = shade(rc, .6)
    wc = H(wallcol); ws = shade(wc, .85)
    # ---- wall
    wy = roof_h
    for j in range(wy, Ht):
        for i in range(2, w - 2):
            col = wc
            if wall == 'stone':
                row = (j - wy) // 4
                off = 0 if row % 2 else 4
                if (j - wy) % 4 == 3 or (i + off) % 8 == 0:
                    col = shade(wc, .78)
                elif (i * 7 + row * 13) % 11 == 0:
                    col = shade(wc, 1.08)
            elif wall == 'timber':
                if i in (2, 3, w - 3, w - 4) or (i - 2) % 14 in (0, 1) or j == wy + (Ht - wy) // 2:
                    col = WOOD if i % 2 else WOODD
            elif wall == 'plank':
                col = WOOD if (i // 4) % 2 else shade(WOOD, 1.08)
                if i % 4 == 0:
                    col = WOODD
            if j == Ht - 1:
                col = shade(col, .7)
            elif j >= Ht - 3 and wall != 'plank':
                col = shade(STONE, .9)
            c.put(i, j, col)
    # shadow under eaves
    for i in range(2, w - 2):
        c.put(i, wy, shade(c.get(i, wy) or wc, .6)); c.put(i, wy + 1, shade(c.get(i, wy + 1) or wc, .8))
    # ---- roof
    for j in range(0, roof_h + 1):
        inset = max(0, 3 - j) if roofstyle != 'flat' else 0
        for i in range(inset, w - inset):
            col = rc
            if roofstyle == 'tile':
                if j % 4 == 3:
                    col = rs
                elif (i + (j // 4) * 3) % 6 == 0:
                    col = rs
                elif j % 4 == 0 and (i + (j // 4) * 3) % 6 in (1, 2):
                    col = rl
            elif roofstyle == 'thatch':
                col = rc if (i * 3 + j * 7) % 5 else rs
                if j % 3 == 0 and i % 2:
                    col = rl
            elif roofstyle == 'slate':
                col = rc if (i // 3 + j // 3) % 2 else shade(rc, .9)
                if j % 3 == 2:
                    col = rs
            if j <= 1:
                col = rl if j == 0 else rc
            if j >= roof_h - 1:
                col = rd
            if i in (inset, w - inset - 1):
                col = rd
            c.put(i, j, col)
    # ridge highlight
    for i in range(4, w - 4):
        c.put(i, 1, rl)
    # ---- chimney (also registers a smoke effect for the engine)
    c.fx = []
    if chimney is not None:
        c.fx.append(dict(type='smoke', x=chimney + 3 - w // 2, y=-Ht))
        x0 = chimney
        for j in range(-0, 8):
            for i in range(x0, x0 + 6):
                c.put(i, j, STONEL if i < x0 + 2 else (STONED if i > x0 + 3 else STONE))
        for i in range(x0 - 1, x0 + 7):
            c.put(i, 0, STONED)
    # ---- door
    if door is not None:
        dx = door
        dh = min(13, wall_h - 2)
        for j in range(Ht - dh - 1, Ht - 1):
            for i in range(dx, dx + 8):
                top = Ht - dh - 1
                if j - top < 2 and (i == dx or i == dx + 7):
                    continue
                col = WOOD if (i - dx) % 3 else WOODD
                c.put(i, j, col)
        c.put(dx + 6, Ht - dh // 2 - 1, H('#f2c440'))
        for i in range(dx - 1, dx + 9):
            c.put(i, Ht - 1, STONED)
    # ---- windows
    for (wx, wyy) in windows:
        for j in range(wyy, wyy + 8):
            for i in range(wx, wx + 8):
                edge = i in (wx, wx + 7) or j in (wyy, wyy + 7)
                mid = i == wx + 3 or i == wx + 4 or j == wyy + 3
                col = WOODD if edge else (WOOD if mid else (GLOW if (i - wx) + (j - wyy) < 7 else GLOWD))
                c.put(i, j, col)
        if flowerbox:
            for i in range(wx - 1, wx + 9):
                c.put(i, wyy + 8, WOOD)
            for i in range(wx, wx + 8, 2):
                c.put(i, wyy + 7, H(rnd.choice(['#ff5a7a', '#ffd84a', '#ffffff', '#b07aff'])))
                c.put(i + 1, wyy + 7, H('#4f9a3c'))
    # ---- hanging sign
    if sign is not None:
        sx, icon = sign
        sy = roof_h + 3
        for i in range(sx - 1, sx + 12):
            c.put(i, sy - 1, WOODD)
        for j in range(sy, sy + 9):
            for i in range(sx, sx + 11):
                c.put(i, j, WOODL if (i + j) % 7 else WOOD)
        draw_icon(c, icon, sx + 2, sy + 1)
    foot = (1, roof_h - 4, w - 2, wall_h + 5)
    return c, foot


def draw_icon(c, icon, x, y):
    k = H('#3a2418')
    if icon == 'mug':
        c.rect(x + 1, y + 2, 5, 5, H('#f2c440')); c.rect(x + 1, y + 1, 5, 1, H('#ffffff')); c.vline(x + 6, y + 3, y + 5, k)
    elif icon == 'anvil':
        c.rect(x, y + 2, 7, 2, k); c.rect(x + 2, y + 4, 3, 2, k); c.rect(x + 1, y + 6, 5, 1, k)
    elif icon == 'frame':
        c.rect(x, y, 7, 7, H('#c08a3a')); c.rect(x + 1, y + 1, 5, 5, H('#6ab0e0')); c.put(x + 2, y + 4, H('#4f9a3c')); c.put(x + 3, y + 3, H('#4f9a3c'))
    elif icon == 'needle':
        c.line(x + 1, y + 6, x + 6, y + 1, H('#cfd6dc')); c.put(x + 6, y + 1, k)
        c.line(x, y + 3, x + 3, y + 6, H('#d6344a'))
    elif icon == 'horse':
        c.rect(x + 1, y + 2, 5, 3, WOODD); c.rect(x + 5, y, 2, 3, WOODD); c.vline(x + 1, y + 5, y + 6, WOODD); c.vline(x + 5, y + 5, y + 6, WOODD)
    elif icon == 'flask':
        c.rect(x + 3, y, 1, 3, H('#cfd6dc')); c.ellipse(x + 3.5, y + 4.5, 3, 2.5, H('#8a4ad6'))
    elif icon == 'star':
        c.poly([(x + 3.5, y), (x + 4.6, y + 2.6), (x + 7, y + 2.8), (x + 5, y + 4.5), (x + 5.6, y + 7), (x + 3.5, y + 5.6), (x + 1.4, y + 7), (x + 2, y + 4.5), (x, y + 2.8), (x + 2.4, y + 2.6)], H('#f2c440'))


def smithy(seed=0):
    c, foot = house(72, 26, 22, wall='stone', wallcol='#9f9a98', roof='#5a6478', roofstyle='slate', chimney=52, windows=[(6, 31)], sign=(17, 'anvil'), flowerbox=False)
    # open forge front
    x0, y0 = 30, 30
    for j in range(y0, 49):
        for i in range(x0, x0 + 34):
            c.put(i, j, H('#3a2a2a') if j < 46 else H('#2a1e1e'))
    # forge fire
    for j in range(36, 46):
        for i in range(x0 + 22, x0 + 32):
            c.put(i, j, H('#6a6260') if j < 39 or i in (x0 + 22, x0 + 31) else (H('#ff9a3a') if (i + j) % 3 else H('#ffd86a')))
    # anvil
    c.rect(x0 + 6, 41, 10, 3, H('#4a4a52')); c.rect(x0 + 9, 44, 4, 3, H('#3a3a42')); c.rect(x0 + 7, 47, 8, 1, H('#3a3a42'))
    c.hline(x0 + 6, x0 + 15, 41, H('#7a7a86'))
    # tools on wall
    for k, x in enumerate((x0 + 2, x0 + 4, x0 + 18)):
        c.vline(x, 32, 37, WOODL); c.rect(x - 1, 31, 3, 2, H('#8a8a96'))
    return c, foot


def tower(seed=0):
    W, Hh = 44, 76
    c = Canvas(W, Hh)
    cx = 22
    # round stone body
    for j in range(30, Hh):
        for i in range(5, 39):
            rel = (i - 5) / 34
            row = (j - 30) // 4
            col = STONE
            if (j - 30) % 4 == 3 or (i + (4 if row % 2 else 0)) % 7 == 0:
                col = STONED
            if rel > .72:
                col = shade(col, .8)
            elif rel < .18:
                col = shade(col, 1.1)
            c.put(i, j, col)
    # conical purple roof
    for j in range(0, 34):
        w = 3 + j * 0.62
        for i in range(int(cx - w), int(cx + w) + 1):
            rel = (i - (cx - w)) / (2 * w + .01)
            col = H('#7a3aa6') if rel < .65 else H('#55287a')
            if j % 4 == 0 and (i % 3 == 0):
                col = H('#9a5ac8')
            c.put(i, j, col)
    for i in range(3, 41):
        c.put(i, 33, H('#45206a'))
    # flag/star at tip
    c.vline(cx, -0, 3, H('#f2c440'))
    # windows glowing purple/green
    for (wx, wy) in ((12, 42), (26, 52)):
        c.ellipse(wx + 3, wy + 3, 3, 4, H('#2a1a30'))
        c.ellipse(wx + 3, wy + 3.5, 2, 3, H('#9affb0'))
    # door
    for j in range(62, Hh - 1):
        for i in range(17, 27):
            if j < 64 and i in (17, 26):
                continue
            c.put(i, j, WOOD if (i - 17) % 3 else WOODD)
    # bubbling cauldron front-left
    c.ellipse(8, Hh - 4, 6, 4, H('#2e2a30')); c.ellipse(8, Hh - 6, 5, 1.6, H('#7aff7a'))
    c.put(7, Hh - 9, H('#aaffaa')); c.put(10, Hh - 11, H('#aaffaa'))
    return c, (5, 48, 34, 28)


def tent(seed=0):
    W, Hh = 52, 44
    c = Canvas(W, Hh)
    a, b = H('#6a2a8a'), H('#e8c25a')
    cx = W // 2
    for j in range(4, Hh):
        w = min(W / 2 - 1, 4 + (j - 4) * 0.75)
        for i in range(int(cx - w), int(cx + w) + 1):
            stripe = int((i - cx) / max(1, w) * 4 + 4) % 2
            col = a if stripe else b
            if i > cx + w * .4:
                col = shade(col, .82)
            c.put(i, j, col)
    for i in range(cx - 26, cx + 26):
        c.put(i, Hh - 13, shade(a, .7))
    # entrance opening
    for j in range(Hh - 18, Hh):
        w = (j - (Hh - 18)) * 0.42
        for i in range(int(cx - w), int(cx + w) + 1):
            c.put(i, j, H('#2a1030'))
    c.ellipse(cx, Hh - 6, 3, 3, H('#9ad8ff')); c.put(cx - 1, Hh - 7, H('#ffffff'))  # crystal ball glow
    c.vline(cx, 0, 4, WOODD); c.put(cx, 0, H('#f2c440')); c.put(cx + 1, 1, H('#d6344a')); c.put(cx + 2, 1, H('#d6344a'))
    return c, (6, Hh - 14, W - 12, 14)


def stall(awning='#d6344a', goods='fruit', seed=0):
    rnd = random.Random(seed)
    W, Hh = 44, 36
    c = Canvas(W, Hh)
    aw = H(awning)
    # posts
    for x in (3, W - 5):
        for j in range(10, Hh):
            c.put(x, j, WOOD); c.put(x + 1, j, WOODD)
    # counter
    for j in range(22, Hh):
        for i in range(2, W - 2):
            c.put(i, j, WOODL if j == 22 else (WOOD if (i // 6) % 2 else shade(WOOD, .92)))
    # goods
    gcols = {'fruit': ['#e0403a', '#f2a03a', '#8ad04a', '#f2d84a'], 'cloth': ['#3a6ad6', '#e05a8a', '#f2d84a', '#4ab08a', '#ffffff'],
             'dye': ['#d6344a', '#3a6ad6', '#f2c440', '#6a3a9a', '#3aa05a'], 'gadget': ['#cfd6dc', '#2a2a2a', '#f2f2f2', '#8a8aa0']}[goods]
    for k in range(9):
        x = 5 + k * 4
        col = H(gcols[k % len(gcols)])
        if goods in ('fruit',):
            c.ellipse(x + 1.5, 20.5, 2, 2, col)
        elif goods == 'cloth':
            c.rect(x, 17, 4, 5, col); c.hline(x, x + 3, 17, shade(col, 1.2))
        elif goods == 'dye':
            c.rect(x, 17, 3, 5, H('#d8d0c0')); c.rect(x, 18, 3, 3, col)
        elif goods == 'gadget':
            c.rect(x, 15, 3, 6, H('#2a2a2a')); c.rect(x, 16, 3, 4, col); c.put(x + 1, 20, H('#ffffff'))
    # awning
    for j in range(2, 12):
        for i in range(0, W):
            stripe = (i // 5) % 2
            col = aw if stripe else H('#fbf3e0')
            if j > 8:
                col = shade(col, .82)
            c.put(i, j, col)
    for i in range(0, W, 5):
        c.put(i + 2, 12, aw if (i // 5) % 2 else H('#fbf3e0'))
    return c, (1, Hh - 10, W - 2, 10)


def fountain():
    W, Hh = 56, 40
    c = Canvas(W, Hh)
    cx, cy = 28, 26
    c.ellipse(cx, cy, 27, 13, STONED)
    c.ellipse(cx, cy - 1, 26, 12, STONE)
    c.ellipse(cx, cy - 1, 22, 9, H('#3f8fd0'))
    c.ellipse(cx - 4, cy - 3, 10, 4, H('#5aaee0'))
    # pillar
    for j in range(6, cy):
        for i in range(cx - 3, cx + 3):
            c.put(i, j, STONEL if i < cx - 1 else (STONED if i > cx + 1 else STONE))
    c.ellipse(cx, 8, 9, 4, STONE); c.ellipse(cx, 7, 7, 2.5, H('#5aaee0'))
    c.ellipse(cx, 2, 2.5, 2.5, STONEL)
    return c, (2, 18, 52, 20)


def well():
    c = Canvas(28, 34)
    c.ellipse(14, 26, 12, 7, STONED); c.ellipse(14, 25, 11, 6, STONE); c.ellipse(14, 24, 8, 4, H('#1e3a5a'))
    for x in (3, 23):
        c.vline(x, 4, 24, WOOD); c.vline(x + 1, 4, 24, WOODD)
    c.poly([(0, 6), (14, -1), (28, 6), (28, 9), (0, 9)], H('#b4483a'))
    c.hline(0, 27, 9, H('#7a2a24'))
    c.vline(14, 9, 18, H('#c8b090')); c.rect(12, 18, 4, 3, WOOD)
    return c, (2, 20, 24, 12)


def lamp():
    c = Canvas(10, 30)
    c.vline(4, 6, 29, H('#3a3440')); c.vline(5, 6, 29, H('#2a2430'))
    c.rect(2, 28, 6, 2, H('#3a3440'))
    c.rect(1, 1, 8, 7, H('#3a3440')); c.rect(2, 2, 6, 5, GLOW); c.rect(3, 3, 2, 2, H('#fff6d0'))
    c.hline(0, 9, 0, H('#3a3440'))
    return c, (2, 26, 6, 4)


def bench():
    c = Canvas(28, 14)
    c.rect(1, 2, 26, 3, WOODL); c.rect(1, 6, 26, 3, WOOD); c.hline(1, 26, 5, WOODD)
    for x in (3, 23):
        c.rect(x, 9, 2, 5, WOODD)
    return c, (1, 6, 26, 8)


def notice_board():
    c = Canvas(30, 32)
    for x in (3, 25):
        c.vline(x, 4, 31, WOOD); c.vline(x + 1, 4, 31, WOODD)
    c.rect(1, 4, 28, 18, WOODL)
    c.poly([(0, 5), (15, -1), (30, 5)], H('#8a3a2e'))
    papers = [(4, 7, '#f6f0dc'), (12, 8, '#fff7c8'), (20, 6, '#f6f0dc'), (6, 14, '#ffe0e0'), (15, 15, '#f6f0dc'), (21, 13, '#e0f0ff')]
    for (x, y, col) in papers:
        c.rect(x, y, 6, 6, H(col)); c.put(x + 2, y, H('#d6344a'))
        c.hline(x + 1, x + 4, y + 2, H('#8a8070')); c.hline(x + 1, x + 3, y + 4, H('#8a8070'))
    return c, (1, 24, 28, 8)


def fence_h(n=1):
    c = Canvas(16 * n, 14)
    for k in range(n):
        x = k * 16
        c.vline(x + 1, 2, 13, WOOD); c.vline(x + 2, 2, 13, WOODD)
    c.hline(0, 16 * n - 1, 5, WOODL); c.hline(0, 16 * n - 1, 6, WOOD)
    c.hline(0, 16 * n - 1, 10, WOODL); c.hline(0, 16 * n - 1, 11, WOOD)
    c.vline(16 * n - 2, 2, 13, WOOD); c.vline(16 * n - 1, 2, 13, WOODD)
    return c, (0, 9, 16 * n, 5)


def fence_v(n=1):
    c = Canvas(6, 16 * n + 12)
    for j in range(0, 16 * n + 12):
        c.put(2, j, WOODL); c.put(3, j, WOOD)
    for k in range(n + 1):
        y = k * 16 + 2
        c.rect(1, y, 4, 9, WOOD); c.hline(1, 4, y, WOODL)
    return c, (0, 8, 6, 16 * n)


def stone_wall(n=1):
    c = Canvas(16 * n, 20)
    for j in range(4, 20):
        for i in range(16 * n):
            row = (j - 4) // 4
            col = STONE
            if (j - 4) % 4 == 3 or (i + (5 if row % 2 else 0)) % 9 == 0:
                col = STONED
            elif j < 6:
                col = STONEL
            c.put(i, j, col)
    for i in range(16 * n):
        if (i * 7) % 5 < 3:
            c.put(i, 3, H('#5a9a4a'));
        if (i * 3) % 7 == 0:
            c.put(i, 2, H('#7ac05a'))
    return c, (0, 8, 16 * n, 12)


def arch():
    W, Hh = 72, 52
    c = Canvas(W, Hh)
    for j in range(0, Hh):
        for i in range(W):
            # opening
            dx = (i + .5 - W / 2) / 21
            dy = (j + .5 - 26) / 20
            opening = abs(i + .5 - W / 2) < 21 and (j > 26 or dx * dx + dy * dy < 1)
            if opening:
                continue
            row = j // 5
            col = STONE
            if j % 5 == 4 or (i + (6 if row % 2 else 0)) % 10 == 0:
                col = STONED
            if i < 3 or i > W - 4:
                col = shade(col, .85)
            c.put(i, j, col)
    for i in range(W):
        c.put(i, 0, STONEL); c.put(i, 1, STONEL)
    # ivy & flowers
    for k in range(40):
        i = (k * 37) % W; j = (k * 13) % 30
        if c.get(i, j):
            c.put(i, j, H('#4f9a3c')); c.put(i, j + 1, H('#3a7a30'))
    for (i, j) in ((5, 8), (66, 12), (9, 20), (62, 4)):
        c.put(i, j, H('#ff8ab0'))
    return c, None


def signpost(text_col='#f6e6c0'):
    c = Canvas(18, 26)
    c.vline(8, 6, 25, WOOD); c.vline(9, 6, 25, WOODD)
    c.rect(1, 3, 16, 7, WOODL); c.hline(1, 16, 9, WOOD)
    c.poly([(17, 3), (20, 6.5), (17, 10)], WOODL)
    c.hline(3, 13, 5, H('#6a4428')); c.hline(3, 10, 7, H('#6a4428'))
    return c, (6, 22, 6, 4)


def barrel():
    c = Canvas(12, 14)
    for j in range(1, 14):
        w = 5 - (1 if j in (1, 13) else 0)
        for i in range(6 - w, 6 + w):
            c.put(i, j, WOOD if i < 8 else WOODD)
    for j in (3, 10):
        c.hline(1, 10, j, H('#5a5a66'))
    c.ellipse(6, 2, 4.5, 1.6, WOODL)
    return c, (1, 8, 10, 6)


def crate():
    c = Canvas(14, 14)
    c.rect(0, 2, 14, 12, WOOD); c.rect(0, 0, 14, 3, WOODL)
    c.line(1, 3, 12, 12, WOODD); c.line(12, 3, 1, 12, WOODD)
    c.hline(0, 13, 13, WOODD)
    return c, (0, 7, 14, 7)


def haystack():
    c = Canvas(26, 20)
    c.ellipse(13, 12, 12.5, 8, H('#e0b84a'), lambda dx, dy, col: H('#c49a32') if dx > .3 or dy > .5 else (H('#f6d86a') if dy < -.3 else col))
    for k in range(18):
        i = (k * 11) % 24 + 1; j = (k * 7) % 12 + 5
        c.put(i, j, H('#b48a2a'))
    return c, (2, 12, 22, 8)


def rock(seed=0, s=1):
    rnd = random.Random(seed)
    W = int(16 * s); Hh = int(12 * s)
    c = Canvas(W, Hh)
    c.ellipse(W / 2, Hh * .6, W / 2 - .5, Hh * .42, STONE, lambda dx, dy, col: STONED if dx > .3 or dy > .45 else (STONEL if dx < -.2 and dy < -.1 else col))
    return c, (1, int(Hh * .5), W - 2, int(Hh * .5))


def chess_table():
    c = Canvas(30, 22)
    c.rect(4, 4, 22, 12, WOODD)
    for j in range(5, 13):
        for i in range(6, 24):
            c.put(i, j, H('#f2e6c8') if ((i - 6) // 2 + (j - 5) // 2) % 2 == 0 else H('#3a2a2a'))
    c.rect(4, 15, 22, 3, WOOD)
    c.vline(7, 18, 21, WOODD); c.vline(22, 18, 21, WOODD)
    for (i, j, col) in ((9, 6, '#ffffff'), (13, 9, '#ffffff'), (19, 7, '#222222'), (17, 11, '#222222')):
        c.rect(i, j - 2, 2, 3, H(col))
    for x in (0, 27):
        c.rect(x, 12, 3, 5, WOOD)
    return c, (2, 12, 26, 10)


def anvil_block():
    c = Canvas(14, 10)
    c.rect(0, 1, 14, 3, H('#4a4a52')); c.hline(0, 13, 1, H('#8a8a96')); c.rect(4, 4, 6, 3, H('#3a3a42')); c.rect(2, 7, 10, 3, WOODD)
    return c, (1, 5, 12, 5)


def dummy():
    c = Canvas(16, 30)
    c.vline(7, 6, 29, WOOD); c.vline(8, 6, 29, WOODD)
    c.hline(1, 14, 12, WOOD); c.hline(1, 14, 13, WOODD)
    c.ellipse(7.5, 18, 5, 6, H('#d8b46a')); c.ellipse(7.5, 5, 4, 4, H('#d8b46a'))
    c.line(4, 15, 11, 21, H('#a8843a'))
    c.put(6, 4, H('#3a2a20')); c.put(9, 4, H('#3a2a20'))
    c.ellipse(7.5, 18, 2, 2, H('#d6344a')); c.put(7, 18, H('#ffffff'))
    return c, (5, 25, 6, 5)


def weapon_rack():
    c = Canvas(26, 26)
    c.rect(1, 6, 24, 2, WOOD); c.rect(1, 20, 24, 2, WOOD); c.vline(2, 4, 25, WOODD); c.vline(23, 4, 25, WOODD)
    for k, x in enumerate((6, 11, 16, 20)):
        c.vline(x, 1, 22, H('#cfd6dc') if k % 2 == 0 else WOODL)
        c.rect(x - 1, 14 if k % 2 == 0 else 2, 3, 2, H('#e0b54a') if k % 2 == 0 else H('#cfd6dc'))
    return c, (1, 19, 24, 7)


def windmill_base():
    W, Hh = 46, 70
    c = Canvas(W, Hh)
    for j in range(16, Hh):
        w = 10 + (j - 16) * 0.2
        for i in range(int(23 - w), int(23 + w)):
            rel = (i - (23 - w)) / (2 * w)
            col = H('#efe2c4') if rel < .65 else H('#cdbd9c')
            if (j % 6 == 0) and rel < .65:
                col = H('#e0d0b0')
            c.put(i, j, col)
    c.poly([(9, 18), (23, 2), (37, 18)], H('#b4483a'))
    c.poly([(23, 2), (37, 18), (27, 18)], H('#8a3428'))
    c.rect(18, Hh - 14, 10, 14, WOOD); c.rect(19, Hh - 13, 8, 12, WOODD)
    c.rect(20, 34, 6, 6, GLOW); c.vline(23, 34, 39, WOODD)
    return c, (11, Hh - 16, 24, 16)


def windmill_blades(frame):
    c = Canvas(64, 64)
    cx = cy = 32
    for k in range(4):
        a = frame * (math.pi / 8) + k * math.pi / 2
        for r in range(3, 30):
            x = cx + math.cos(a) * r; y = cy + math.sin(a) * r
            c.put(x, y, WOODD)
            if r > 9:
                for s in range(1, 6):
                    xx = x + math.cos(a + math.pi / 2) * s; yy = y + math.sin(a + math.pi / 2) * s
                    c.put(xx, yy, H('#f6eedc') if (r + s) % 4 else H('#d8ccb0'))
    c.ellipse(cx, cy, 3, 3, WOOD)
    return c


def dovecote():
    W, Hh = 40, 74
    c = Canvas(W, Hh)
    for j in range(22, Hh):
        for i in range(8, 32):
            col = WOOD if (i // 3) % 2 else shade(WOOD, 1.08)
            if i > 26:
                col = shade(col, .8)
            c.put(i, j, col)
    for j in range(Hh - 14, Hh):
        for i in range(6, 34):
            row = j // 4
            c.put(i, j, STONED if j % 4 == 3 or (i + row * 3) % 7 == 0 else STONE)
    # pigeon holes
    for row in range(3):
        for k in range(3):
            x = 11 + k * 7; y = 27 + row * 9
            c.rect(x, y, 4, 4, H('#2a1a12'))
            c.hline(x - 1, x + 4, y + 4, WOODL)
    c.poly([(2, 24), (20, 4), (38, 24)], H('#3a6ab4'))
    c.poly([(20, 4), (38, 24), (26, 24)], H('#2a4a86'))
    c.vline(20, 0, 5, WOODD)
    c.rect(16, Hh - 12, 8, 12, WOODD)
    return c, (6, Hh - 14, 28, 14)


def wagon():
    W, Hh = 96, 66
    c = Canvas(W, Hh)
    # stage platform
    for j in range(40, 54):
        for i in range(2, W - 2):
            c.put(i, j, WOODL if j == 40 else (WOOD if (i // 8) % 2 else shade(WOOD, .92)))
    # wagon body behind
    for j in range(12, 41):
        for i in range(10, W - 10):
            c.put(i, j, H('#7a2a4a') if (i // 6) % 2 else H('#6a2240'))
    # curtains
    for j in range(14, 40):
        for i in range(14, W - 14):
            if 30 < i < W - 30 and j > 18:
                c.put(i, j, H('#2a1830'))
                continue
            fold = (i % 6) < 3
            c.put(i, j, H('#d6344a') if fold else H('#a8243a'))
    for i in range(10, W - 10):
        c.put(i, 12, H('#f2c440')); c.put(i, 13, H('#c89a2a'))
    # bunting
    for i in range(12, W - 12, 6):
        cc = H(['#ffd84a', '#3a8ad6', '#ffffff', '#4ab05a'][(i // 6) % 4])
        c.poly([(i, 4), (i + 5, 4), (i + 2.5, 9)], cc)
    c.hline(10, W - 10, 4, WOODD)
    # masks icon
    c.ellipse(W / 2 - 4, 26, 4, 4.5, H('#f6eedc')); c.ellipse(W / 2 + 4, 27, 4, 4.5, H('#f2c440'))
    c.put(W / 2 - 6, 25, H('#2a1830')); c.put(W / 2 - 3, 25, H('#2a1830')); c.hline(W / 2 - 6, W / 2 - 3, 28, H('#2a1830'))
    c.put(W / 2 + 2, 26, H('#2a1830')); c.put(W / 2 + 5, 26, H('#2a1830')); c.hline(W / 2 + 2, W / 2 + 5, 30, H('#2a1830'))
    # wheels
    for wx in (16, W - 16):
        c.ellipse(wx, 56, 9, 9, WOODD); c.ellipse(wx, 56, 7, 7, WOOD); c.ellipse(wx, 56, 2, 2, WOODD)
        for k in range(4):
            a = k * math.pi / 4
            c.line(wx - math.cos(a) * 7, 56 - math.sin(a) * 7, wx + math.cos(a) * 7, 56 + math.sin(a) * 7, WOODD)
    return c, (4, 44, W - 8, 20)


def boat():
    c = Canvas(40, 18)
    c.poly([(0, 6), (40, 6), (34, 16), (6, 16)], WOOD)
    c.hline(0, 39, 6, WOODL); c.hline(1, 38, 7, WOODL)
    for x in (12, 26):
        c.rect(x, 7, 3, 8, WOODD)
    c.line(20, 0, 20, 7, WOODD); c.poly([(21, 0), (30, 4), (21, 5)], H('#f6eedc'))
    return c, None


def dock(n=3):
    c = Canvas(16 * n, 22)
    for j in range(2, 18):
        for i in range(16 * n):
            c.put(i, j, WOODL if (j - 2) % 4 == 0 else (WOOD if (i // 16) % 2 == 0 else shade(WOOD, .95)))
    for k in range(n + 1):
        x = min(16 * n - 3, k * 16)
        c.rect(x, 2, 3, 20, WOODD)
    return c, None


def crystal():
    c = Canvas(20, 30)
    c.ellipse(10, 26, 9, 3.5, STONED)
    c.poly([(10, 0), (16, 10), (13, 26), (7, 26), (4, 10)], H('#3aff8a'))
    c.poly([(10, 0), (16, 10), (13, 26), (10, 26)], H('#1ac86a'))
    c.line(8, 6, 7, 18, H('#c8ffd8'))
    c.poly([(3, 16), (6, 14), (7, 26), (2, 26)], H('#2ae07a'))
    return c, (3, 22, 14, 6)


def hut():
    return house(48, 20, 16, wall='plank', roof='#7a6a3a', roofstyle='thatch', door=20, windows=[], flowerbox=False, seed=9)


def gate():
    W, Hh = 128, 72
    c = Canvas(W, Hh)
    # pillars
    for x0 in (0, W - 24):
        for j in range(4, Hh):
            for i in range(x0, x0 + 24):
                row = j // 5
                col = STONE if (j % 5 != 4 and (i + row * 4) % 8 != 0) else STONED
                if i > x0 + 18:
                    col = shade(col, .82)
                c.put(i, j, col)
        for i in range(x0 - 2, x0 + 26):
            c.put(i, 4, STONEL); c.put(i, 5, STONEL); c.put(i, 6, STONED)
        c.ellipse(x0 + 12, 2, 5, 3, STONEL)
    # iron bars
    IRON = H('#2e2a36'); IRONL = H('#5a5468')
    for x in range(28, W - 28, 6):
        for j in range(14, Hh):
            c.put(x, j, IRON); c.put(x + 1, j, IRONL)
        c.poly([(x - 1, 14), (x + 1, 9), (x + 3, 14)], IRON)
    for y in (24, 52):
        c.hline(24, W - 25, y, IRON); c.hline(24, W - 25, y + 1, IRONL)
    # arch top
    for i in range(24, W - 24):
        t = (i - 24) / (W - 48)
        y = 14 - math.sin(t * math.pi) * 10
        c.put(i, int(y), IRON); c.put(i, int(y) + 1, IRONL)
    # lock
    c.rect(W // 2 - 4, 34, 8, 9, H('#c8a03a')); c.rect(W // 2 - 3, 29, 6, 6, None)
    c.hline(W // 2 - 3, W // 2 + 2, 29, H('#c8a03a')); c.vline(W // 2 - 3, 29, 34, H('#c8a03a')); c.vline(W // 2 + 2, 29, 34, H('#c8a03a'))
    c.put(W // 2, 38, H('#3a2a10')); c.put(W // 2, 39, H('#3a2a10'))
    # vines
    for k in range(30):
        i = (k * 29) % 24 + (0 if k % 2 else W - 24); j = 8 + (k * 17) % 50
        c.put(i, j, H('#3a6a4a'))
    return c, (0, Hh - 12, W, 12)


def pedestal():
    c = Canvas(26, 22)
    c.rect(3, 6, 20, 14, STONE); c.rect(1, 3, 24, 4, STONEL); c.rect(1, 18, 24, 4, STONED)
    for j in range(7, 18):
        c.put(20, j, STONED); c.put(21, j, STONED); c.put(22, j, STONED)
    c.hline(6, 18, 11, STONED)
    return c, (1, 12, 24, 10)


def ghost():
    c = Canvas(20, 30)
    for j in range(2, 30):
        for i in range(20):
            dx = (i + .5 - 10) / 7
            if j < 12:
                dy = (j + .5 - 9) / 7
                ok = dx * dx + dy * dy <= 1
            else:
                ok = abs(dx) <= 1 - (j - 12) * 0.005
            if ok and not (j > 26 and (i // 3) % 2):
                c.put(i, j, H('#e6f0f6', 150))
    c.rect(6, 7, 2, 3, H('#5a6a7a', 200)); c.rect(12, 7, 2, 3, H('#5a6a7a', 200))
    return c, None


def milestone():
    c = Canvas(16, 22)
    c.rect(2, 4, 12, 18, STONE); c.ellipse(8, 5, 6, 4, STONE)
    for j in range(4, 22):
        c.put(12, j, STONED); c.put(13, j, STONED)
    c.hline(4, 10, 10, STONED); c.hline(5, 9, 13, STONED)
    c.put(3, 20, H('#5a9a4a')); c.put(4, 21, H('#5a9a4a'))
    return c, (2, 16, 12, 6)


def vane():
    c = Canvas(30, 48)
    c.vline(14, 6, 46, H('#3a3440')); c.vline(15, 6, 46, H('#2a2430'))
    c.line(4, 10, 26, 10, H('#3a3440'))
    c.poly([(22, 6), (29, 10), (22, 14)], H('#3a3440'))
    c.poly([(4, 7), (8, 10), (4, 13), (1, 10)], H('#3a3440'))
    c.ellipse(14.5, 4, 3, 3, H('#c8a03a'))
    c.rect(10, 44, 10, 4, STONE)
    # rooster
    c.ellipse(16, 18, 5, 3, H('#3a3440')); c.rect(19, 14, 2, 3, H('#3a3440'))
    return c, (10, 42, 10, 6)


def telescope():
    c = Canvas(24, 24)
    c.line(4, 22, 12, 12, WOODD); c.line(20, 22, 12, 12, WOODD); c.line(12, 22, 12, 12, WOOD)
    for k in range(10):
        c.put(8 + k, 12 - k * .6, H('#c8a03a')); c.put(8 + k, 13 - k * .6, H('#9a7a2a'))
    return c, (4, 18, 16, 6)


def wall_ruin():
    c = Canvas(64, 26)
    heights = [18, 18, 14, 18, 10, 10, 6, 6]
    for k, hgt in enumerate(heights):
        for j in range(26 - hgt, 26):
            for i in range(k * 8, k * 8 + 8):
                row = (25 - j) // 4
                col = H('#c8a888') if (j % 4 != 0 and (i + row * 4) % 8 != 0) else H('#9a7a64')
                c.put(i, j, col)
    # loose blocks + mortar bucket
    for (x, y) in ((56, 18), (48, 20)):
        c.rect(x, y, 7, 5, H('#c8a888')); c.hline(x, x + 6, y, H('#e0c8a8'))
    return c, (0, 14, 64, 12)


def boxes9():
    c = Canvas(44, 36)
    cols = ['#2f8a8a', '#b83030', '#5a7a2a', '#e07a3a', '#f0a050', '#2a8a3a', '#3a8a9a', '#3a9a5a', '#a84a2a']
    for k in range(9):
        x = (k % 3) * 14 + 2; y = (k // 3) * 11 + 2
        col = H(cols[k])
        c.rect(x, y, 12, 9, col); c.hline(x, x + 11, y, shade(col, 1.25)); c.vline(x + 11, y, y + 8, shade(col, .78))
        # number pips
        n = k + 1
        c.rect(x + 5, y + 3, 2, 3, H('#ffffff'))
    return c, (0, 20, 44, 16)


def dice_table():
    c = Canvas(22, 20)
    c.ellipse(11, 6, 10, 4, WOODL); c.rect(1, 6, 20, 2, WOOD)
    for j in range(8, 20):
        w = 8
        for i in range(11 - w, 11 + w):
            c.put(i, j, WOOD if i < 14 else WOODD)
    c.hline(3, 18, 11, H('#5a5a66')); c.hline(3, 18, 17, H('#5a5a66'))
    for (x, y) in ((7, 4), (13, 5)):
        c.rect(x, y, 3, 3, H('#ffffff')); c.put(x + 1, y + 1, H('#2a1a1a'))
    c.rect(15, 1, 3, 5, H('#f2c440'))
    return c, (2, 12, 18, 8)


def easel():
    c = Canvas(22, 32)
    c.line(4, 31, 9, 2, WOODD); c.line(17, 31, 12, 2, WOODD); c.line(11, 31, 11, 6, WOOD)
    c.rect(3, 6, 16, 14, H('#c08a3a')); c.rect(4, 7, 14, 12, H('#8ad0f0'))
    c.rect(4, 14, 14, 5, H('#5ab04a')); c.ellipse(13, 10, 2, 2, H('#ffe27a'))
    c.hline(2, 19, 20, WOODD)
    return c, (3, 26, 16, 6)


def frames_wall():
    c = Canvas(40, 18)
    pal = [('#c08a3a', '#e07a8a'), ('#8a6a3a', '#6ab0e0'), ('#d0a84a', '#8ad06a')]
    for k, x in enumerate((1, 15, 28)):
        f, inner = pal[k]
        w = 11 if k != 1 else 10
        c.rect(x, 2 + (k % 2) * 3, w, 12 - (k % 2) * 3, H(f)); c.rect(x + 2, 4 + (k % 2) * 3, w - 4, 8 - (k % 2) * 3, H(inner))
    return c, None


def vats():
    c = Canvas(48, 20)
    for k, col in enumerate(('#d6344a', '#3a6ad6', '#f2c440')):
        x = 8 + k * 16
        c.ellipse(x, 12, 7, 6, WOOD); c.ellipse(x, 9, 6, 2.5, H(col)); c.hline(x - 6, x + 6, 14, H('#5a5a66'))
    return c, (1, 8, 46, 12)


def cart():
    c = Canvas(40, 26)
    c.rect(2, 6, 30, 12, WOOD); c.hline(2, 31, 6, WOODL)
    for k in range(4):
        c.ellipse(8 + k * 6, 6, 3, 2.5, H(['#e0b84a', '#e07a3a', '#8ad04a', '#e0403a'][k]))
    c.line(31, 14, 39, 18, WOODD)
    c.ellipse(10, 20, 5, 5, WOODD); c.ellipse(10, 20, 3, 3, WOOD); c.ellipse(26, 20, 5, 5, WOODD); c.ellipse(26, 20, 3, 3, WOOD)
    return c, (2, 14, 30, 10)


def stump():
    c = Canvas(16, 12)
    c.rect(3, 4, 10, 7, WOOD); c.ellipse(8, 4, 5, 2.5, WOODL); c.ellipse(8, 4, 2.5, 1.2, WOOD)
    c.hline(2, 13, 11, WOODD)
    return c, (3, 6, 10, 6)


def log():
    c = Canvas(30, 12)
    c.rect(4, 2, 22, 9, WOOD); c.hline(4, 25, 2, WOODL); c.hline(4, 25, 10, WOODD)
    c.ellipse(4, 6.5, 3.5, 4.5, WOODL); c.ellipse(4, 6.5, 1.5, 2, WOOD)
    return c, (1, 4, 28, 8)


def flowerpot(col='#ff6b8b'):
    c = Canvas(10, 12)
    c.rect(2, 7, 6, 5, H('#c0603a')); c.hline(1, 8, 7, H('#d8784a'))
    for (i, j) in ((3, 4), (6, 3), (5, 5), (2, 2)):
        c.put(i, j, H(col)); c.put(i, j + 1, H('#4f9a3c'))
    return c, (1, 8, 8, 4)


def lute():
    c = Canvas(18, 10)
    c.ellipse(5, 5, 4.5, 4, WOODL); c.ellipse(5, 5, 1.5, 1.5, WOODD); c.line(8, 4, 17, 2, WOODD)
    return c, None


def scroll_desk():
    c = Canvas(28, 22)
    c.rect(2, 6, 24, 4, WOODL); c.rect(2, 10, 24, 3, WOOD); c.vline(4, 13, 21, WOODD); c.vline(23, 13, 21, WOODD)
    c.rect(6, 2, 10, 6, H('#f6eedc')); c.hline(7, 14, 4, H('#8a8070')); c.hline(7, 12, 6, H('#8a8070'))
    c.vline(20, 0, 6, H('#ffffff')); c.put(19, 0, H('#ffffff')); c.rect(19, 5, 3, 2, H('#2a2a3a'))
    return c, (2, 12, 24, 10)


def stable():
    c, foot = house(150, 28, 22, wall='plank', roof='#a8482e', roofstyle='tile', windows=[(14, 32), (126, 32)], flowerbox=False, sign=(40, 'horse'), seed=4)
    # three stall doors
    for k in range(3):
        x0 = 56 + k * 22
        for j in range(30, 50):
            for i in range(x0, x0 + 18):
                c.put(i, j, H('#2a1a12') if j < 38 else (WOOD if (i - x0) % 3 else WOODD))
        c.line(x0, 38, x0 + 17, 49, WOODL); c.line(x0 + 17, 38, x0, 49, WOODL)
    return c, foot


def pen_animal(kind, frame=0):
    c = Canvas(24, 20)
    if kind == 'fox':
        w = H('#f6f6f8'); ws = H('#cfd6e0')
        c.ellipse(11, 13, 7, 4, w); c.ellipse(4, 9, 3.5, 3.2, w); c.poly([(2, 6), (3, 3), (5, 6)], w); c.poly([(5, 6), (6, 3), (7, 7)], w)
        c.poly([(17, 12), (23, 8 - frame), (22, 13), (18, 15)], w); c.put(22, 9 - frame, ws)
        c.put(3, 9, H('#2a1a2a')); c.put(1, 10, H('#2a1a2a'))
        for x in (7, 9, 14, 16):
            c.vline(x, 16, 19, ws)
    elif kind == 'pelican':
        c.ellipse(12, 12, 6, 5, H('#f6f6f6')); c.ellipse(9, 5, 3, 3, H('#f6f6f6'))
        c.poly([(6, 5), (0, 8 + frame), (6, 9), (7, 7)], H('#f2b040')); c.poly([(1, 8 + frame), (6, 9), (6, 11)], H('#e8903a'))
        c.put(9, 4, H('#2a1a2a')); c.vline(11, 17, 19, H('#f2a040')); c.vline(13, 17, 19, H('#f2a040'))
        c.ellipse(15, 12, 3, 3, H('#d8dce0'))
    elif kind == 'gator':
        g = H('#4a8a3a'); gs = H('#2e6a2e')
        c.rect(3, 11, 17, 5, g); c.rect(0, 12, 5, 3, g); c.poly([(19, 11), (24, 13), (19, 16)], g)
        for x in range(4, 19, 3):
            c.put(x, 11, gs)
        c.put(4, 11, H('#ffe27a')); c.hline(0, 4, 14 + frame % 2, H('#ffffff'))
        for x in (6, 15):
            c.rect(x, 16, 2, 2, gs)
    elif kind == 'leopard':
        y = H('#e8b04a'); d = H('#5a3a1a')
        c.ellipse(12, 12, 7, 4, y); c.ellipse(5, 9, 3.5, 3.2, y); c.put(3, 6, y); c.put(7, 6, y)
        for (i, j) in ((9, 11), (12, 13), (15, 11), (13, 10), (17, 13), (10, 14)):
            c.put(i, j, d)
        c.line(19, 12, 23, 8 + frame, y); c.put(3, 9, d); c.put(6, 9, d)
        for x in (8, 10, 14, 16):
            c.vline(x, 15, 18, y)
    elif kind == 'camel':
        y = H('#d8a868')
        c.ellipse(12, 10, 7, 4, y); c.ellipse(9, 6, 2.5, 2.5, y); c.ellipse(15, 6, 2.5, 2.5, y)
        c.line(5, 10, 2, 3, y); c.line(4, 10, 1, 3, y); c.rect(0, 2, 3, 2, y)
        for x in (7, 9, 15, 17):
            c.vline(x, 13, 19, shade(y, .85))
    return c


def horse(col='#8a4a2a', frame=0, mane='#2a1a12'):
    c = Canvas(32, 24)
    b = H(col); bs = shade(b, .8); m = H(mane)
    c.ellipse(16, 12, 10, 5, b)
    c.poly([(23, 11), (27, 3), (31, 5), (29, 9), (26, 12)], b)
    for j in range(3, 11):
        c.put(25 - (j - 3) // 2, j, m)
    c.put(29, 5, H('#1a1010'))
    legs = [(8, 0), (11, 1), (20, 0), (23, 1)]
    for (x, ph) in legs:
        off = (1 if (frame + ph) % 2 else -1)
        c.line(x, 15, x + off, 23, bs); c.line(x + 1, 15, x + 1 + off, 23, bs)
    c.line(6, 10, 2, 17, m); c.line(7, 10, 3, 17, m)
    return c


def chicken(frame=0):
    c = Canvas(12, 12)
    c.ellipse(6, 7, 4, 3.5, H('#fbf7ee')); c.ellipse(8, 3.5, 2, 2, H('#fbf7ee'))
    c.put(10, 3, H('#f2a040')); c.put(8, 1, H('#d6344a')); c.put(9, 1, H('#d6344a')); c.put(8, 3, H('#2a1a1a'))
    c.vline(5, 10, 11 - frame, H('#f2a040')); c.vline(7, 10, 11 - (1 - frame), H('#f2a040'))
    c.put(2, 5, H('#e0d8c8')); c.put(1, 4, H('#e0d8c8'))
    return c


def cat(frame=0):
    c = Canvas(16, 12)
    k = H('#4a4048')
    c.ellipse(8, 8, 5, 3, k); c.ellipse(3, 5, 2.6, 2.4, k); c.put(1, 2, k); c.put(4, 2, k)
    c.line(12, 7, 15, 3 + frame, k); c.put(2, 5, H('#c8f06a')); c.put(4, 5, H('#c8f06a'))
    for x in (5, 7, 10, 11):
        c.vline(x, 10, 11, k)
    return c


def dog(col='#c88a4a', frame=0):
    c = Canvas(18, 14)
    b = H(col)
    c.ellipse(9, 8, 6, 3.5, b); c.ellipse(3, 5, 3, 3, b); c.rect(0, 5, 2, 2, b); c.put(0, 5, H('#2a1a1a'))
    c.put(4, 2, shade(b, .7)); c.put(5, 3, shade(b, .7)); c.put(2, 4, H('#2a1a1a'))
    c.line(14, 7, 17, 3 + frame * 2, b)
    for k, x in enumerate((5, 7, 11, 13)):
        o = (1 if (k + frame) % 2 else 0)
        c.vline(x + o, 11, 13, shade(b, .8))
    return c


def duck(frame=0):
    c = Canvas(12, 10)
    c.ellipse(6, 6, 4.5, 2.6, H('#f6f2e0')); c.ellipse(9, 3, 2, 2, H('#3a8a4a')); c.put(11, 3, H('#f2a040'))
    c.put(9, 2, H('#1a1a1a'))
    c.hline(1, 10, 8 + frame % 2, H('#7fc4ee'))
    return c


def pigeon(frame=0):
    c = Canvas(12, 10)
    g = H('#9aa4b8')
    c.ellipse(6, 5, 3, 2, g)
    if frame == 0:
        c.poly([(3, 4), (6, 0), (8, 4)], shade(g, 1.15))
    else:
        c.poly([(3, 5), (6, 9), (8, 5)], shade(g, .9))
    c.put(9, 4, H('#7a5aa8')); c.put(10, 4, H('#f2a040'))
    return c


def butterfly(frame=0, col='#ffd84a'):
    c = Canvas(8, 6)
    k = H(col)
    if frame == 0:
        c.rect(1, 1, 2, 3, k); c.rect(5, 1, 2, 3, k)
    else:
        c.rect(2, 2, 1, 2, k); c.rect(5, 2, 1, 2, k)
    c.vline(4, 1, 4, H('#3a2a2a'))
    return c


def smoke():
    c = Canvas(8, 8)
    c.ellipse(4, 4, 3.5, 3.5, H('#e8e4e0'))
    return c


def glow(r=24, col='#ffd77a'):
    c = Canvas(r * 2, r * 2)
    base = H(col)
    for j in range(r * 2):
        for i in range(r * 2):
            d = math.hypot(i + .5 - r, j + .5 - r) / r
            if d < 1:
                a = int((1 - d) ** 1.6 * 255)
                c.px[j][i] = (base[0], base[1], base[2], a)
    return c


def fog_puff(seed=0):
    rnd = random.Random(seed)
    W, Hh = 160, 64
    c = Canvas(W, Hh)
    for j in range(Hh):
        for i in range(W):
            dx = (i + .5 - W / 2) / (W / 2); dy = (j + .5 - Hh / 2) / (Hh / 2)
            d = dx * dx + dy * dy
            if d < 1:
                a = (1 - d) ** 1.5
                if dither(i, j, a * 0.9):
                    c.px[j][i] = (226, 236, 240, int(110 * a + 30))
    return c


def heart_locket():
    c = Canvas(12, 14)
    g = H('#f2c440')
    c.line(5, 0, 2, 4, g); c.line(6, 0, 9, 4, g)
    c.ellipse(4, 7, 2.5, 2.5, g); c.ellipse(8, 7, 2.5, 2.5, g); c.poly([(1.5, 8), (10.5, 8), (6, 13)], g)
    c.put(4, 6, H('#fff6d0'))
    return c


def flower_patch(seed=0, palette=('#ff6b8b', '#ffd84a', '#ffffff', '#9b7bff', '#ff9a3c', '#5ab0ff')):
    rnd = random.Random(seed)
    c = Canvas(40, 22)
    for k in range(28):
        x = rnd.uniform(2, 38); y = rnd.uniform(3, 20)
        dx = (x - 20) / 19; dy = (y - 11) / 9
        if dx * dx + dy * dy > 1:
            continue
        col = H(rnd.choice(palette))
        c.put(x, y + 1, H('#3a8a3a')); c.put(x, y + 2, H('#3a8a3a'))
        c.put(x - 1, y, col); c.put(x + 1, y, col); c.put(x, y - 1, col); c.put(x, y + 1, col if rnd.random() < .5 else H('#3a8a3a'))
        c.put(x, y, H('#fff2a0'))
    return c


def tower_far():
    """Distant silhouette of the tower in the north, where she might be."""
    W, Hh = 70, 150
    c = Canvas(W, Hh)
    col = H('#8aa0b4'); cs = H('#7a90a6')
    for j in range(40, Hh):
        w = 13 + (j - 40) * .05
        for i in range(int(35 - w), int(35 + w)):
            c.put(i, j, cs if i > 35 + w * .4 else col)
    c.poly([(18, 42), (35, 4), (52, 42)], H('#7a8aa8'))
    c.poly([(35, 4), (52, 42), (40, 42)], H('#6a7a98'))
    c.rect(31, 60, 8, 11, H('#ffe7a8'))   # one lit window
    c.vline(35, 60, 70, H('#e8c880'))
    for j in range(Hh):
        for i in range(W):
            p = c.get(i, j)
            if p and dither(i, j, j / Hh * .7):
                c.px[j][i] = mix(p, H('#c8d6de'), .5)
    return c


def build_all():
    rnd = 0
    for kind in ('autumn_o', 'autumn_r', 'autumn_y', 'green', 'lush', 'blossom', 'mist'):
        for big in (False, True):
            for v in range(2):
                c, foot = tree(kind, big, seed=v * 7 + (3 if big else 0) + len(kind))
                reg(f'tree_{kind}_{"b" if big else "s"}{v}', c, foot)
    for v in range(3):
        c, foot = pine('mist', v, h=52 + v * 6); reg(f'pine_mist{v}', c, foot)
        c, foot = pine('green', v + 4, h=50 + v * 6); reg(f'pine_green{v}', c, foot)
        c, foot = bare_tree(v); reg(f'bare{v}', c, foot)
    reg('tree_blossom_hero', *tree('blossom', True, seed=42))
    for kind in ('autumn_o', 'autumn_y', 'green', 'lush', 'blossom', 'mist'):
        for v in range(2):
            c, foot = bush(kind, v); reg(f'bush_{kind}{v}', c, foot)
    reg('inn', *house(112, 30, 26, wall='timber', roof='#b8402e', door=50, windows=[(10, 35), (26, 35), (74, 35), (92, 35)], chimney=88, sign=(64, 'mug'), seed=1))
    reg('gallery', *house(80, 28, 24, wall='plaster', wallcol='#e8d6f0', roof='#3a6ab4', door=36, windows=[(10, 33), (60, 33)], sign=(48, 'frame'), seed=2))
    reg('house_a', *house(64, 26, 22, wall='timber', roof='#c8603a', door=28, windows=[(8, 30), (46, 30)], chimney=46, seed=3))
    reg('house_b', *house(56, 24, 20, wall='stone', wallcol='#c8bfb4', roof='#4a8a5a', door=12, windows=[(36, 28)], chimney=8, seed=5))
    reg('house_c', *house(60, 24, 22, wall='plaster', wallcol='#f6e0b8', roof='#8a5aa8', door=26, windows=[(8, 30), (44, 30)], seed=6))
    reg('house_d', *house(52, 22, 18, wall='plaster', wallcol='#e8f0d8', roof='#d0a040', roofstyle='thatch', door=22, windows=[(6, 25), (38, 25)], seed=7))
    reg('house_e', *house(68, 26, 22, wall='timber', wallcol='#f6ecd8', roof='#3a8a9a', door=14, windows=[(32, 30), (50, 30)], chimney=50, seed=8))
    reg('cottage', *house(64, 24, 22, wall='stone', wallcol='#d8ccbc', roof='#c8a040', roofstyle='thatch', door=28, windows=[(8, 30), (46, 30)], chimney=10, seed=11))
    reg('tailor_house', *house(60, 24, 22, wall='plaster', wallcol='#fbe4e8', roof='#c84a6a', door=8, windows=[(30, 30), (46, 30)], sign=(24, 'needle'), seed=12))
    reg('smithy', *smithy(), fx=[dict(type='glow', key='glow_fire', x=21, y=-8, alpha=.6, flicker=.5, scale=.8)])
    reg('tower', *tower(), fx=[dict(type='glow', key='glow_green', x=-13, y=-30, alpha=.25, flicker=.15, scale=.5), dict(type='smoke', x=-14, y=-10, tint='#9aff9a')])
    reg('tent', *tent(), fx=[dict(type='glow', key='glow', x=0, y=-6, alpha=.35, flicker=.25, scale=.5, tint='#9ad8ff')])
    reg('stall_red', *stall('#d6344a', 'gadget'))
    reg('stall_blue', *stall('#3a6ad6', 'cloth', 2))
    reg('stall_green', *stall('#3aa05a', 'fruit', 3))
    reg('fountain', *fountain(), fx=[dict(type='fountain', x=0, y=-38)])
    reg('well', *well())
    reg('lamp', *lamp(), fx=[dict(type='glow', key='glow', x=0, y=-26, alpha=.45, flicker=.35)])
    reg('bench', *bench())
    reg('notice', *notice_board())
    for n in (1, 2, 3, 4):
        reg(f'fence_h{n}', *fence_h(n)); reg(f'fence_v{n}', *fence_v(n)); reg(f'wall{n}', *stone_wall(n))
    reg('arch', *arch())
    reg('signpost', *signpost())
    reg('barrel', *barrel())
    reg('crate', *crate())
    reg('haystack', *haystack())
    for v in range(3):
        reg(f'rock{v}', *rock(v, 1 + v * .3))
    reg('chess', *chess_table())
    reg('anvil', *anvil_block())
    reg('dummy', *dummy())
    reg('rack', *weapon_rack())
    reg('windmill', *windmill_base(), fx=[dict(type='sprite', anim='windmill_blades', x=0, y=-52, fps=5)])
    reg('dovecote', *dovecote())
    reg('wagon', *wagon())
    reg('boat', *boat())
    reg('dock2', *dock(2)); reg('dock3', *dock(3))
    reg('crystal', *crystal(), fx=[dict(type='glow', key='glow_green', x=0, y=-14, alpha=.7, flicker=.35, pulse=1.25)])
    reg('hut', *hut())
    reg('gate', *gate())
    reg('pedestal', *pedestal())
    reg('ghost', ghost()[0], None, outline=False, fx=[dict(type='float'), dict(type='alpha', value=.55)])
    reg('milestone', *milestone())
    reg('vane', *vane())
    reg('telescope', *telescope())
    reg('ruin', *wall_ruin())
    reg('boxes9', *boxes9())
    reg('dicetable', *dice_table())
    reg('easel', *easel())
    reg('frames', *frames_wall())
    reg('vats', *vats())
    reg('cart', *cart())
    reg('stump', *stump())
    reg('log', *log())
    reg('stable', *stable())
    reg('scrolldesk', *scroll_desk())
    reg('lute', *lute())
    reg('locket', heart_locket(), None)
    reg('tower_far', tower_far(), None, outline=False, fx=[dict(type='alpha', value=.85), dict(type='glow', key='glow', x=0, y=-85, alpha=.5, flicker=.3, scale=.45)])
    for k, col in enumerate(('#ff6b8b', '#ffd84a', '#9b7bff')):
        reg(f'pot{k}', *flowerpot(col))
    for v in range(4):
        reg(f'flowers{v}', flower_patch(v), None, outline=False)
    reg('flowers_spring', flower_patch(9, ('#ff8ab0', '#ffffff', '#ffd84a', '#ff6b8b')), None, outline=False)
    # anims
    anim('windmill_blades', [windmill_blades(f) for f in range(4)], behavior='none', fps=5)
    for k in ('fox', 'pelican', 'gator', 'leopard', 'camel'):
        anim(k, [pen_animal(k, 0), pen_animal(k, 1)], face='L')
    for name, col, mane in (('horse_red', '#a8381e', '#2a1a12'), ('horse_orange', '#e07a2a', '#5a2a10'), ('horse_white', '#e8e4dc', '#8a8a96'), ('horse_black', '#3a3236', '#1a1414')):
        anim(name, [horse(col, 0, mane), horse(col, 1, mane)], face='R')
    anim('chicken', [chicken(0), chicken(1)], face='R')
    anim('cat', [cat(0), cat(1)], face='L')
    for name, col in (('dog_a', '#c88a4a'), ('dog_b', '#f2f0ea'), ('dog_c', '#3a3034')):
        anim(name, [dog(col, 0), dog(col, 1)], face='L')
    anim('duck', [duck(0), duck(1)], face='R', behavior='swim')
    anim('pigeon', [pigeon(0), pigeon(1)], face='R', behavior='circle', fps=8)
    for k, col in enumerate(('#ffd84a', '#ff8ab0', '#8ad0ff')):
        anim(f'butterfly{k}', [butterfly(0, col), butterfly(1, col)], outline=False, behavior='fly', fps=10)
    reg('smoke', smoke(), None, outline=False)
    reg('glow', glow(24), None, outline=False)
    reg('glow_green', glow(32, '#5aff9a'), None, outline=False)
    reg('glow_fire', glow(28, '#ff9a3a'), None, outline=False)
    for v in range(3):
        reg(f'fog{v}', fog_puff(v), None, outline=False)
