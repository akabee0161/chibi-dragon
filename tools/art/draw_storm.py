"""ステージ 3（嵐）の敵・かみなり・風の矢印・背景。どの関数もコマの一覧を返す"""

import random

from kit import H, W, Ground, bank, blank, dots, rgb, shift
from pixel import L, img, over


def bat():
    """こうもり。暗い空でも見えるように、明るい紅色の体。26×20"""
    up = [(15, 9), (19, 2), (24.6, 2), (24, 9), (21.4, 7.6), (19.6, 11), (17.4, 9.6), (15, 13)]
    down = [(15, 8), (20, 8), (24.6, 13), (23.4, 17), (20.8, 13.6), (18.6, 16), (17, 12.6), (15, 13)]
    frames = []
    for wing in (up, down):
        W, H = 26, 20
        out = blank(W, H)
        l = L(W, H)
        l.poly(wing, "A", True)
        over(out, l.low())
        l = L(W, H)
        l.poly([(14, 6), (17.6, 1), (18.2, 7)], "a", True)
        l.ell(13, 10, 5, 5.4, "a")
        l.ell(11.4, 7.4, 1.8, 1.2, "p")
        over(out, l.low())
        dots(out, ((10, 8), (10, 9), (11, 8), (11, 9)), "y")
        dots(out, ((11, 9), (12, 12), (11, 12)), "k")
        dots(out, ((11, 13),), "w")
        frames.append(img(out))
    return frames


def big_bat():
    """中ボス。大こうもり。0・1 はふつう、2・3 は口を開けて呼ぶ。64×48"""
    frames = []
    for f in range(4):
        W, H = 64, 48
        warn = f >= 2
        out = blank(W, H)
        l = L(W, H)
        if f % 2 == 0:
            wing = [(38, 22), (46, 5), (60, 3), (62, 20), (56, 16), (52, 25), (46, 21), (40, 32)]
            inner = [(40, 21), (47, 8), (57, 6), (58, 14), (54, 13), (50, 21), (46, 18)]
        else:
            wing = [(38, 20), (48, 14), (61, 24), (60, 41), (54, 33), (49, 40), (44, 32), (39, 33)]
            inner = [(41, 21), (48, 17), (57, 26), (57, 33), (53, 29), (49, 34), (44, 28)]
        l.poly(wing, "A", True)
        l.poly(inner, "a", True)
        over(out, l.low())
        l = L(W, H)
        l.line((36, 40), (37.4, 45), 2, "A", True)
        over(out, l.low())
        l = L(W, H)
        l.poly([(34, 12), (43, 0.8), (44.6, 15)], "a", True)
        l.poly([(37, 11), (42, 4.4), (42.6, 13)], "n", True)
        over(out, l.low())
        l = L(W, H)
        l.ell(32, 26, 13, 15.6, "A")
        l.ell(31.4, 24.8, 12, 14, "a")
        l.ell(27, 13.6, 4, 1.8, "p")
        l.ell(32, 35.4, 7.6, 5, "f")
        over(out, l.low())
        l = L(W, H)
        l.ell(38, 21, 4.6, 5, "y", True)
        over(out, l.low())
        l = L(W, H)
        l.ell(36.8, 22, 1.8, 2.8, "k", True)
        l.poly([(33, 17.4), (43, 13.4), (43.4, 16), (33.4, 19.4)], "n", True)
        if warn:
            l.ell(32, 32, 5.6, 5, "k")
            l.ell(32, 34.4, 3.4, 2, "r")
        else:
            l.line((27, 30), (32, 31.6), 1.3, "k", True)
        top = 29 if warn else 31
        l.poly([(33.6, top), (37, top - 0.4), (35.3, top + 4)], "w", True)
        over(out, l.low(False))
        frames.append(img(out))
    return frames


