"""ステージ 1（森）の敵・仲間・拾う物・弾・背景。どの関数もコマの一覧を返す"""

import math
import random

from PIL import Image, ImageDraw

from pixel import L, img, over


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


def bee(body, stripe, light, angry):
    """こちらを向いて下りてくる、はち。24×24"""
    frames = []
    for f in range(2):
        W = H = 24
        out = blank(W, H)
        l = L(W, H)
        if f == 0:
            l.poly([(13, 11), (15, 3), (20, 1.5), (22.5, 5), (19, 10)], "c", True)
            l.poly([(14, 10), (17, 5), (20, 4), (18.5, 8.5)], "C", True)
        else:
            l.poly([(13, 10), (19, 7), (23, 9), (22, 13.5), (15, 13.5)], "c", True)
            l.poly([(14, 11), (19, 9.5), (21.5, 11), (18, 12.8)], "C", True)
        over(out, l.low())
        l = L(W, H)
        l.poly([(10.8, 3), (12, 0.8), (13.2, 3)], "k")
        l.ell(12, 7, 5, 5.2, body)
        l.ell(10.6, 5.6, 1.6, 2, light)
        l.line((7, 5.2), (17, 5.2), 1.5, stripe)
        l.line((7, 8.6), (17, 8.6), 1.5, stripe)
        over(out, l.low())
        l = L(W, H)
        l.line((13.5, 18), (16.5, 22), 0.9, "k", True)
        l.ell(16.6, 22, 1, 1, "k", True)
        over(out, l.low(False))
        l = L(W, H)
        l.ell(12, 15, 6.2, 5.2, body)
        l.ell(9.5, 12.6, 2.2, 1.2, light)
        l.ell(14.8, 15.2, 2.1, 2.4, "w", True)
        over(out, l.low())
        for x, y in ((9, 15), (9, 16), (10, 15), (10, 16)):
            out[y][x] = out[y][W - 1 - x] = "k"
        if angry:
            for x, y in ((7, 12), (8, 12), (9, 13), (10, 13)):
                out[y][x] = out[y][W - 1 - x] = "k"
        out[18][11] = out[18][12] = "k"
        frames.append(img(out))
    return frames


def big_bee():
    """中ボス。王冠と、ふかふかの首まわり。56×56"""
    frames = []
    for f in range(2):
        W = H = 56
        out = blank(W, H)
        l = L(W, H)
        lift = 0 if f == 0 else 9
        l.poly(
            [
                (31, 22),
                (36, 5 + lift),
                (47, 2 + lift),
                (54, 9 + lift),
                (50, 20 + lift * 0.6),
                (38, 26),
            ],
            "c",
            True,
        )
        l.poly([(35, 21), (39, 9 + lift), (47, 6 + lift), (48, 16 + lift * 0.6)], "C", True)
        l.line((33, 22), (48, 9 + lift), 0.8, "w", True)
        over(out, l.low())
        l = L(W, H)
        l.line((36, 27), (42, 32), 2, "u", True)
        l.line((37, 32), (43, 38), 2, "u", True)
        over(out, l.low())
        l = L(W, H)
        l.poly([(25, 6), (28, 0.8), (31, 6)], "u")
        l.ell(28, 16, 12, 12.5, "Y")
        l.ell(27, 15, 11, 11.5, "y")
        for y, half in ((9, 9), (15, 11.4), (21, 10.6)):
            l.line((28 - half, y), (28 + half, y), 2.6, "u")
        l.ell(22.5, 12, 1.6, 1.6, "w")
        over(out, l.low())
        l = L(W, H)
        for i in range(9):
            l.ell(14.4 + i * 3.4, 25.5 + 1.6 * math.sin(math.pi * i / 8), 3.4, 3.6, "V")
        over(out, l.low())
        l = L(W, H)
        l.line((33, 46), (38, 52), 1.4, "u", True)
        l.ell(38.5, 52.3, 1.9, 1.9, "v", True)
        over(out, l.low())
        l = L(W, H)
        l.ell(28, 38, 14, 11, "Y")
        l.ell(27.5, 37.2, 13, 10, "y")
        l.ell(21, 31.5, 4, 1.6, "h")
        l.ell(34.8, 38, 4.8, 5.2, "w", True)
        over(out, l.low())
        l = L(W, H)
        l.ell(33.4, 39.3, 2.4, 3, "k", True)
        l.poly([(29.5, 34.6), (38.5, 30.8), (39, 33.2), (30, 37)], "u", True)
        l.line((25.6, 45.2), (28, 46.4), 1.1, "k", True)
        l.ell(37.4, 44.2, 1.8, 0.9, "p", True)
        over(out, l.low(False))
        out[38][21] = out[38][33] = "w"
        l = L(W, H)
        l.poly(
            [(22.4, 31), (21.4, 25), (25, 27.6), (28, 23), (31, 27.6), (34.6, 25), (33.6, 31)],
            "g",
        )
        l.line((23, 30.2), (33, 30.2), 1, "Y")
        l.ell(28, 27.8, 1.1, 1.1, "v")
        over(out, l.low())
        frames.append(img(out))
    return frames


