"""8 倍の大きさで描いた図形を、点の絵に落とす道具。P は使ってよい色の全部"""

from collections import Counter
from PIL import Image, ImageDraw

SS = 8
P = {
    "o": "#1a1228",
    "r": "#e2453c",
    "R": "#ff7a5c",
    "d": "#a92a3c",
    "b": "#ffe3a8",
    "B": "#f2bd6e",
    "m": "#ffb03a",
    "M": "#f08327",
    "h": "#fff3d0",
    "H": "#d9b36a",
    "w": "#ffffff",
    "k": "#1a1228",
    "n": "#7d1c34",
    "g": "#ffd84a",
    "p": "#ff9d9d",
    "v": "#7a4fc4",
    "V": "#a986ec",
    "u": "#46297c",
    "U": "#2c1a52",
    "y": "#ffd23e",
    "Y": "#d99a1e",
    "c": "#e4f3fb",
    "C": "#a9cbe0",
    "s": "#59b8ee",
    "S": "#a5e0ff",
    "t": "#2f7fc0",
    "l": "#57b04a",
    "D": "#2f7a3a",
    "e": "#fff6e0",
    "E": "#e0cda8",
    "x": "#6b6478",
    "X": "#433c54",
    "q": "#b0713f",
    "Q": "#7e4a2c",
    "j": "#ecca9a",
    "f": "#f7c6e0",
    "F": "#d891bd",
    "z": "#b7b2cf",
    "Z": "#8782a8",
    "a": "#e86a92",
    "A": "#a83c6c",
    "i": "#d9f551",
    "I": "#94c22c",
    "1": "#3d4db4",
    "2": "#6b84e6",
    "3": "#27317c",
    "4": "#2fb5a8",
    "5": "#1c7c86",
    "6": "#9df0dc",
}
K = list(P)
IDX = {c: i + 1 for i, c in enumerate(K)}


class L:
    def __init__(s, W, H):
        s.W, s.H = W, H
        s.im = Image.new("L", (W * SS, H * SS), 0)
        s.d = ImageDraw.Draw(s.im)

    def poly(s, pts, c, mir=False):
        s.d.polygon([(x * SS, y * SS) for x, y in pts], fill=IDX[c])
        if mir:
            s.d.polygon([((s.W - x) * SS, y * SS) for x, y in pts], fill=IDX[c])

    def ell(s, x, y, rx, ry, c, mir=False):
        for X in [x, s.W - x] if mir else [x]:
            s.d.ellipse([(X - rx) * SS, (y - ry) * SS, (X + rx) * SS, (y + ry) * SS], fill=IDX[c])

    def line(s, a, b, w, c, mir=False):
        for m in [0, 1] if mir else [0]:
            f = (
                (lambda p: ((s.W - p[0]) * SS, p[1] * SS))
                if m
                else (lambda p: (p[0] * SS, p[1] * SS))
            )
            A, B = f(a), f(b)
            s.d.line([A, B], fill=IDX[c], width=max(1, int(w * SS)))
            for q in (A, B):
                r = w * SS / 2
                s.d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=IDX[c])

    def low(s, outline=True):
        g = [[None] * s.W for _ in range(s.H)]
        px = s.im.load()
        for y in range(s.H):
            for x in range(s.W):
                # 1 色だけのマスは、数えずに決める
                left, top = x * SS, y * SS
                tile = s.im.crop((left, top, left + SS, top + SS)).tobytes()
                if tile.count(tile[0]) == len(tile):
                    if tile[0]:
                        g[y][x] = K[tile[0] - 1]
                    continue
                c = Counter(px[left + i, top + j] for i in range(0, SS) for j in range(0, SS))
                if c[0] <= SS * SS * 0.5:
                    c.pop(0, None)
                    g[y][x] = K[c.most_common(1)[0][0] - 1]
        if outline:
            q = [r[:] for r in g]
            for y in range(s.H):
                for x in range(s.W):
                    if g[y][x] is None and any(
                        0 <= x + a < s.W and 0 <= y + b < s.H and g[y + b][x + a]
                        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))
                    ):
                        q[y][x] = "o"
            g = q
        return g


def over(a, b):
    for y, r in enumerate(b):
        for x, c in enumerate(r):
            if c:
                a[y][x] = c
    return a


def img(g):
    im = Image.new("RGBA", (len(g[0]), len(g)))
    for y, r in enumerate(g):
        for x, c in enumerate(r):
            if c:
                im.putpixel((x, y), tuple(int(P[c][i : i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im
