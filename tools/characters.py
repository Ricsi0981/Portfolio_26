"""Parametric pixel characters: every villager is a recipe (skin, hair, clothes, hat, quirks)
rendered into a 4-direction walk sheet plus a large dialogue portrait."""
from px import Canvas, hexc, shade, mix
import math

FW, FH = 20, 32          # frame size
OX, OY = 2, 4            # figure origin inside frame
EYE = hexc('#2a1b2d')
BLUSH = hexc('#f08a8a')
BELT = hexc('#5a3a28')
METAL = hexc('#b8c4d0')
WOOD = hexc('#8a5a34')

SKINS = {'light': '#f6d2b0', 'fair': '#f1c39a', 'tan': '#d9a06b', 'brown': '#a8693f', 'dark': '#6e4127', 'pale': '#f8e0cc'}


def C(v):
    return hexc(v) if isinstance(v, str) else v


class Fig:
    """Draws one frame. dir: 0 down, 1 up, 2 right (left = mirrored). frame: 0 stand, 1 & 2 steps."""

    def __init__(self, p, d, f):
        self.p, self.d, self.f = p, d, f
        self.c = Canvas(FW, FH)
        kind = p.get('kind', 'adult')
        self.kid = kind == 'kid'
        self.old = kind == 'old'
        self.big = kind == 'big'
        self.dy = 4 if self.kid else (1 if self.old else 0)
        self.skin = C(SKINS.get(p.get('skin', 'fair'), p.get('skin', 'fair')))
        self.hair = C(p.get('hair', '#5b3a29'))
        self.top = C(p.get('top', '#4f7fbf'))
        self.bot = C(p.get('bottom', '#5c4a3a'))
        self.shoe = C(p.get('shoes', '#3d2a22'))

    def P(self, x, y, c):
        self.c.put(OX + x, OY + y + self.dy, c)

    def R(self, x, y, w, h, c):
        for j in range(h):
            for i in range(w):
                self.P(x + i, y + j, c)

    # ---------------- body
    def legs(self):
        d, f = self.d, self.f
        top = 16 if self.kid else 22  # (kid offset already in dy: kid legs shorter)
        y0 = 22 if not self.kid else 20
        L = 27 - y0 - self.dy  # leg length incl. shoe row
        bot, sh = self.bot, self.shoe
        dress = self.p.get('dress')
        if d in (0, 1):
            for side, x in ((0, 5), (1, 8)):
                lift = 1 if (f == 1 and side == 1) or (f == 2 and side == 0) else 0
                col = bot if side == 0 else shade(bot, 0.82)
                self.R(x, y0, 3, L - 1 - lift, col)
                self.R(x, y0 + L - 1 - lift, 3, 1, sh)
            if dress:
                for j in range(0, max(2, L - 2)):
                    w = 8 + (j // 2) * 2
                    x0 = 8 - w // 2
                    for i in range(w):
                        self.P(x0 + i, y0 - 1 + j, shade(self.dresscol(), 0.85) if i >= w * 0.7 else self.dresscol())
        else:
            if f == 0:
                self.R(6, y0, 4, L - 1, bot)
                self.R(6, y0 + L - 1, 5, 1, sh)
            else:
                fwd = 1 if f == 1 else -1
                # back leg
                for j in range(L - 1):
                    self.P(6 - fwd + (j * fwd) // 3 - (0 if fwd > 0 else 0), y0 + j, shade(bot, 0.8))
                    self.P(7 - fwd + (j * fwd) // 3, y0 + j, shade(bot, 0.8))
                # front leg
                for j in range(L - 1):
                    self.P(7 + (j * fwd) // 2, y0 + j, bot)
                    self.P(8 + (j * fwd) // 2, y0 + j, bot)
                self.P(5 - fwd + ((L - 1) * fwd) // 3, y0 + L - 1, sh); self.P(6 - fwd + ((L - 1) * fwd) // 3, y0 + L - 1, sh); self.P(7 - fwd + ((L - 1) * fwd) // 3, y0 + L - 1, sh)
                fx = 7 + ((L - 1) * fwd) // 2
                self.P(fx, y0 + L - 1, sh); self.P(fx + 1, y0 + L - 1, sh); self.P(fx + 2, y0 + L - 1, sh)
            if dress:
                for j in range(0, max(2, L - 2)):
                    w = 6 + (j // 2) * 2
                    x0 = 8 - w // 2
                    for i in range(w):
                        self.P(x0 + i, y0 - 1 + j, shade(self.dresscol(), 0.85) if i < 2 else self.dresscol())

    def dresscol(self):
        return C(self.p.get('dresscol', self.top))

    def torso(self):
        d, f = self.d, self.f
        top = self.top
        y0 = 15 if not self.kid else 13
        y1 = 21 if not self.kid else 19
        sh = shade(top, 0.78)
        if d in (0, 1):
            self.R(5, y0, 6, 1, top)
            self.R(4, y0 + 1, 8, y1 - y0, top)
            for j in range(y0 + 1, y1 + 1):
                self.P(11, j, sh)
            if not self.p.get('dress') and not self.p.get('robe'):
                self.R(4, y1, 8, 1, BELT)
                if d == 0 and self.p.get('buckle', True):
                    self.P(7, y1, hexc('#e0b54a')); self.P(8, y1, hexc('#e0b54a'))
            if self.p.get('robe'):
                # robe continues down over legs
                for j in range(y1, 27 - self.dy):
                    w = 8 + (j - y1) // 2
                    x0 = 8 - (w + 1) // 2
                    for i in range(w):
                        self.P(x0 + i, j, sh if i >= w - 2 else top)
            # arms
            swing = 0 if f == 0 else (1 if f == 1 else -1)
            for side, x in ((0, 3), (1, 12)):
                s = swing if side == 0 else -swing
                if d == 1:
                    s = -s
                for j in range(y0 + 1, y1 - 1 + max(0, s)):
                    self.P(x, j, shade(top, 0.85) if side == 0 else sh)
                self.P(x, y1 - 1 + max(0, s), self.skin)
                self.P(x, y1 + max(0, s), shade(self.skin, 0.85))
        else:
            self.R(5, y0, 6, y1 - y0 + 1, top)
            for j in range(y0, y1 + 1):
                self.P(5, j, sh)
            if not self.p.get('dress') and not self.p.get('robe'):
                self.R(5, y1, 6, 1, BELT)
            if self.p.get('robe'):
                for j in range(y1, 27 - self.dy):
                    w = 6 + (j - y1) // 2
                    for i in range(w):
                        self.P(5 + i - (j - y1) // 4, j, sh if i < 2 else top)
            swing = 0 if f == 0 else (2 if f == 1 else -2)
            # front arm (sleeve) swings
            for j in range(y0 + 1, y1):
                t = (j - y0) / (y1 - y0)
                self.P(7 + round(swing * t), j, shade(top, 0.82))
                self.P(8 + round(swing * t), j, shade(top, 0.82))
            self.P(7 + swing, y1, self.skin); self.P(8 + swing, y1, self.skin)

    def head(self):
        d = self.d
        sk = self.skin
        ss = shade(sk, 0.86)
        y = 4 if not self.kid else 4
        rows = [(4, 11), (3, 12), (3, 12), (3, 12), (3, 12), (3, 12), (3, 12), (3, 12), (4, 11), (5, 10)]
        if d == 2:
            rows = [(4, 11), (3, 12), (3, 12), (3, 12), (3, 12), (3, 13), (3, 12), (3, 12), (4, 11), (5, 10)]
        for j, (a, b) in enumerate(rows):
            for i in range(a, b + 1):
                c = sk
                if d != 2 and (i == b or j >= 8):
                    c = ss
                if d == 2 and (i == a or j >= 8):
                    c = ss
                self.P(i, y + j, c)
        # neck
        nx = 7 if d != 2 else 7
        self.P(nx, y + 10, ss); self.P(nx + 1, y + 10, ss)
        if d == 0:
            ey = y + 5
            if self.p.get('closedeyes'):
                self.P(5, ey + 1, EYE); self.P(10, ey + 1, EYE)
            else:
                self.P(5, ey, EYE); self.P(5, ey + 1, EYE)
                self.P(10, ey, EYE); self.P(10, ey + 1, EYE)
            if self.p.get('blush', self.kid):
                self.P(4, ey + 2, mix(sk, BLUSH, .55)); self.P(11, ey + 2, mix(sk, BLUSH, .55))
            if self.p.get('glasses'):
                g = hexc('#3b3030')
                for x in (4, 5, 6, 9, 10, 11):
                    self.P(x, ey - 1, g)
                self.P(7, ey, g); self.P(8, ey, g)
                self.P(4, ey, g); self.P(6, ey, g); self.P(9, ey, g); self.P(11, ey, g)
        elif d == 2:
            ey = y + 5
            if not self.p.get('closedeyes'):
                self.P(10, ey, EYE); self.P(10, ey + 1, EYE)
            else:
                self.P(10, ey + 1, EYE)
            if self.p.get('glasses'):
                g = hexc('#3b3030')
                for x in (9, 10, 11, 12):
                    self.P(x, ey - 1, g)
                self.P(9, ey, g); self.P(11, ey, g)
            if self.p.get('blush', self.kid):
                self.P(11, ey + 2, mix(sk, BLUSH, .55))

    # ---------------- hair & hats
    def hairdraw(self):
        st = self.p.get('hairstyle', 'short')
        h = self.hair
        hl = shade(h, 1.25)
        hs = shade(h, 0.78)
        d = self.d
        y = 4
        P = self.P

        def cap(rows):
            for (yy, a, b) in rows:
                for i in range(a, b + 1):
                    P(i, yy, h)

        if st == 'bald':
            if d == 0:
                for j in range(6, 9):
                    P(3, y + j - 2, h); P(12, y + j - 2, h)
                P(6, y, shade(self.skin, 1.15)); P(7, y, shade(self.skin, 1.15))
            elif d == 1:
                for i in range(3, 13):
                    P(i, y + 5, h); P(i, y + 6, hs)
            else:
                for j in range(4, 8):
                    P(4, y + j, h); P(5, y + j, h)
            return
        if st == 'wild':
            for j in range(-3, 9):
                for i in range(0, 16):
                    dx, dy = (i + .5 - 8) / 7.6, (j + .5 - 3) / 5.6
                    if dx * dx + dy * dy <= 1 and ((i + j * 3) % 7 != 0 or j < 0):
                        if d == 0 and 3 <= i <= 12 and j >= 2:
                            continue
                        if d == 2 and i >= 6 and j >= 2:
                            continue
                        P(i, y + j, hl if j < 0 and i % 3 == 0 else (hs if i > 12 or j > 6 else h))
            return
        # base cap of hair
        if d == 0:
            cap([(y - 1, 4, 11), (y, 3, 12), (y + 1, 2, 13), (y + 2, 2, 13)])
            fringe = {'short': [4, 5, 6, 9, 10, 11], 'spiky': [4, 6, 7, 9, 11], 'long': [4, 5, 10, 11], 'bob': [3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
                      'bun': [4, 11], 'ponytail': [4, 5, 6, 7, 11], 'curly': [4, 5, 7, 8, 10, 11], 'braids': [4, 5, 10, 11], 'swept': [4, 5, 6, 7, 8, 9]}
            for i in fringe.get(st, [4, 5, 10, 11]):
                P(i, y + 3, h)
            for j in range(3, 7):
                P(2, y + j, h); P(13, y + j, hs)
            P(5, y - 1, hl); P(6, y - 1, hl); P(4, y, hl)
        elif d == 1:
            for j in range(-1, 9):
                for i in range(2, 14):
                    if j == -1 and (i < 4 or i > 11):
                        continue
                    if j == 8 and (i < 4 or i > 11):
                        continue
                    P(i, y + j, hs if j >= 6 else h)
            P(6, y - 1, hl); P(7, y - 1, hl)
        else:
            cap([(y - 1, 4, 11), (y, 3, 12), (y + 1, 2, 12), (y + 2, 2, 11)])
            for j in range(3, 8):
                for i in range(2, 7 - (1 if j > 5 else 0)):
                    P(i, y + j, hs if i == 2 else h)
            P(10, y + 3, h); P(11, y + 3, h); P(9, y + 3, h)
            P(7, y - 1, hl); P(8, y - 1, hl)
        if st == 'spiky':
            for i in (3, 5, 7, 9, 11):
                P(i, y - 2, h)
            P(6, y - 3, h); P(10, y - 3, h)
        if st in ('long', 'braids'):
            yl = 18
            if d == 0:
                for j in range(y + 3, yl):
                    P(2, j, hs); P(13, j, hs)
                    if st == 'long':
                        P(1, j, hs) if j > y + 6 else None
            elif d == 1:
                for j in range(y + 8, yl + 1):
                    for i in range(4, 12):
                        P(i, j, h if i < 10 else hs)
            else:
                for j in range(y + 7, yl):
                    P(3, j, hs); P(4, j, h); P(5, j, h)
            if st == 'braids' and d == 0:
                for j in range(y + 8, yl + 2, 2):
                    P(2, j, hl); P(13, j, hl)
        if st == 'bob':
            if d == 0:
                for j in range(y + 3, y + 9):
                    P(2, j, h); P(13, j, hs); P(3, j, h) if j < y + 5 else None
            elif d == 1:
                for i in range(2, 14):
                    P(i, y + 9, hs)
            else:
                for j in range(y + 7, y + 10):
                    for i in range(2, 7):
                        P(i, j, hs)
        if st == 'bun':
            for j in range(-4, -1):
                for i in range(6, 10):
                    P(i, y + j, h if j > -4 or 7 <= i <= 8 else None)
            P(7, y - 4, hl)
        if st == 'ponytail':
            if d == 1:
                for j in range(y + 8, y + 15):
                    P(7, j, h); P(8, j, hs)
            elif d == 2:
                for j in range(y + 2, y + 12):
                    P(1 - (0 if j < y + 6 else 0), j, h); P(2, j, hs)
        if st == 'curly':
            for (i, j) in ((1, 2), (14, 2), (1, 5), (14, 5), (3, -2), (12, -2), (8, -2)):
                if d != 2 or i < 10:
                    P(i, y + j, hs)

    def beard(self):
        b = self.p.get('beard')
        if not b or self.d == 1:
            return
        h = C(self.p.get('beardcol', self.p.get('hair')))
        hs = shade(h, .8)
        y = 4
        d = self.d
        if d == 0:
            if b in ('full', 'long'):
                for j in range(6, 11):
                    for i in range(3, 13):
                        if j == 6 and 5 < i < 10:
                            continue
                        if j < 8 and 4 < i < 11:
                            continue
                        self.P(i, y + j, hs if i == 12 else h)
                for i in range(5, 11):
                    self.P(i, y + 7, h)
                self.P(7, y + 8, shade(self.skin, .7)); self.P(8, y + 8, shade(self.skin, .7))
            if b == 'long':
                for j in range(11, 18):
                    w = max(1, 4 - (j - 11) // 2)
                    for i in range(8 - w, 8 + w):
                        self.P(i, y + j, hs if i >= 8 + w - 1 else h)
            if b == 'mustache':
                for i in (5, 6, 7, 8, 9, 10):
                    self.P(i, y + 7, h)
                self.P(4, y + 8, h); self.P(11, y + 8, h)
        else:
            if b in ('full', 'long'):
                for j in range(7, 11):
                    for i in range(8, 14):
                        if j == 7 and i < 11:
                            continue
                        self.P(i, y + j, h)
                for j in range(4, 8):
                    self.P(6, y + j, h); self.P(7, y + j, h) if j > 5 else None
            if b == 'long':
                for j in range(11, 18):
                    for i in range(9, 12):
                        self.P(i, y + j, h if i < 11 else hs)
            if b == 'mustache':
                for i in (10, 11, 12, 13):
                    self.P(i, y + 7, h)

    def hat(self):
        t = self.p.get('hat')
        if not t:
            return
        hc = C(self.p.get('hatcol', '#6a4a9a'))
        hl, hs = shade(hc, 1.2), shade(hc, .75)
        y = 4
        d = self.d
        P = self.P
        if t == 'wizard':
            for j in range(0, 8):
                w = max(1, j // 2 + (1 if j > 3 else 0))
                cx = 8 + (2 if j < 2 else (1 if j < 4 else 0)) * (1 if d != 2 else -1)
                for i in range(cx - w, cx + w):
                    P(i, y - 7 + j, hs if i >= cx + w - 1 else hc)
            for i in range(0, 16):
                P(i, y + 1, hc if 0 < i < 15 else hs)
            for i in range(3, 13):
                P(i, y, hs)
            star = hexc('#ffe27a')
            P(7, y - 3, star)
        elif t == 'straw':
            for j in range(-3, 1):
                for i in range(4, 12):
                    P(i, y + j, hl if j == -3 else hc)
            for i in range(4, 12):
                P(i, y, C(self.p.get('bandcol', '#c0463a')))
            for i in range(0, 16):
                P(i, y + 1, hc);
            for i in range(1, 15):
                P(i, y + 2, hs) if d != 1 else None
        elif t == 'cap':
            for j in range(-2, 2):
                for i in range(3, 13):
                    P(i, y + j, hc if j > -2 or 4 < i < 11 else None)
            if d == 0:
                for i in range(3, 13):
                    P(i, y + 2, hs)
            elif d == 2:
                for i in range(9, 15):
                    P(i, y + 2, hs)
        elif t == 'hood':
            for j in range(-2, 12):
                for i in range(1, 15):
                    dx, dy = (i + .5 - 8) / 7, (j + .5 - 4.5) / 7.2
                    if dx * dx + dy * dy > 1:
                        continue
                    if d == 0 and 4 <= i <= 11 and 2 <= j <= 10:
                        continue
                    if d == 2 and 8 <= i <= 13 and 2 <= j <= 10:
                        continue
                    P(i, y + j, hs if (i > 11 or j > 8) else hc)
        elif t == 'kerchief':
            for j in range(-2, 4):
                for i in range(2, 14):
                    if j == -2 and not (5 <= i <= 10):
                        continue
                    P(i, y + j, hs if j == 3 else hc)
            if d == 0:
                for j in range(4, 9):
                    P(2, y + j, hc); P(13, y + j, hs)
                P(7, y + 11, hc); P(8, y + 11, hs)
            for (i, j) in ((4, -1), (8, 0), (11, 1), (6, 2)):
                P(i, y + j, hl)
        elif t == 'helmet':
            for j in range(-2, 5):
                for i in range(2, 14):
                    if j == -2 and not (5 <= i <= 10):
                        continue
                    if j == -1 and not (3 <= i <= 12):
                        continue
                    P(i, y + j, METAL if i < 10 else shade(METAL, .8))
            P(5, y - 1, hexc('#ffffff'));
            if d == 0:
                P(7, y + 5, METAL); P(8, y + 5, shade(METAL, .8)); P(7, y + 6, METAL)
        elif t == 'flowers':
            cols = [hexc('#ff6b8b'), hexc('#ffd84a'), hexc('#ffffff'), hexc('#9b7bff'), hexc('#ff9a3c')]
            pts = [(3, 0), (5, -1), (7, -1), (9, -1), (11, 0), (13, 2), (2, 2)]
            for k, (i, j) in enumerate(pts):
                if d == 2 and i > 11:
                    continue
                P(i, y + j, cols[k % len(cols)])
            for (i, j) in ((4, 0), (8, -1), (10, 0)):
                P(i, y + j, hexc('#4f9a3c'))
        elif t == 'bandana':
            for i in range(2, 14):
                P(i, y + 1, hc); P(i, y + 2, hs if i % 2 else hc)
            if d in (1, 2):
                P(2 if d == 2 else 7, y + 3, hc); P(1 if d == 2 else 8, y + 4, hs)
        elif t == 'chef':
            for j in range(-5, 2):
                for i in range(4, 12):
                    if j < -3 and (i in (4, 11)):
                        continue
                    P(i, y + j, hexc('#fbf7ee') if i < 10 else hexc('#ded6c8'))
        elif t == 'crown':
            g = hexc('#f2c440')
            for i in range(4, 12):
                P(i, y, g); P(i, y - 1, g)
            for i in (4, 7, 8, 11):
                P(i, y - 2, g)
            P(6, y - 1, hexc('#d6344a')); P(9, y - 1, hexc('#3a7bd5'))
        elif t == 'beret':
            for j in range(-2, 1):
                for i in range(2, 13):
                    P(i, y + j, hc if j < 0 else hs)
            P(9, y - 3, hc)

    def extras(self):
        acc = self.p.get('acc', [])
        d = self.d
        y = 4
        if 'apron' in acc and d != 1:
            ac = C(self.p.get('aproncol', '#efe6d2'))
            if d == 0:
                for j in range(17, 25):
                    for i in range(5, 11):
                        self.P(i, j - (2 if self.kid else 0), shade(ac, .85) if i == 10 else ac)
            else:
                for j in range(17, 25):
                    self.P(10, j, ac); self.P(11, j, shade(ac, .85))
        if 'scarf' in acc and d != 1:
            sc = C(self.p.get('scarfcol', '#c0463a'))
            for i in range(4, 12):
                self.P(i, y + 11, sc)
            if d == 0:
                self.P(9, y + 12, sc); self.P(9, y + 13, shade(sc, .8))
        if 'cape' in acc:
            cc = C(self.p.get('capecol', '#3a5a9a'))
            if d == 1:
                for j in range(15, 26):
                    w = 5 + (j - 15) // 3
                    for i in range(8 - w, 8 + w):
                        self.P(i, j, shade(cc, .8) if i >= 8 + w - 2 else cc)
            elif d == 0:
                for j in range(16, 25):
                    self.P(2, j, shade(cc, .7)); self.P(13, j, shade(cc, .6))
            else:
                for j in range(15, 25):
                    for i in range(2, 5 + (j - 15) // 4):
                        self.P(i, j, shade(cc, .8) if i == 2 else cc)
        if 'sword' in acc:
            if d == 1:
                for k in range(0, 13):
                    self.P(4 + k * 7 // 12, 13 + k, METAL if k > 3 else hexc('#8a5a34'))
                self.P(4, 13, hexc('#e0b54a'))
            elif d == 0:
                self.P(12, 13, hexc('#8a5a34')); self.P(13, 12, hexc('#8a5a34')); self.P(13, 13, hexc('#e0b54a'))
            else:
                for k in range(0, 5):
                    self.P(3 - k // 2, 13 + k, hexc('#8a5a34') if k < 2 else METAL)
        if 'cane' in acc:
            x = 14 if d == 0 else (2 if d == 1 else 13)
            for j in range(18, 28 - self.dy):
                self.P(x, j, WOOD)
            self.P(x - 1, 18, WOOD)
        if 'bag' in acc and d != 1:
            bc = hexc('#9a6a3a')
            if d == 0:
                for j in range(19, 23):
                    self.P(12, j, bc); self.P(13, j, shade(bc, .8))
                for k in range(5):
                    self.P(4 + k, 15 + k, shade(bc, .8))
        if 'book' in acc and d == 0:
            bc = C(self.p.get('bookcol', '#7a2a3a'))
            for j in range(18, 22):
                for i in range(6, 10):
                    self.P(i, j, bc if i < 9 else hexc('#f3ead0'))

    def render(self):
        if 'cape' in self.p.get('acc', []) and self.d != 1:
            self.extras_cape_back = True
        # back cape / long hair behind body first
        if self.d == 0 and self.p.get('hairstyle') in ('long', 'braids'):
            pass
        self.legs()
        self.torso()
        self.head()
        self.hairdraw()
        self.beard()
        self.extras()
        self.hat()
        self.c.outline(0.38)
        return self.c


def sheet(p):
    """3 frames x 4 rows (down, left, right, up)."""
    from PIL import Image
    im = Image.new('RGBA', (FW * 3, FH * 4), (0, 0, 0, 0))
    for row, d in enumerate([0, 'L', 2, 1]):
        for f in range(3):
            if d == 'L':
                fr = Fig(p, 2, f).render().flipped()
            else:
                fr = Fig(p, d, f).render()
            im.paste(fr.image(), (f * FW, row * FH))
    return im


# ---------------------------------------------------------------- portraits
PW, PH = 48, 48


def portrait(p, mood='calm'):
    c = Canvas(PW, PH)
    kid = p.get('kind') == 'kid'
    old = p.get('kind') == 'old'
    sk = C(SKINS.get(p.get('skin', 'fair'), p.get('skin', 'fair')))
    ss, sl = shade(sk, .84), shade(sk, 1.08)
    hc = C(p.get('hair', '#5b3a29'))
    hs, hl = shade(hc, .76), shade(hc, 1.25)
    top = C(p.get('top', '#4f7fbf'))
    st = p.get('hairstyle', 'short')
    cx = 24
    hy = 22 if not kid else 24   # head centre y
    rx, ry = (11, 12) if not kid else (11.5, 11.5)

    # long hair behind
    if st in ('long', 'braids', 'bob', 'wild', 'ponytail', 'curly') and not p.get('hat') in ('hood', 'kerchief'):
        drop = {'long': 20, 'braids': 22, 'bob': 6, 'wild': 10, 'ponytail': 2, 'curly': 8}[st]
        for j in range(int(hy - ry - 2), int(hy + drop + 2)):
            for i in range(cx - 15, cx + 16):
                dx = (i + .5 - cx) / (rx + 3.5 + (3 if st == 'wild' else 0))
                yy = (j + .5 - hy) / (ry + 2 + drop * .5)
                if dx * dx + max(0, yy) ** 2 * .3 + min(0, yy) ** 2 <= 1 and j < hy + drop:
                    c.put(i, j, hs if i > cx + 6 else hc)
    # shoulders / clothes
    for j in range(36, PH):
        w = 14 + (j - 36) * 1.1
        for i in range(int(cx - w), int(cx + w)):
            col = top
            if i > cx + w * 0.55:
                col = shade(top, .8)
            c.put(i, j, col)
    # collar / neck
    for j in range(31, 38):
        for i in range(cx - 4, cx + 4):
            c.put(i, j, ss)
    for i in range(cx - 5, cx + 5):
        c.put(i, 37, shade(top, 1.15))
    if p.get('robe') or p.get('hat') == 'hood':
        for j in range(36, PH):
            c.put(cx, j, shade(top, .65))
    if 'apron' in p.get('acc', []):
        ac = C(p.get('aproncol', '#efe6d2'))
        for j in range(40, PH):
            for i in range(cx - 8, cx + 8):
                c.put(i, j, ac if i < cx + 6 else shade(ac, .85))
        c.line(cx - 8, 40, cx - 4, 36, ac); c.line(cx + 7, 40, cx + 3, 36, ac)
    if 'scarf' in p.get('acc', []):
        sc = C(p.get('scarfcol', '#c0463a'))
        for j in range(34, 39):
            for i in range(cx - 8, cx + 8):
                c.put(i, j, sc if (i + j) % 5 else shade(sc, .8))
    if 'cape' in p.get('acc', []):
        cc = C(p.get('capecol', '#3a5a9a'))
        for j in range(37, PH):
            c.put(cx - 15 - (j - 37) // 2, j, cc); c.put(cx - 14 - (j - 37) // 2, j, cc)
            c.put(cx + 14 + (j - 37) // 2, j, shade(cc, .8)); c.put(cx + 13 + (j - 37) // 2, j, shade(cc, .8))
    if 'sword' in p.get('acc', []):
        c.line(cx + 12, 30, cx + 16, 38, hexc('#8a5a34')); c.put(cx + 11, 31, hexc('#e0b54a')); c.put(cx + 13, 29, hexc('#e0b54a'))
    # head
    def hshade(dx, dy, col):
        if dx > .55 or dy > .7:
            return ss
        if dx < -.35 and dy < -.1:
            return sl
        return col
    c.ellipse(cx, hy, rx, ry, sk, hshade)
    # ears
    for e in (-1, 1):
        c.put(cx + e * (rx + 0.5) - (1 if e < 0 else 0), hy + 1, ss); c.put(cx + e * (rx + 0.5) - (1 if e < 0 else 0), hy + 2, ss)
    # eyes
    ey = hy + 1
    closed = p.get('closedeyes') or mood == 'closed'
    eyec = C(p.get('eyecol', '#2a1b2d'))
    for ex in (cx - 6, cx + 3):
        if closed:
            c.hline(ex, ex + 2, ey + 1, EYE)
        else:
            c.rect(ex, ey - 1, 3, 3, eyec)
            c.put(ex, ey - 1, hexc('#ffffff'))
            if old:
                c.hline(ex - 1, ex + 3, ey + 3, shade(sk, .8))
    # brows
    bc = shade(C(p.get('beardcol', p.get('hair', '#5b3a29'))), .9) if st != 'bald' else shade(sk, .6)
    bmood = p.get('brows', 'calm')
    for k, ex in enumerate((cx - 6, cx + 3)):
        if bmood == 'angry':
            c.line(ex, ey - 4 + (0 if k == 0 else 1), ex + 2, ey - 3 - (0 if k == 0 else 1) + (1 if k == 0 else 0), bc)
            c.put(ex + (2 if k == 0 else 0), ey - 3, bc)
        elif bmood == 'worried':
            c.line(ex, ey - 3 - (0 if k == 0 else 1) + (1 if k == 1 else 0), ex + 2, ey - 4 + (1 if k == 1 else 0) - (0 if k == 0 else 0), bc)
        elif bmood == 'raised':
            c.hline(ex, ex + 2, ey - 5 + (k == 1), bc)
        else:
            c.hline(ex, ex + 2, ey - 4, bc)
    # nose & mouth
    c.put(cx, hy + 4, ss); c.put(cx - 1, hy + 5, ss)
    mouth = p.get('mouth', 'smile')
    mc = shade(sk, .55)
    my = hy + 8
    if mouth == 'smile':
        c.hline(cx - 2, cx + 1, my, mc); c.put(cx - 3, my - 1, mc); c.put(cx + 2, my - 1, mc)
    elif mouth == 'grin':
        c.rect(cx - 3, my - 1, 6, 2, hexc('#ffffff')); c.hline(cx - 3, cx + 2, my + 1, mc); c.put(cx - 4, my - 1, mc); c.put(cx + 3, my - 1, mc)
    elif mouth == 'flat':
        c.hline(cx - 2, cx + 1, my, mc)
    elif mouth == 'frown':
        c.hline(cx - 1, cx, my - 1, mc); c.put(cx - 2, my, mc); c.put(cx + 1, my, mc)
    elif mouth == 'open':
        c.rect(cx - 1, my - 1, 3, 3, hexc('#7a2a3a'))
    elif mouth == 'smirk':
        c.hline(cx - 1, cx + 2, my, mc); c.put(cx + 3, my - 1, mc)
    if p.get('blush', kid):
        for bx in (cx - 8, cx + 5):
            c.hline(bx, bx + 2, hy + 5, mix(sk, BLUSH, .5))
    if old:
        c.put(cx - 9, hy + 6, shade(sk, .82)); c.put(cx + 8, hy + 6, shade(sk, .82))
        c.line(cx - 4, hy + 7, cx - 5, hy + 9, shade(sk, .85)); c.line(cx + 3, hy + 7, cx + 4, hy + 9, shade(sk, .85))
    if p.get('freckles'):
        for (i, j) in ((-7, 4), (-5, 5), (-8, 6), (5, 4), (7, 5), (6, 6)):
            c.put(cx + i, hy + j, shade(sk, .78))
    if p.get('scar'):
        c.line(cx + 4, hy - 4, cx + 7, hy + 3, shade(sk, .7))
    if p.get('glasses'):
        g = hexc('#3b3030')
        for ex in (cx - 7, cx + 2):
            c.hline(ex, ex + 4, ey - 2, g); c.hline(ex, ex + 4, ey + 2, g); c.vline(ex, ey - 2, ey + 2, g); c.vline(ex + 4, ey - 2, ey + 2, g)
        c.hline(cx - 3, cx + 1, ey - 1, g)
    # beard
    b = p.get('beard')
    bcol = C(p.get('beardcol', p.get('hair', '#5b3a29')))
    if b in ('full', 'long'):
        for j in range(hy + 2, hy + (25 if b == 'long' else 14)):
            for i in range(cx - 11, cx + 11):
                dx = (i + .5 - cx) / 10.5
                top_ok = j > hy + 5 or abs(dx) > .75
                lim = 1 - ((j - hy - 2) / (23 if b == 'long' else 12)) ** 2 * (0.9 if b == 'long' else .6)
                if abs(dx) <= lim and top_ok:
                    if hy + 6 <= j <= hy + 9 and abs(i + .5 - cx) < 4:
                        continue
                    c.put(i, j, shade(bcol, .8) if (i > cx + 5 or (i + j) % 6 == 0) else bcol)
        c.hline(cx - 3, cx + 2, hy + 7, bcol)
    if b == 'mustache':
        for i in range(cx - 5, cx + 5):
            c.put(i, hy + 6, bcol); c.put(i, hy + 7, bcol if abs(i + .5 - cx) > 1.5 else None)
    # hair top
    if st == 'wild':
        import random
        rnd = random.Random(7)
        for j in range(int(hy - ry - 9), int(hy + 4)):
            for i in range(cx - 20, cx + 20):
                dx, dy = (i + .5 - cx) / 18, (j + .5 - (hy - 5)) / 11
                if dx * dx + dy * dy <= 1 and not (abs(i + .5 - cx) < 9 and j > hy - 6):
                    if rnd.random() < .93:
                        c.put(i, j, hl if rnd.random() < .18 else (hs if i > cx + 8 else hc))
    elif st != 'bald':
        for j in range(int(hy - ry - 2), int(hy - 2)):
            for i in range(cx - 13, cx + 13):
                dx, dy = (i + .5 - cx) / (rx + 1.6), (j + .5 - hy) / (ry + 1.8)
                if dx * dx + dy * dy <= 1:
                    fr = j > hy - 6
                    if fr:
                        # fringe shapes
                        pattern = {'short': (i // 3) % 2 == 0, 'spiky': (i // 2) % 3 != 0, 'swept': i < cx + 4 - (j - (hy - 6)) * 2,
                                   'bob': True, 'long': abs(i + .5 - cx) > 4, 'braids': abs(i + .5 - cx) > 3, 'bun': abs(i + .5 - cx) > 6,
                                   'ponytail': i < cx, 'curly': (i + j) % 3 != 0}.get(st, True)
                        if not pattern and abs(dx) < .8:
                            continue
                    c.put(i, j, hl if (j < hy - ry + 1 and i < cx) else (hs if i > cx + 7 else hc))
        # sideburns
        for j in range(int(hy - 3), int(hy + 3)):
            c.put(cx - 12, j, hc); c.put(cx - 11, j, hc); c.put(cx + 11, j, hs); c.put(cx + 10, j, hs)
        if st == 'spiky':
            for k in range(-10, 11, 4):
                c.poly([(cx + k - 2, hy - ry), (cx + k + 2, hy - ry), (cx + k + 1, hy - ry - 5)], hc)
        if st == 'bun':
            c.ellipse(cx, hy - ry - 3, 5, 4, hc)
            c.put(cx - 2, hy - ry - 5, hl)
        if st == 'curly':
            for k in range(-12, 13, 4):
                c.ellipse(cx + k, hy - ry + 1 + abs(k) / 3, 2.5, 2.5, hc if k < 6 else hs)
        if st == 'braids':
            for side in (-1, 1):
                for j in range(int(hy), int(hy + 22), 3):
                    c.ellipse(cx + side * 12.5, j, 2, 1.8, hc if side < 0 else hs)
    else:
        for j in range(int(hy - 4), int(hy + 3)):
            c.put(cx - 11, j, hc); c.put(cx - 12, j, hc); c.put(cx + 10, j, hs); c.put(cx + 11, j, hs)
        c.put(cx - 5, hy - 9, shade(sk, 1.2)); c.put(cx - 4, hy - 9, shade(sk, 1.2)); c.put(cx - 5, hy - 8, shade(sk, 1.2))
    # hats
    t = p.get('hat')
    tc = C(p.get('hatcol', '#6a4a9a'))
    ts, tl = shade(tc, .75), shade(tc, 1.2)
    if t == 'wizard':
        c.poly([(cx - 11, hy - 8), (cx + 12, hy - 8), (cx + 6, hy - 20), (cx + 12, hy - 30), (cx - 2, hy - 22)], tc)
        c.poly([(cx + 2, hy - 8), (cx + 12, hy - 8), (cx + 7, hy - 19)], ts)
        c.rect(cx - 16, hy - 9, 33, 3, tc); c.hline(cx - 16, cx + 16, hy - 6, ts)
        c.put(cx + 1, hy - 16, hexc('#ffe27a')); c.put(cx + 3, hy - 13, hexc('#ffe27a')); c.put(cx - 2, hy - 12, hexc('#ffe27a'))
    elif t == 'straw':
        c.ellipse(cx, hy - 9, 20, 3.5, tc)
        c.rect(cx - 9, hy - 17, 19, 8, tc); c.rect(cx - 9, hy - 11, 19, 2, C(p.get('bandcol', '#c0463a')))
        for i in range(cx - 9, cx + 10, 3):
            c.vline(i, hy - 17, hy - 12, tl)
    elif t == 'cap':
        c.ellipse(cx, hy - 9, 12.5, 6, tc); c.rect(cx - 13, hy - 8, 26, 2, ts); c.rect(cx - 15, hy - 6, 14, 2, ts)
    elif t in ('hood', 'kerchief'):
        for j in range(int(hy - ry - 4), int(hy + ry + 4)):
            for i in range(cx - 18, cx + 18):
                dx, dy = (i + .5 - cx) / 15.5, (j + .5 - hy + 1) / 16
                if dx * dx + dy * dy <= 1:
                    inner = ((i + .5 - cx) / 10.5) ** 2 + ((j + .5 - hy - 1) / 12.5) ** 2 <= 1 and j > hy - 9
                    if not inner:
                        c.put(i, j, ts if i > cx + 8 else tc)
        if t == 'kerchief':
            for (i, j) in ((-8, -12), (0, -14), (6, -10), (-12, -4), (10, -2)):
                c.ellipse(cx + i, hy + j, 1.5, 1.5, tl)
            c.poly([(cx - 3, hy + 12), (cx + 3, hy + 12), (cx, hy + 17)], tc)
    elif t == 'helmet':
        c.ellipse(cx, hy - 5, 13, 10, METAL, lambda dx, dy, col: shade(col, .8) if dx > .4 else (hexc('#e8eef5') if dx < -.4 and dy < -.3 else col))
        c.rect(cx - 13, hy - 3, 27, 3, shade(METAL, .9))
        c.rect(cx - 1, hy - 3, 2, 8, shade(METAL, .85))
    elif t == 'flowers':
        cols = ['#ff6b8b', '#ffd84a', '#ffffff', '#9b7bff', '#ff9a3c']
        for k, ang in enumerate(range(200, 345, 18)):
            a = math.radians(ang)
            x = cx + math.cos(a) * 12.5; y = hy - 2 + math.sin(a) * 12.5
            c.ellipse(x, y, 1.8, 1.8, hexc(cols[k % 5]))
            c.put(x - 2, y + 1, hexc('#4f9a3c'))
    elif t == 'bandana':
        c.rect(cx - 12, hy - 9, 24, 4, tc); c.hline(cx - 12, cx + 11, hy - 6, ts)
        c.poly([(cx + 11, hy - 8), (cx + 17, hy - 4), (cx + 15, hy - 1)], tc)
    elif t == 'chef':
        c.ellipse(cx, hy - 18, 11, 7, hexc('#fbf7ee')); c.rect(cx - 10, hy - 14, 21, 6, hexc('#f1ebdf'))
    elif t == 'crown':
        g = hexc('#f2c440')
        c.rect(cx - 9, hy - 13, 19, 3, g)
        for k in (-9, -3, 3, 9):
            c.poly([(cx + k - 2, hy - 12), (cx + k + 2, hy - 12), (cx + k, hy - 17)], g)
    elif t == 'beret':
        c.ellipse(cx - 2, hy - 11, 14, 5, tc); c.put(cx - 2, hy - 17, tc)
    c.outline(.38)
    return c


if __name__ == '__main__':
    import sys
    from PIL import Image
    tests = [
        dict(hair='#6b3b23', hairstyle='short', top='#2f5fa8', bottom='#4a3c34', acc=['cape', 'sword'], capecol='#2a4a8a'),
        dict(kind='old', hair='#e8e8e8', hairstyle='wild', top='#6a3a8a', robe=True, glasses=True, beard='long', beardcol='#eeeeee', skin='light'),
        dict(kind='kid', hair='#f0c050', hairstyle='ponytail', top='#e05a6a', dress=True, dresscol='#e05a6a', freckles=True, hat='flowers'),
        dict(hair='#2a2a2a', hairstyle='bald', top='#7a5a3a', acc=['apron'], aproncol='#5a4a42', beard='full', skin='tan', kind='big'),
        dict(kind='old', hair='#cfcfcf', top='#5a7a4a', hat='kerchief', hatcol='#b84a5a', acc=['cane']),
        dict(hair='#2b1d1a', hairstyle='long', top='#3a8a7a', hat='wizard', hatcol='#3a2a6a', skin='brown'),
        dict(hair='#a04020', hairstyle='curly', top='#d89a3a', hat='straw', hatcol='#e6c46a', freckles=True),
        dict(kind='kid', hair='#3a2a20', hairstyle='spiky', top='#5a9a4a', hat='bandana', hatcol='#c03a3a'),
    ]
    sc = 4
    out = Image.new('RGBA', (len(tests) * (FW * 3 + 4) * sc, (FH * 4 + PH + 8) * sc), (120, 160, 90, 255))
    for k, t in enumerate(tests):
        s = sheet(t).resize((FW * 3 * sc, FH * 4 * sc), Image.NEAREST)
        out.alpha_composite(s, (k * (FW * 3 + 4) * sc, 0))
        pimg = portrait(t).image().resize((PW * sc, PH * sc), Image.NEAREST)
        out.alpha_composite(pimg, (k * (FW * 3 + 4) * sc, (FH * 4 + 4) * sc))
    out.save(sys.argv[1] if len(sys.argv) > 1 else '/tmp/chars.png')
