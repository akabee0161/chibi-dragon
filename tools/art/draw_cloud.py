"""ステージ 2（雲）の敵・撃てる雲・背景。どの関数もコマの一覧を返す"""

import random

from kit import H, W, Ground, bank, blank, dots, rgb, shift
from pixel import L, img, over


def fold(pts, cx, k):
    """羽を、体の側へ k 倍にたたむ"""
    return [(cx + (x - cx) * k, y) for x, y in pts]


def butterfly():
    """チョウ。桃色の羽を開いたり閉じたりする。28×24"""
    top = [(14.6, 11), (17, 4.6), (22, 1.2), (26.6, 2.4), (26.8, 7.6), (23.6, 12), (15, 13.4)]
    low = [(15, 12), (22, 12.6), (24.4, 16.6), (22, 21.4), (18, 21.6), (15, 16)]
    frames = []
    for k in (1, 0.56):
        W, H = 28, 24
        out = blank(W, H)
        l = L(W, H)
        l.poly(fold(low, 14, k), "A", True)
        l.poly(fold(top, 14, k), "a", True)
        l.ell(14 + 8.6 * k, 6, 2.4 * k, 2, "y", True)
        l.ell(14 + 6 * k, 16.8, 1.8 * k, 1.8, "f", True)
        over(out, l.low())
        l = L(W, H)
        l.line((14.6, 7), (17, 2), 0.9, "k", True)
        l.ell(17.4, 1.8, 1, 1, "k", True)
        l.ell(14, 15, 1.7, 5, "X")
        over(out, l.low(False))
        l = L(W, H)
        l.ell(14, 9.4, 3.4, 3.2, "b")
        over(out, l.low())
        dots(out, ((12, 9), (12, 10)), "k")
        frames.append(img(out))
    return frames


def twin_butterfly():
    """双子の大きなチョウ。0・1 はふつう、2・3 は羽を光らせて合図。48×40"""
    top = [(24, 20), (28, 9), (36, 2.6), (45, 2.4), (46.6, 9), (43, 17), (36, 21.6), (25, 23)]
    low = [(25, 21), (36, 21.4), (41.6, 25), (42, 31), (37, 37.6), (31, 37), (26, 29)]
    frames = []
    for f in range(4):
        W, H = 48, 40
        warn = f >= 2
        lit = warn and f % 2
        k = 0.62 if f % 2 and not warn else 1
        out = blank(W, H)
        l = L(W, H)
        l.poly(fold(low, 24, k), "a" if lit else "u", True)
        l.poly(fold(top, 24, k), "a" if lit else "v", True)
        inner = [(28, 18.6), (31, 10.6), (37, 6), (43, 5.8), (43.4, 9.6), (40, 15.4), (34, 18.8)]
        l.poly(fold(inner, 24, k), "f" if lit else "V", True)
        l.ell(24 + 15 * k, 10, 3 * k, 2.6, "y", True)
        l.ell(24 + 12 * k, 29.4, 3.4 * k, 3.4, "y" if lit else "a", True)
        l.ell(24 + 12 * k, 29.4, 1.5 * k, 1.5, "h", True)
        over(out, l.low())
        l = L(W, H)
        l.line((25.4, 11), (29.6, 3.4), 1.2, "k", True)
        l.ell(30.2, 2.6, 1.6, 1.6, "y", True)
        over(out, l.low())
        l = L(W, H)
        l.ell(24, 27, 3, 9, "X")
        for y in (26, 30, 34):
            l.line((22, y), (26, y), 1, "y")
        over(out, l.low())
        l = L(W, H)
        l.ell(24, 16.4, 6.8, 6.4, "b")
        over(out, l.low())
        l = L(W, H)
        l.ell(27, 16.6, 1.5, 1.4 if warn else 2.2, "k", True)
        l.line((25.4, 13.6), (29, 12), 1.2, "A", True)
        if warn:
            l.ell(24, 20.4, 1.9, 1.6, "d")
        else:
            l.line((23, 20.2), (25, 20.2), 1, "k")
        over(out, l.low(False))
        frames.append(img(out))
    return frames