def beetle():
    """ボス。角を下に向けた大きなカブトムシ。0・1 はふつう、2・3 は突進の前に震える。88×80"""
    frames = []
    for f in range(4):
        W, H = 88, 80
        warn = f >= 2
        step = [0, 2, 0, 0][f]
        out = blank(W, H)
        # 足
        l = L(W, H)
        for i, (y, reach) in enumerate(((20, 27), (31, 31), (42, 28))):
            d = step if i % 2 else -step
            knee = (44 + reach, y - 3 + d)
            l.line((60, y), knee, 3, "u", True)
            l.line(knee, (44 + reach + 6, y + 7 + d), 2.2, "u", True)
        over(out, l.low())
        # 震えるときは、羽を開いて中の羽が見える
        if warn:
            l = L(W, H)
            l.poly([(50, 36), (66, 4), (82, 2), (84, 14), (68, 34)], "C", True)
            l.poly([(54, 32), (69, 8), (79, 6), (79, 13), (66, 29)], "c", True)
            over(out, l.low())
        # 背中
        l = L(W, H)
        open_ = 5 if warn else 0
        l.ell(44, 24, 21, 21, "U")
        l.ell(54 + open_, 23, 13, 19.8, "u", True)
        l.ell(53 + open_, 21.6, 11, 17.4, "v", True)
        l.ell(33 - open_, 15, 4.4, 7, "V")
        l.ell(51 + open_, 14, 2.6, 5, "V")
        l.line((44, 5), (44, 45), 1.4, "U")
        over(out, l.low())
        # 胸
        l = L(W, H)
        l.ell(44, 41, 19, 9.5, "u")
        l.ell(43.5, 39.8, 17, 7.6, "v")
        l.ell(35, 37, 6, 2.2, "V")
        over(out, l.low())
        # 角。頭から下へのび、先が 2 つに分かれる
        l = L(W, H)
        l.poly([(39.5, 54), (48.5, 54), (46.6, 70), (41.4, 70)], "u")
        l.poly(
            [(44, 63), (49.5, 67.5), (56, 71), (59, 78.5), (52, 76), (44, 71.5)],
            "u",
            True,
        )
        l.line((43.2, 57), (43.2, 69), 1.5, "V")
        over(out, l.low())
        # 頭
        l = L(W, H)
        l.ell(44, 51, 13.5, 7.5, "u")
        l.ell(43.5, 50, 11.9, 6, "v")
        l.ell(51.5, 51, 4.4, 4.6, "y" if warn else "w", True)
        over(out, l.low())
        l = L(W, H)
        l.ell(50.8, 52.4, 1.5 if warn else 2.2, 1.5 if warn else 2.6, "k", True)
        l.poly([(45.6, 48.6), (56, 44.8), (56.5, 47.2), (46.4, 51)], "U", True)
        over(out, l.low(False))
        if warn:
            # 怒りの湯気
            l = L(W, H)
            for x, y, r in ((63, 53, 2.6), (68, 50.5, 3.2), (73, 52.5, 2.2)):
                l.ell(x, y, r, r, "w", True)
            over(out, l.low())
            out = shift(out, -2 if f == 2 else 2, 0)
        frames.append(img(out))
    return frames


