"""敵・仲間・背景を描くときの、共通の道具"""

import math

from PIL import Image, ImageDraw


def blank(w, h):
    return [[None] * w for _ in range(h)]


def shift(g, dx, dy):
    """絵を点の単位でずらす。はみ出した分は捨てる"""
    h, w = len(g), len(g[0])
    out = blank(w, h)
    for y in range(h):
        for x in range(w):
            if g[y][x] and 0 <= x + dx < w and 0 <= y + dy < h:
                out[y + dy][x + dx] = g[y][x]
    return out


def dots(out, spots, c, mirror=True):
    """点を直に置く。mirror なら左右に"""
    w = len(out[0])
    for x, y in spots:
        out[y][x] = c
        if mirror:
            out[y][w - 1 - x] = c


# ---- 背景 ----

W, H = 240, 426


class Ground:
    """上と下がつながる絵。y をはみ出した分は、反対側にも描く"""

    def __init__(self, fill):
        self.im = Image.new("RGBA", (W, H), fill)
        self.d = ImageDraw.Draw(self.im)

    def disc(self, x, y, r, c, ry=None):
        ry = ry or r
        for dy in (-H, 0, H):
            if -ry <= y + dy <= H + ry:
                self.d.ellipse([x - r, y + dy - ry, x + r, y + dy + ry], fill=c)

    def dot(self, x, y, c):
        self.im.putpixel((int(x) % W, int(y) % H), c)


def rgb(code):
    return tuple(int(code[i : i + 2], 16) for i in (1, 3, 5)) + (255,)


def bank(g, rnd, x, y, r, tones):
    """もくもくした雲のかたまり。下ほど暗く、左上が明るい"""
    dark, base, light = tones
    lobes = [
        (math.cos(i * math.tau / 7) * r * 1.1, math.sin(i * math.tau / 7) * r * 0.45, rnd.uniform(0.5, 0.75))
        for i in range(7)
    ]
    for tone, dx, dy, k in ((dark, 0.06, 0.2, 1.0), (base, 0, 0, 0.95), (light, -0.12, -0.18, 0.6)):
        g.disc(x + dx * r, y + dy * r, r * k * 1.1, tone, r * k * 0.75)
        for a, b, size in lobes:
            g.disc(x + a + dx * r, y + b + dy * r, r * size * k, tone, r * size * k * 0.85)