def cover():
    """撃てる雲。真っ白で、濃い縁。2 コマ目は、中から虫の顔と触角がのぞく。48×36"""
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
            l.line((26, 15), (30, 8.6), 1.2, "k", True)
            l.ell(30.6, 8, 1.7, 1.7, "y", True)
            over(out, l.low(False))
            l = L(W, H)
            l.ell(24, 21, 9, 5.4, "b")
            over(out, l.low())
            l = L(W, H)
            l.ell(28.4, 21, 2.2, 3.2, "k", True)
            over(out, l.low(False))
            dots(out, ((19, 19),), "w")
        frames.append(img(out))
    return frames


def swan():
    """ボス。大きなハクチョウを正面から。0・1 は羽ばたき、2・3 は羽を高く上げて合図。96×72"""
    up = [(54, 46), (60, 28), (70, 14), (84, 7), (92, 9), (92, 18), (90, 27), (86, 36), (78, 44), (66, 52)]
    high = [(54, 46), (58, 26), (66, 10), (78, 2), (90, 2), (92, 11), (91, 22), (87, 33), (79, 43), (66, 52)]
    down = [(54, 42), (66, 32), (80, 33), (90, 42), (92.6, 52), (88, 57), (84, 61), (77, 61), (70, 60), (60, 56)]
    frames = []
    for f in range(4):
        W, H = 96, 72
        warn = f >= 2
        d = f % 2
        wing = high if warn else (down if d else up)
        out = blank(W, H)
        l = L(W, H)
        # 尾
        l.poly([(48, 52), (57, 62), (54, 70), (48, 71)], "C", True)
        over(out, l.low())
        # 羽。先は 1 枚ずつ分かれて見える
        l = L(W, H)
        l.poly(wing, "C", True)
        l.poly([(54 + (x - 54) * 0.9, 44 + (y - 44) * 0.84) for x, y in wing], "w", True)
        for i in (5, 6, 7, 8):
            x, y = wing[i]
            l.line((60 + (x - 60) * 0.5, 45 + (y - 45) * 0.5), (x, y), 1.3, "C", True)
        over(out, l.low())
        # 長い首。S の字に曲がる
        l = L(W, H)
        curve = [(48, 53), (54, 47), (56.6, 40), (54, 33), (49, 27), (47, 21)]
        for a, b in zip(curve, curve[1:]):
            l.line((a[0] + 0.8, a[1]), (b[0] + 0.8, b[1]), 10, "C")
        for a, b in zip(curve, curve[1:]):
            l.line((a[0] - 0.6, a[1]), (b[0] - 0.6, b[1]), 7.6, "w")
        over(out, l.low())
        # 体。胸を首の手前に重ね、首の付け根は縁なしでつなぐ
        l = L(W, H)
        l.ell(48, 55, 16.4, 13, "C")
        l.ell(47, 53, 14.8, 11, "w")
        over(out, l.low())
        l = L(W, H)
        l.ell(53.4, 43.6, 3.7, 4, "w")
        for x, y in ((40, 57), (48, 60.4), (56, 57)):
            l.line((x - 2, y), (x, y + 1.6), 0.9, "C")
            l.line((x, y + 1.6), (x + 2, y), 0.9, "C")
        over(out, l.low(False))
        # 頭
        l = L(W, H)
        l.ell(48, 14.6, 12.4, 11, "C")
        l.ell(47.4, 13.6, 11.6, 9.8, "w")
        over(out, l.low())
        # くちばし。付け根が黒い
        l = L(W, H)
        l.poly([(48, 13), (52.6, 17), (48, 20)], "k", True)
        if warn:
            l.poly([(42.6, 17), (53.4, 17), (51, 23), (45, 23)], "M")
            l.poly([(44, 23.6), (52, 23.6), (48, 30)], "M")
            l.poly([(45, 21.4), (51, 21.4), (50, 24.6), (46, 24.6)], "d")
        else:
            l.poly([(42.6, 17), (53.4, 17), (50.4, 24), (48, 27.4), (45.6, 24)], "M")
            l.poly([(44.6, 18), (49, 18), (47.4, 23)], "m")
        over(out, l.low())
        # 目とほお
        l = L(W, H)
        l.ell(54.6, 12, 1.7, 1.7 if warn else 2.5, "k", True)
        l.line((51.6, 9), (57.6, 5.6 if warn else 7.4), 1.2, "X", True)
        l.ell(57.4, 17.4, 2, 1.3, "a" if warn else "p", True)
        over(out, l.low(False))
        if not warn:
            dots(out, ((41, 10),), "w")
        frames.append(img(shift(out, d * 2 - 1, 0) if warn else out))
    return frames