def egg():
    """仲間が入っているたまご。24×28。2 コマ目は少し傾く"""
    frames = []
    for f in range(2):
        W, H = 24, 28
        l = L(W, H)
        tilt = 1.6 * f
        for i in range(24):
            t = i / 23
            y = 3.5 + 21 * t
            r = 9.4 * math.sqrt(max(0, 1 - ((t - 0.58) / (0.6 if t < 0.58 else 0.44)) ** 2))
            x = 12 + tilt * (0.5 - t)
            l.line((x - r + 1, y), (x + r - 1, y), 2, "e")
        l.ell(18.2, 18, 1.3, 3.6, "E")
        l.ell(12 + tilt * 0.3, 8.6, 2.4, 2, "s")
        l.ell(7, 14.4, 1.9, 2.3, "s")
        l.ell(15.6, 15.6, 2.4, 2.4, "s")
        l.ell(10.6, 21, 2.2, 1.7, "s")
        l.ell(8.4, 9.4, 1, 1.5, "w")
        frames.append(img(l.low()))
    return frames


def bird(view):
    """仲間のことり。view は back（うしろ姿。目は見えず、くちばしの先が上に出る）か front（正面）。24×24"""
    frames = []
    for f in range(2):
        W = H = 24
        out = blank(W, H)
        l = L(W, H)
        l.poly([(10, 17), (8.5, 22.5), (12, 20.8), (15.5, 22.5), (14, 17)], "t")
        over(out, l.low())
        l = L(W, H)
        if f == 0:
            l.poly([(14, 11), (19, 6), (23, 7.5), (21, 13), (16, 17)], "s", True)
            l.line((18, 14.5), (21.5, 9), 1.2, "t", True)
        else:
            l.poly([(14, 11.5), (19, 12), (21.5, 17.5), (17.5, 18), (14.5, 17)], "s", True)
            l.line((16, 16.5), (20, 16.5), 1.2, "t", True)
        over(out, l.low())
        l = L(W, H)
        l.poly([(9.4, 5.4), (12, 0.8), (14.6, 5.4)], "m")
        over(out, l.low())
        l = L(W, H)
        l.ell(12, 12, 5.4, 6.8, "s")
        l.ell(12, 8.3, 5.2, 4.6, "s")
        l.ell(10, 7, 2, 1.7, "S")
        if view == "front":
            l.ell(10.2, 13.5, 1.5, 2.8, "S")
        over(out, l.low())
        if view == "front":
            for x, y in ((8, 7), (8, 8)):
                out[y][x] = out[y][W - 1 - x] = "k"
            out[9][11] = out[9][12] = out[10][11] = out[10][12] = "g"
        else:
            # 首の後ろの筋と、背中の羽の重なり
            for x, y in ((9, 11), (10, 12), (11, 13), (9, 14), (10, 15), (11, 16)):
                out[y][x] = out[y][W - 1 - x] = "t"
        frames.append(img(out))
    return frames


def fruit(size):
    """木の実。赤い実に緑の葉。size は一辺"""
    k = size / 14
    out = blank(size, size)
    l = L(size, size)
    l.line((7 * k, 5 * k), (7.6 * k, 1.8 * k), 1.1 * k, "Y")
    l.poly([(7.5 * k, 4 * k), (9.4 * k, 1.4 * k), (12.4 * k, 1.8 * k), (10.6 * k, 4.4 * k)], "l")
    over(out, l.low())
    l = L(size, size)
    l.ell(5.2 * k, 8.3 * k, 3.7 * k, 4 * k, "d")
    l.ell(8.8 * k, 8.3 * k, 3.7 * k, 4 * k, "d")
    l.ell(5 * k, 7.8 * k, 3.2 * k, 3.4 * k, "r")
    l.ell(8.2 * k, 7.8 * k, 3.3 * k, 3.4 * k, "r")
    l.ell(4.4 * k, 6.8 * k, 1.1 * k, 1.3 * k, "w")
    over(out, l.low())
    return [img(out)]


