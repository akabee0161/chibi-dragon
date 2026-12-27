"""ステージ 2（雲）の敵・撃てる雲・背景。どの関数もコマの一覧を返す"""

import random

from kit import H, W, Ground, bank, blank, dots, rgb, shift
from pixel import L, img, over


def puff():
    """わたぐも。撃てる白い雲と見分けられるように、桃色で、顔がある。28×24"""
    frames = []
    for f in range(2):
        W, H = 28, 24
        out = blank(W, H)
        l = L(W, H)
        d = 0.7 if f else 0
        for x, y, r in (
            (14, 9, 6.4),
            (7.6, 12 + d, 4.6),
            (20.4, 12 + d, 4.6),
            (10, 16.6, 4.6),
            (18, 16.6, 4.6),
        ):
            l.ell(x, y, r, r - d * 0.4, "F")
        for x, y, r in (
            (13.4, 8.4, 5.4),
            (7.2, 11 + d, 3.6),
            (19.6, 11 + d, 3.6),
            (10, 15, 4),
            (17.6, 15, 4),
        ):
            l.ell(x, y, r, r - d * 0.4, "f")
        l.ell(11, 5.8, 2, 1.3, "w")
        # しっぽのような、ちぎれ雲
        l.ell(14, 21.4, 2.2 + d, 1.4, "f")
        over(out, l.low())
        dots(out, ((10, 11), (10, 12), (10, 13)), "k")
        dots(out, ((8, 9), (9, 9), (10, 10)), "A")
        dots(out, ((8, 14),), "a")
        dots(out, ((13, 15),), "k")
        frames.append(img(out))
    return frames


def twin_puff():
    """双子のわたぐも。0・1 はふつう、2・3 はふくれて合図。48×40"""
    frames = []
    for f in range(4):
        W, H = 48, 40
        warn = f >= 2
        d = f % 2
        k = 1.12 if warn else 1
        out = blank(W, H)
        l = L(W, H)
        lobes = (
            (24, 14, 10.4),
            (12.6, 19 + d, 7.6),
            (35.4, 19 + d, 7.6),
            (16, 28, 7.6),
            (32, 28, 7.6),
            (24, 29, 7),
        )
        for x, y, r in lobes:
            l.ell(24 + (x - 24) * k, y, r * k, r, "F")
        for x, y, r in lobes:
            c = "a" if warn and d else "f"
            l.ell(23.4 + (x - 24) * k, y - 1.4, (r - 1.7) * k, r - 1.8, c)
        l.ell(18, 8.4, 3.6, 2, "w")
        over(out, l.low())
        # リボン
        l = L(W, H)
        l.poly([(25, 5), (31.5, 1.4), (31.5, 8.6)], "v")
        l.poly([(23, 5), (16.5, 1.4), (16.5, 8.6)], "v")
        l.ell(24, 5, 2, 2, "V")
        over(out, l.low())
        l = L(W, H)
        l.ell(31, 19, 3.2, 3.8, "w", True)
        over(out, l.low())
        l = L(W, H)
        l.ell(30.2, 20, 1.6, 1.6 if warn else 2.2, "k", True)
        l.poly([(26.6, 16), (34.4, 12.6), (34.8, 14.6), (27, 17.6)], "A", True)
        if warn:
            l.ell(24, 28, 3, 2.8, "k")
            l.ell(24, 29, 1.8, 1.4, "r")
        else:
            l.line((22, 27), (24, 28), 1, "k", True)
        l.ell(34.6, 25, 2, 1.1, "a", True)
        over(out, l.low(False))
        frames.append(img(out))
    return frames


def cover():
    """撃てる雲。真っ白で、濃い縁。2 コマ目は、中から目がのぞく。48×36"""
    frames = []
    for f in range(2):
        W, H = 48, 36
        l = L(W, H)
        lobes = ((24, 13, 10.6), (13, 19, 9), (35, 19, 9), (20, 25, 8), (30, 25, 8))
        for x, y, r in lobes:
            l.ell(x, y + 0.6, r * 1.08, r, "C")
        for x, y, r in lobes:
            l.ell(x - 0.6, y - 1.6, r * 0.98, r * 0.86, "c")
        for x, y, r in lobes:
            l.ell(x - 1.4, y - 3, r * 0.8, r * 0.62, "w")
        out = l.low()
        if f == 1:
            l = L(W, H)
            l.ell(24, 21, 9, 4.6, "U")
            l.ell(27.6, 20.8, 2.3, 2.9, "y", True)
            over(out, l.low(False))
            dots(out, ((20, 20), (20, 21), (20, 22)), "k")
        frames.append(img(out))
    return frames