def swan_fly():
    """画面を横切るハクチョウ。左向きで、首をまっすぐ前へのばす。96×72"""
    up = [(48, 40), (50, 24), (58, 9), (70, 2), (84, 3), (86, 11), (82, 19), (78, 27), (72, 35), (68, 42)]
    down = [(48, 38), (68, 39), (76, 46), (84, 53), (86, 62), (80, 69), (70, 69), (60, 64), (52, 52)]
    frames = []
    for f in range(2):
        W, H = 96, 72
        out = blank(W, H)
        wing = down if f else up
        far = [(x - 7, y * 0.94 + (3 if f == 0 else -1)) for x, y in wing]
        l = L(W, H)
        l.poly(far, "C")
        over(out, l.low())
        l = L(W, H)
        l.poly([(76, 36), (92, 33), (94.6, 39), (90, 44), (76, 46)], "C")
        over(out, l.low())
        l = L(W, H)
        l.line((54, 42), (24, 35), 9, "C")
        l.ell(62, 42, 20, 10.4, "C")
        l.line((54, 40.6), (24, 34), 6.8, "w")
        l.ell(61, 40.4, 18.6, 8.6, "w")
        over(out, l.low())
        l = L(W, H)
        l.ell(21.6, 32, 9, 8, "C")
        l.ell(21, 31, 8.2, 7, "w")
        over(out, l.low())
        l = L(W, H)
        l.poly([(15.6, 29.6), (11.4, 32), (15, 36.6)], "k")
        l.poly([(13.6, 30.6), (2, 35.4), (13, 37.4)], "M")
        l.line((12, 33), (6, 35), 1, "m")
        over(out, l.low())
        l = L(W, H)
        l.ell(21.4, 30, 1.5, 2.3, "k")
        l.line((18.6, 27.4), (24, 25.4), 1.1, "X")
        l.ell(24.4, 34, 1.9, 1.2, "p")
        over(out, l.low(False))
        l = L(W, H)
        l.poly(wing, "C")
        cx, cy = 58, 40
        l.poly([(cx + (x - cx) * 0.86, cy + (y - cy) * 0.86) for x, y in wing], "w")
        for x, y in wing[4:8]:
            l.line((cx + (x - cx) * 0.5, cy + (y - cy) * 0.5), (x, y), 1.3, "C")
        over(out, l.low())
        frames.append(img(out))
    return frames


def swan_feather():
    """ハクチョウが飛ばす羽。敵の弾なので、濃い紫に白い縁。先が下。12×18"""
    l = L(12, 18)
    l.poly([(6, 18), (1.4, 13), (0, 8), (1.6, 3), (6, 0), (10.4, 3), (12, 8), (10.6, 13)], "w")
    l.poly([(6, 16.4), (2.5, 12.4), (1.2, 8), (2.6, 3.8), (6, 1.4), (9.4, 3.8), (10.8, 8), (9.5, 12.4)], "u")
    l.line((6, 4), (6, 15), 1, "V")
    l.line((6, 9.5), (3.4, 7), 0.9, "V", True)
    return [img(l.low(False))]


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
    "butterfly": butterfly,
    "twin-butterfly": twin_butterfly,
    "cover": cover,
    "swan": swan,
    "swan-fly": swan_fly,
    "swan-feather": swan_feather,
    "cloud-far": cloud_far,
    "cloud-near": cloud_near,
}