def fire(w, h):
    """火の玉。上が丸く、下へ尾を引く"""
    cx = w / 2
    r = w / 2 - 1
    l = L(w, h)
    l.poly(
        [
            (cx - r, r + 1),
            (cx + r, r + 1),
            (cx + r * 0.45, h * 0.78),
            (cx, h - 1),
            (cx - r * 0.45, h * 0.78),
        ],
        "M",
    )
    l.ell(cx, r + 1, r, r, "M")
    l.ell(cx, r + 1.3, r * 0.72, r * 0.75, "y")
    l.ell(cx, r + 1.2, r * 0.42, r * 0.45, "w")
    out = l.low()
    return [img([["d" if c == "o" else c for c in row] for row in out])]


def feather():
    """ことりが撃つ羽。8×10"""
    l = L(8, 10)
    l.poly([(4, 1), (6.6, 4), (5.8, 7.4), (4, 9), (2.2, 7.4), (1.4, 4)], "S")
    l.line((4, 2.6), (4, 8.4), 1, "w")
    out = l.low()
    return [img([["t" if c == "o" else c for c in row] for row in out])]


def foe_shot():
    """敵の弾。濃い紫の丸に、白い縁。10×10"""
    l = L(10, 10)
    l.ell(5, 5, 5, 5, "w")
    l.ell(5, 5, 3.9, 3.9, "u")
    l.ell(4, 4, 1.2, 1.2, "V")
    return [img(l.low(False))]


def heart():
    """ある・ない。14×14"""
    frames = []
    for full in (True, False):
        l = L(14, 14)
        c = "r" if full else "X"
        l.ell(4.4, 5, 3.1, 3.2, c)
        l.ell(9.6, 5, 3.1, 3.2, c)
        l.poly([(1.6, 6.2), (12.4, 6.2), (7, 12.8)], c)
        if full:
            l.ell(4, 4.4, 1.1, 1.1, "w")
        frames.append(img(l.low()))
    return frames


def star():
    l = L(12, 12)
    pts = []
    for i in range(10):
        r = 5.6 if i % 2 == 0 else 2.2
        a = -math.pi / 2 + i * math.pi / 5
        pts.append((6 + r * math.cos(a), 6.3 + r * math.sin(a)))
    l.poly(pts, "g")
    l.ell(5, 5.4, 0.9, 0.9, "w")
    return [img(l.low())]


# ---- 背景。主人公と弾が目立つように、彩度を落とした緑だけで描く ----

W, H = 240, 426


class Ground:
    """上と下がつながる絵。y をはみ出した分は、反対側にも描く"""

    def __init__(self, fill):
        self.im = Image.new("RGBA", (W, H), fill)
        self.d = ImageDraw.Draw(self.im)

    def disc(self, x, y, r, c):
        for dy in (-H, 0, H):
            if -r <= y + dy <= H + r:
                self.d.ellipse([x - r, y + dy - r, x + r, y + dy + r], fill=c)

    def dot(self, x, y, c):
        self.im.putpixel((int(x) % W, int(y) % H), c)


def tree(g, rnd, x, y, r, tones):
    """上から見た木。まわりをでこぼこにし、左上を明るくする"""
    shade, dark, base, light = tones
    g.disc(x + r * 0.25, y + r * 0.4, r * 1.05, shade)
    turn = rnd.random() * math.tau
    lobes = [turn + i * math.tau / 7 for i in range(7)]
    for a in lobes:
        g.disc(x + math.cos(a) * r * 0.68, y + math.sin(a) * r * 0.68, r * 0.42, dark)
    g.disc(x, y, r * 0.8, dark)
    for a in lobes:
        g.disc(
            x - r * 0.1 + math.cos(a) * r * 0.55,
            y - r * 0.12 + math.sin(a) * r * 0.55,
            r * 0.33,
            base,
        )
    g.disc(x - r * 0.1, y - r * 0.12, r * 0.6, base)
    for dx, dy, k in ((-0.35, -0.4, 0.26), (0.12, -0.5, 0.18), (-0.5, 0.02, 0.15)):
        g.disc(x + dx * r, y + dy * r, r * k, light)