def thunder_king():
    """ボス。冠をかぶった、かみなり雲の王さま。0・1 はふつう、2・3 は落とす合図。88×80"""
    frames = []
    for f in range(4):
        W, H = 88, 80
        warn = f >= 2
        d = f % 2
        out = blank(W, H)
        # 下から出る稲光
        l = L(W, H)
        for x in (28, 44, 60):
            y = 60 + (2 if (x == 44) != bool(d) else 0)
            l.poly(
                [
                    (x - 2, y),
                    (x + 5, y),
                    (x + 1.4, y + 6),
                    (x + 5, y + 6),
                    (x - 3, y + 17),
                    (x - 0.6, y + 9),
                    (x - 4.6, y + 9),
                ],
                "w" if warn and d else "y",
            )
        over(out, l.low())
        # 雲の体
        lobes = (
            (44, 34, 20),
            (22, 42 + d, 13.4),
            (66, 42 + d, 13.4),
            (12, 50 + d, 8),
            (76, 50 + d, 8),
            (31, 54, 12),
            (57, 54, 12),
            (44, 56, 12),
        )
        l = L(W, H)
        for x, y, r in lobes:
            l.ell(x, y, r, r, "Z")
        for x, y, r in lobes:
            l.ell(x - 0.8, y - 2.4, r * 0.88, r * 0.84, "z")
        for x, y, r in ((36, 22, 6), (18, 33 + d, 4.6), (61, 32 + d, 4)):
            l.ell(x, y, r, r * 0.45, "c")
        over(out, l.low())
        # 冠
        l = L(W, H)
        l.poly([(29, 19), (26, 3), (36, 10.4), (44, 0.8), (52, 10.4), (62, 3), (59, 19)], "g")
        l.line((30.4, 18), (57.6, 18), 2.4, "Y")
        l.ell(44, 12.6, 2.8, 3.2, "r")
        l.ell(53, 13.8, 1.7, 1.9, "s", True)
        over(out, l.low())
        # 目
        l = L(W, H)
        l.ell(55, 36, 6.4, 6.8, "y" if warn else "w", True)
        over(out, l.low())
        l = L(W, H)
        l.ell(53.4, 37.4, 2 if warn else 3, 2 if warn else 3.8, "k", True)
        l.poly([(46.6, 32), (61, 25.4), (61.8, 29), (47.4, 35)], "X", True)
        # 口とひげ
        if warn:
            l.ell(44, 52, 8, 5.4, "k")
            l.ell(44, 54.6, 5, 2.4, "r")
        else:
            l.line((37, 53), (44, 51), 1.6, "k", True)
        l.poly([(44, 47), (54, 43.6), (62, 47.6), (54, 49)], "e", True)
        over(out, l.low(False))
        frames.append(img(shift(out, d * 2 - 1, 0) if warn else out))
    return frames


def bolt():
    """かみなり。縦に 6 枚つなぐと、画面いっぱいになる。40×71"""
    frames = []
    for turn in (1, -1):
        l = L(40, 71)
        path = [
            (20, -3),
            (20 + 9 * turn, 13),
            (20 - 7 * turn, 26),
            (20 + 8 * turn, 42),
            (20 - 9 * turn, 57),
            (20, 74),
        ]
        for width, c in ((13, "Y"), (9, "y"), (4, "w")):
            for a, b in zip(path, path[1:]):
                l.line(a, b, width, c)
        # 枝
        l.line((20 - 7 * turn, 26), (20 - 16 * turn, 35), 2.4, "y")
        l.line((20 + 8 * turn, 42), (20 + 16 * turn, 50), 2.4, "y")
        frames.append(img(l.low(False)))
    return frames


def wind_arrow():
    """風の向き。右向き。24×16"""
    l = L(24, 16)
    l.poly([(2, 5.6), (13, 5.6), (13, 1.6), (22.4, 8), (13, 14.4), (13, 10.4), (2, 10.4)], "w")
    l.poly([(2, 8.6), (13, 8.6), (13, 10.4), (2, 10.4)], "S")
    return [img(l.low())]


def storm_far():
    """暗い青紫の空。敵の弾と火の玉が沈まない明るさにする"""
    rnd = random.Random(31)
    g = Ground(rgb("#565a8c"))
    for _ in range(26):
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(26, 60)
        g.disc(x, y, r, rgb("#5b5f92"), rnd.uniform(8, 18))
    tones = [rgb(c) for c in ("#4e5182", "#5f6397", "#686ca0")]
    for i in range(12):
        x, y = rnd.uniform(10, W - 10), i * H / 12 + rnd.uniform(-8, 8)
        bank(g, rnd, x, y, rnd.uniform(17, 30), tones)
    # 雨
    for _ in range(150):
        x, y = rnd.uniform(0, W), rnd.uniform(0, H)
        for i in range(rnd.randint(4, 8)):
            g.dot(x - i * 0.4, y + i, rgb("#7a80b4"))
    return [g.im]


def storm_near():
    """左右の端にだけ見える、手前の黒い雲。まん中は透明"""
    rnd = random.Random(12)
    g = Ground((0, 0, 0, 0))
    tones = [rgb(c) for c in ("#34345c", "#40406c", "#4b4b7a")]
    for side in (0, 1):
        y = rnd.uniform(20, 60)
        while y < H - 20:
            r = rnd.uniform(18, 27)
            x = rnd.uniform(-13, -7)
            bank(g, rnd, x if side == 0 else W - x, y, r, tones)
            y += rnd.uniform(48, 88)
    return [g.im]


STORM = {
    "bat": bat,
    "big-bat": big_bat,
    "thunder-king": thunder_king,
    "bolt": bolt,
    "wind-arrow": wind_arrow,
    "storm-far": storm_far,
    "storm-near": storm_near,
}
