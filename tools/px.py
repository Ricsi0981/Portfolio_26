"""Tiny pixel-art helpers used by every generator script.
Everything in this portfolio is drawn by code: shapes are filled first,
then outlined automatically with a darker shade of the neighbouring colour."""
from PIL import Image
import random, math

def hexc(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)

def shade(c, f):
    """f<1 darker, f>1 lighter; hue-shifts shadows slightly toward purple and lights toward yellow."""
    r, g, b, a = c
    if f < 1:
        r, g, b = r * f, g * f, b * (f + (1 - f) * 0.35)
    else:
        k = f - 1
        r, g, b = r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k * 0.6
    return (max(0, min(255, int(r))), max(0, min(255, int(g))), max(0, min(255, int(b))), a)

def mix(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(4))

class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = [[None] * w for _ in range(h)]

    def put(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h and c is not None:
            if len(c) == 4 and c[3] < 255 and self.px[y][x] is not None:
                c = mix(self.px[y][x], (c[0], c[1], c[2], 255), c[3] / 255)
            self.px[y][x] = c

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.px[y][x]
        return None

    def rect(self, x, y, w, h, c):
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)):
                self.put(i, j, c)

    def hline(self, x0, x1, y, c):
        for i in range(int(x0), int(x1) + 1):
            self.put(i, y, c)

    def vline(self, x, y0, y1, c):
        for j in range(int(y0), int(y1) + 1):
            self.put(x, j, c)

    def ellipse(self, cx, cy, rx, ry, c, shade_fn=None):
        for j in range(int(cy - ry - 1), int(cy + ry + 2)):
            for i in range(int(cx - rx - 1), int(cx + rx + 2)):
                dx, dy = (i + 0.5 - cx) / rx, (j + 0.5 - cy) / ry
                d = dx * dx + dy * dy
                if d <= 1:
                    self.put(i, j, shade_fn(dx, dy, c) if shade_fn else c)

    def poly(self, pts, c):
        ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            xs = []
            n = len(pts)
            for k in range(n):
                x1, y1 = pts[k]; x2, y2 = pts[(k + 1) % n]
                if (y1 <= y + 0.5 < y2) or (y2 <= y + 0.5 < y1):
                    xs.append(x1 + (y + 0.5 - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for k in range(0, len(xs) - 1, 2):
                for x in range(int(round(xs[k])), int(round(xs[k + 1]))):
                    self.put(x, y, c)

    def line(self, x0, y0, x1, y1, c):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for k in range(n + 1):
            t = k / max(1, n)
            self.put(round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t), c)

    def outline(self, factor=0.45, diag=False, fixed=None):
        """Selective outline: empty pixels touching filled ones get a dark version of that neighbour."""
        add = []
        nb = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        if diag:
            nb += [(1, 1), (-1, 1), (1, -1), (-1, -1)]
        for y in range(self.h):
            for x in range(self.w):
                if self.px[y][x] is None:
                    for dx, dy in nb:
                        c = self.get(x + dx, y + dy)
                        if c is not None and c[3] > 200:
                            add.append((x, y, fixed if fixed else shade(c, factor)))
                            break
        for x, y, c in add:
            self.px[y][x] = c

    def paste(self, other, ox, oy, flip=False):
        for y in range(other.h):
            for x in range(other.w):
                c = other.px[y][x]
                if c is not None:
                    self.put(ox + (other.w - 1 - x if flip else x), oy + y, c)

    def flipped(self):
        c = Canvas(self.w, self.h)
        c.paste(self, 0, 0, flip=True)
        return c

    def image(self):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        p = im.load()
        for y in range(self.h):
            for x in range(self.w):
                if self.px[y][x] is not None:
                    p[x, y] = self.px[y][x]
        return im

    def bbox(self):
        xs = [x for y in range(self.h) for x in range(self.w) if self.px[y][x] is not None]
        ys = [y for y in range(self.h) for x in range(self.w) if self.px[y][x] is not None]
        return (min(xs), min(ys), max(xs), max(ys)) if xs else (0, 0, 0, 0)


def dither(x, y, t):
    """4x4 Bayer threshold: returns True if pixel (x,y) should take the 2nd colour at mix t (0..1)."""
    m = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
    return (m[y % 4][x % 4] + 0.5) / 16 < t