def rgb(code):
    return tuple(int(code[i : i + 2], 16) for i in (1, 3, 5)) + (255,)


def river(y):
    return 128 + 34 * math.sin(math.tau * y / H) + 10 * math.sin(2 * math.tau * y / H + 1)


def forest_far():
    """地面・川・小さな木"""
    rnd = random.Random(11)
    g = Ground(rgb("#8fb08a"))
    for _ in range(46):
        g.disc(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(8, 22), rgb("#97b791"))
    for y in range(H):
        x = river(y)
        g.d.line([x - 17, y, x + 17, y], fill=rgb("#a9b48f"))
        g.d.line([x - 14, y, x + 14, y], fill=rgb("#8ab3b8"))
        g.d.line([x - 14, y, x - 10, y], fill=rgb("#7da6ae"))
    for _ in range(34):
        y = rnd.uniform(0, H)
        x = river(y) + rnd.uniform(-7, 10)
        for i in range(rnd.randint(3, 7)):
            g.dot(x + i, y, rgb("#a6c8ca"))
    for _ in range(150):
        x, y = rnd.uniform(2, W - 4), rnd.uniform(0, H)
        if abs(x - river(y)) < 22:
            continue
        for dx, dy in ((0, 0), (1, -1), (2, 0)):
            g.dot(x + dx, y + dy, rgb("#7a9d78"))
    tones = [rgb(c) for c in ("#7b9d79", "#5f8767", "#6f9872", "#82a880")]
    spots = []
    for _ in range(900):
        x, y, r = rnd.uniform(-4, W + 4), rnd.uniform(0, H), rnd.uniform(8, 14)
        if abs(x - river(y)) < 20 + r or len(spots) >= 44:
            continue
        if all(
            math.hypot(x - a, min(abs(y - b), H - abs(y - b))) > (r + c) * 0.8 for a, b, c in spots
        ):
            spots.append((x, y, r))
    for x, y, r in sorted(spots, key=lambda s: s[1]):
        tree(g, rnd, x, y, r, tones)
    return [g.im]


def forest_near():
    """左右の端にだけ見える、手前の大きな木。まん中は透明で、遊ぶ所をふさがない"""
    rnd = random.Random(5)
    g = Ground((0, 0, 0, 0))
    tones = [rgb(c) for c in ("#4c7059", "#466c55", "#537c61", "#66906f")]
    spots = []
    for side in (0, 1):
        y = rnd.uniform(20, 50)
        while y < H - 10:
            r = rnd.uniform(17, 25)
            x = rnd.uniform(-13, -5)
            spots.append((x if side == 0 else W - x, y, r))
            y += rnd.uniform(44, 88)
    for x, y, r in sorted(spots, key=lambda s: s[1]):
        tree(g, rnd, x, y, r, tones)
    return [g.im]


FOREST = {
    "bee": lambda: bee("y", "u", "h", False),
    "bee-shooter": lambda: bee("v", "y", "V", True),
    "big-bee": big_bee,
    "beetle": beetle,
    "egg": egg,
    "bird-back": lambda: bird("back"),
    "bird-front": lambda: bird("front"),
    "fruit": lambda: fruit(14),
    "big-fruit": lambda: fruit(28),
    "fire-1": lambda: fire(8, 10),
    "fire-2": lambda: fire(10, 12),
    "fire-3": lambda: fire(12, 14),
    "feather": feather,
    "foe-shot": foe_shot,
    "heart": heart,
    "star": star,
    "forest-far": forest_far,
    "forest-near": forest_near,
}