def whale():
    """ボス。空を泳ぐ大きなクジラを正面から。0・1 はふつう、2・3 はふくらむ。96×72"""
    frames = []
    for f in range(4):
        W, H = 96, 72
        swell = f >= 2
        d = f % 2
        out = blank(W, H)
        k = 1.12 if swell else 1
        # 尾びれ。奥に見える
        l = L(W, H)
        l.poly([(48, 14), (56, 3 + d * 2), (68, 1 + d * 2), (64, 10 + d), (52, 17)], "t", True)
        over(out, l.low())
        # 胸びれ
        l = L(W, H)
        tip = 52 if d else 62
        l.poly([(74, 40), (86, 40 + d), (94, tip), (84, tip - 2), (72, 50)], "t", True)
        l.poly([(76, 42), (85, 42 + d), (90, tip - 3), (82, tip - 6)], "s", True)
        over(out, l.low())
        # 体
        l = L(W, H)
        l.ell(48, 40, 34 * k, 27, "t")
        l.ell(47, 37.6, 31.6 * k, 24, "s")
        l.ell(37, 21.6, 10, 3.6, "S")
        over(out, l.low())
        # おなか
        l = L(W, H)
        l.ell(48, 55, 26 * k, 11.4, "C")
        l.ell(48, 54, 24.6 * k, 10.4, "e")
        for i in (-2, -1, 0, 1, 2):
            l.line((48 + i * 9 * k, 55), (48 + i * 8 * k, 63), 0.9, "C")
        over(out, l.low(False))
        l = L(W, H)
        # 口
        if swell:
            l.ell(48, 48, 5, 4, "k")
            l.ell(48, 49.6, 3, 2, "r")
            l.ell(76, 46, 5, 3.4, "a", True)
        else:
            l.line((34, 45), (48, 49), 1.4, "k", True)
            l.ell(74, 46, 3.4, 2, "p", True)
        over(out, l.low(False))
        # 目
        l = L(W, H)
        l.ell(68, 34, 5, 5.6, "w", True)
        over(out, l.low())
        l = L(W, H)
        if swell:
            l.line((64.4, 31.6), (69.4, 34.4), 1.7, "k", True)
            l.line((64.4, 37.2), (69.4, 34.4), 1.7, "k", True)
        else:
            l.ell(66.8, 35, 2.8, 3.6, "k", True)
            l.ell(67.6, 33.4, 0.9, 1.1, "w", True)
        over(out, l.low(False))
        # 潮を吹く穴
        l = L(W, H)
        l.ell(48, 14.6, 5, 2, "U")
        if swell:
            for x, y, r in ((48, 9 - d, 3.6), (42.6, 7 + d, 2.8), (53.4, 7 + d, 2.8)):
                l.ell(x, y, r, r, "S")
                l.ell(x - 0.6, y - 0.6, r * 0.6, r * 0.6, "w")
        over(out, l.low())
        frames.append(img(shift(out, d * 2 - 1, 0) if swell else out))
    return frames


def cloud_far():
    """明るい空と、うすい雲。撃てる雲より暗くし、縁を付けない"""
    rnd = random.Random(21)
    g = Ground(rgb("#7fb2d8"))
    for _ in range(26):
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(26, 60)
        g.disc(x, y, r, rgb("#86b8dc"), rnd.uniform(8, 18))
    tones = [rgb(c) for c in ("#8abadd", "#95c2e2", "#9ecae6")]
    for i in range(13):
        x, y = rnd.uniform(10, W - 10), i * H / 13 + rnd.uniform(-8, 8)
        bank(g, rnd, x, y, rnd.uniform(15, 27), tones)
    return [g.im]


def cloud_near():
    """左右の端にだけ見える、手前の雲。まん中は透明"""
    rnd = random.Random(8)
    g = Ground((0, 0, 0, 0))
    tones = [rgb(c) for c in ("#8fb9d6", "#a9cde4", "#b7d8ea")]
    for side in (0, 1):
        y = rnd.uniform(20, 60)
        while y < H - 20:
            r = rnd.uniform(17, 25)
            x = rnd.uniform(-13, -7)
            bank(g, rnd, x if side == 0 else W - x, y, r, tones)
            y += rnd.uniform(56, 100)
    return [g.im]


CLOUD = {
    "puff": puff,
    "twin-puff": twin_puff,
    "cover": cover,
    "whale": whale,
    "cloud-far": cloud_far,
    "cloud-near": cloud_near,
}
