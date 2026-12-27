"""ステージ 5（星空）の敵・炎・背景。どの関数もコマの一覧を返す"""

import math
import random

from draw_dragon import dragon
from kit import H, W, Ground, bank, blank, dots, rgb, shift
from pixel import L, img, over


def edge(out, c):
    """縁の色を、夜の背景に沈まない色に替える"""
    h, w = len(out), len(out[0])

    def open_side(x, y):
        return any(
            not (0 <= x + a < w and 0 <= y + b < h) or out[y + b][x + a] is None
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))
        )

    rim = [(x, y) for y in range(h) for x in range(w) if out[y][x] == "o" and open_side(x, y)]
    for x, y in rim:
        out[y][x] = c
    return out


def swallow():
    """夜のツバメ。左下へ飛ぶ。二またの長い尾、とがった羽、赤いのど。28×24"""
    high = ([(14, 11), (12, 5), (4, 0.6), (6.6, 6), (8, 12)], [(17, 12), (22, 15), (27.4, 22.6), (20, 20), (13, 16)])
    low = ([(14, 11), (9.6, 7), (1, 6), (5, 10), (9, 14)], [(17, 12), (19.4, 17), (20.4, 23.4), (15.4, 20), (11, 16)])
    frames = []
    for wings in (high, low):
        W, H = 28, 24
        out = blank(W, H)
        l = L(W, H)
        l.poly([(17, 11), (20, 5), (26.6, 0.4), (22.4, 6.6), (27.6, 5.4), (20, 11.6)], "1")
        over(out, l.low())
        l = L(W, H)
        for pts in wings:
            l.poly(pts, "1")
            mx, my = pts[0]
            l.line((mx, my), (mx + (pts[2][0] - mx) * 0.8, my + (pts[2][1] - my) * 0.8), 1.5, "2")
        over(out, l.low())
        l = L(W, H)
        l.poly([(20.6, 7.4), (21.4, 10.6), (13, 18), (8, 20), (6.4, 17), (12, 10.4)], "2")
        l.ell(9, 16.4, 4.7, 4.5, "2")
        l.poly([(19, 11), (13.4, 18.4), (9, 20.4), (9.4, 15.6)], "e")
        l.ell(8.6, 19, 2.2, 1.6, "r")
        over(out, l.low())
        l = L(W, H)
        l.poly([(5.4, 17), (7.4, 19.4), (2.4, 22)], "m")
        over(out, l.low())
        for x, y in ((7, 15), (7, 16), (8, 15), (8, 16)):
            out[y][x] = "k"
        out[15][7] = "w"
        frames.append(img(edge(out, "S")))
    return frames


# 主人公の色 → 黒いちびドラゴンの色
DARK = {"r": "X", "R": "x", "d": "U", "b": "z", "B": "Z", "m": "v", "M": "u", "h": "f", "g": "a", "n": "k", "p": "A"}


def dark_dragon():
    """中ボス。主人公と同じ形の、黒いちびドラゴン。2・3 は目が光り、口の前に光の玉をためる合図。56×52"""
    frames = []
    for f in range(4):
        warn = f >= 2
        d = f % 2
        out = [[DARK.get(c, c) for c in row] for row in dragon(2, d * 2, "front")]
        W, H = 56, 52
        # 目。黄色で、つり上がる
        spots = [(x, y) for y in range(H) for x in range(W // 2, W) if out[y][x] == "k" and y < 17]
        if spots:
            x0, y0 = min(x for x, _ in spots), min(y for _, y in spots)
            for y in range(y0 - 1, y0 + 4):
                for x in range(x0 - 1, x0 + 4):
                    if out[y][x] in ("k", "w"):
                        out[y][x] = out[y][W - 1 - x] = "w" if warn and d else "y"
            for i in range(4):
                y = y0 - (i + 1) // 2
                out[y][x0 - 1 + i] = out[y][W - x0 - i] = "U"
            dots(out, ((W - 1 - x0, y0 + 2),), "r")
        edge(out, "V")
        if warn:
            l = L(W, H)
            r = 3 + d * 0.8
            l.ell(28, 25, r + 1, r + 1, "a")
            l.ell(28, 25, r, r, "f")
            l.ell(27.6, 24.6, r * 0.5, r * 0.5, "w")
            over(out, l.low(False))
        frames.append(img(shift(out, d * 2 - 1, 0) if warn else out))
    return frames


def night(f, mood):
    """夜の大ドラゴン。主人公と同じ形を大きく立派にする。mood は calm / warn / happy。128×104"""
    W, H = 128, 104
    cx = W / 2
    d = f % 2
    out = blank(W, H)
    # 尾。先は星の形
    l = L(W, H)
    sway = 5 if d else -5
    tail = [(cx + math.sin(i / 12 * 3) * sway, 78 + i * 1.35, 8 * (1 - i / 12) + 1.6) for i in range(13)]
    for x, y, r in tail:
        l.ell(x, y, r, r, "1")
    x, y, _ = tail[-1]
    l.poly([(x + math.sin(i * math.pi / 5) * (7.4 if i % 2 == 0 else 3.2), y + 1.4 - math.cos(i * math.pi / 5) * (7.4 if i % 2 == 0 else 3.2)) for i in range(10)], "y")
    over(out, l.low())
    # 羽
    if mood == "warn":
        S, w = (74, 50), (90, 14)
        T = [(119, 3), (126, 27), (117, 47), (99, 58)]
    elif d:
        S, w = (74, 48), (94, 34)
        T = [(122, 44), (121, 66), (106, 79), (88, 76)]
    else:
        S, w = (74, 50), (92, 21)
        T = [(122, 14), (126, 38), (114, 57), (96, 65)]
    R = (76, 66)

    def dip(a, b, k):
        return ((a[0] + b[0]) / 2 * (1 - k) + w[0] * k, (a[1] + b[1]) / 2 * (1 - k) + w[1] * k)

    l = L(W, H)
    fold = [S, w]
    for i, t in enumerate(T):
        fold += [t, dip(t, T[i + 1] if i < 3 else R, 0.26)]
    l.poly(fold + [R], "v", True)
    l.poly([S, w, dip(T[1], T[2], 0.4), T[2], dip(T[2], T[3], 0.26), T[3], dip(T[3], R, 0.26), R], "u", True)
    for t in T:
        l.line(w, t, 2, "1", True)
    l.line(S, w, 4.6, "1", True)
    l.line((S[0], S[1] - 1), (w[0], w[1] - 0.6), 1.4, "2", True)
    # 羽の膜の、小さな星
    for a, b, k in ((0, 1, 0.42), (1, 2, 0.5), (2, 3, 0.45)):
        x, y = dip(T[a], T[b], k)
        l.poly([(x, y - 2.6), (x + 0.9, y - 0.9), (x + 2.6, y), (x + 0.9, y + 0.9), (x, y + 2.6), (x - 0.9, y + 0.9), (x - 2.6, y), (x - 0.9, y - 0.9)], "g", True)
    over(out, l.low())
    l = L(W, H)
    l.poly([(w[0] - 2, w[1] + 1), (w[0] + 1, w[1] - 8), (w[0] + 3, w[1] + 1)], "h", True)
    over(out, l.low())
    # 足
    l = L(W, H)
    l.ell(80, 82, 7, 7.6, "1", True)
    for x in (76, 80, 84):
        l.poly([(x - 1.6, 86), (x + 1.6, 86), (x, 91)], "h", True)
    over(out, l.low())
    # 体。おなかは月の色
    l = L(W, H)
    l.ell(cx, 65, 18.4, 22, "3")
    l.ell(cx - 0.8, 63.6, 17, 20.6, "1")
    l.ell(cx, 67, 11.4, 17, "b")
    for i in range(5):
        l.line((cx - 8, 57 + i * 5), (cx + 8, 57 + i * 5), 0.9, "B")
    over(out, l.low())
    # 腕
    l = L(W, H)
    l.line((80, 58), (77, 68), 6, "1", True)
    for x in (73.6, 76.6, 79.6):
        l.poly([(x - 1.2, 70), (x + 1.2, 70), (x, 74)], "h", True)
    over(out, l.low())
    hy = 34
    # 角。大きく 2 段に曲がる
    l = L(W, H)
    l.poly([(70, 20), (79, 23), (87, 14), (88, 1), (81, 9), (74, 13)], "h", True)
    l.line((77, 19), (83, 12.6), 1.2, "H", True)
    over(out, l.low())
    # 耳のひれ
    l = L(W, H)
    l.poly([(80, 30), (97, 23), (92, 32), (96, 40), (88, 40), (88, 46), (78, 42)], "v", True)
    l.line((82, 33), (92, 27), 1.2, "V", True)
    l.line((82, 37), (91, 37.6), 1.2, "V", True)
    over(out, l.low())
    l = L(W, H)
    l.poly([(58, 19), (64, 8), (70, 19)], "g")
    over(out, l.low())
    # 頭
    l = L(W, H)
    l.ell(cx, hy, 20.4, 18, "3")
    l.ell(cx - 0.6, hy - 0.8, 19.2, 16.8, "1")
    l.ell(cx - 8, hy - 10.4, 6, 3, "2")
    l.ell(cx, hy + 9, 14, 8.4, "2")
    over(out, l.low())
    l = L(W, H)
    # ひたいの星
    l.poly([(cx + math.sin(i * math.pi / 5) * (4 if i % 2 == 0 else 1.7), 23.6 - math.cos(i * math.pi / 5) * (4 if i % 2 == 0 else 1.7)) for i in range(10)], "y")
    if mood == "happy":
        # 笑った目。上に丸い弓の形
        for a, b in (((68, 34.4), (70.4, 31)), ((70.4, 31), (74.6, 31)), ((74.6, 31), (77, 34.4))):
            l.line(a, b, 2, "k", True)
        l.ell(79, 38.6, 3, 1.8, "p", True)
        l.poly([(56, 42.6), (72, 42.6), (69.4, 48), (64, 50.4), (58.6, 48)], "k")
        l.ell(64, 48, 4.4, 1.9, "r")
        l.poly([(57.6, 42.6), (61, 42.6), (59.4, 45.6)], "w", True)
    else:
        l.ell(72.4, 31.6, 4.6, 5, "y", True)
        l.ell(71.4, 32.4, 1.7 if mood == "warn" else 2.4, 3 if mood == "warn" else 3.6, "k", True)
        if mood == "calm":
            l.ell(73, 30.2, 1.1, 1.2, "w", True)
        l.poly([(65.6, 28), (78, 22.4), (79, 26), (67, 31)], "3", True)
        if mood == "warn":
            r = 6.4 + d
            l.ell(64, 46, 9, 6.4, "k")
            l.ell(64, 46.6, r, r * 0.68, "r")
            l.ell(64, 46.6, r * 0.72, r * 0.5, "m")
            l.ell(64, 46.6, r * 0.4, r * 0.3, "w")
        else:
            l.line((55, 44), (64, 46.4), 1.5, "k", True)
        top = 41.4 if mood == "warn" else 44.6
        l.poly([(67.6, top), (71.4, top - 0.6), (69.8, top + 4.6)], "w", True)
    l.ell(67.4, 37.6, 1.2, 0.9, "k", True)
    over(out, l.low(False))
    edge(out, "S")
    return shift(out, d * 2 - 1, 0) if mood == "warn" else out


def flame():
    """大ドラゴンの太い炎。縦に 6 枚つなぐと、画面いっぱいになる。100×71"""
    frames = []
    for f in range(2):
        l = L(100, 71)
        turn = f * 71 / 2

        def side(half, sway, waves, phase):
            right, left = [], []
            for y in range(-2, 74):
                a = math.tau * (y + turn) / 71
                right.append((50 + half + sway * math.sin(a * waves + phase), y))
                left.append((50 - half - sway * math.sin(a * waves + phase + 1.9), y))
            return right + left[::-1]

        for half, sway, waves, phase, c in (
            (47, 2.6, 3, 0, "d"),
            (42, 3.4, 3, 0.7, "r"),
            (34, 4.4, 2, 1.8, "M"),
            (26, 4.6, 2, 3, "m"),
            (17, 4, 2, 4, "y"),
            (8, 3, 1, 5, "h"),
        ):
            l.poly(side(half, sway, waves, phase), c)
        # 上へとがる、小さな舌
        for x, y, r, c in ((14, 16, 5, "m"), (84, 40, 5, "m"), (24, 52, 4, "y"), (76, 10, 4, "y"), (90, 62, 3, "M"), (8, 44, 3, "M")):
            y = (y + turn) % 71
            for dy in (-71, 0, 71):
                l.poly([(x, y + dy - r * 2.2), (x + r, y + dy), (x, y + dy + r), (x - r, y + dy)], c)
        frames.append(img(l.low(False)))
    return frames


# ---- 背景 ----


def twinkle(g, x, y, r, c, core):
    """十字に光る星"""
    for i in range(-r, r + 1):
        g.dot(x + i, y, c)
        g.dot(x, y + i, c)
    g.dot(x, y, core)


def star_far():
    """こん色の夜空と、ななめに流れる天の川"""
    rnd = random.Random(51)
    g = Ground(rgb("#2b2f63"))
    for _ in range(30):
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(26, 58)
        g.disc(x, y, r, rgb("#2f346b"), rnd.uniform(12, 24))
    # 天の川。上下でつながるように、横ゆれは 1 周期
    river = [(120 + 62 * math.sin(math.tau * i / 60), i * H / 60) for i in range(60)]
    for size, c in ((40, "#353a76"), (27, "#3d4083"), (15, "#474a90")):
        for x, y in river:
            g.disc(x + rnd.uniform(-9, 9), y, size * rnd.uniform(0.6, 1), rgb(c), size * rnd.uniform(0.4, 0.7))
    for _ in range(330):
        x, y = rnd.uniform(0, W), rnd.uniform(0, H)
        g.dot(x, y, rgb(rnd.choice(("#6a70b4", "#7d84c6", "#8f86c8"))))
    for _ in range(190):
        x, y = rnd.choice(river)
        g.dot(x + rnd.gauss(0, 17), y + rnd.uniform(-5, 5), rgb(rnd.choice(("#8a90d0", "#a6a8dc"))))
    for _ in range(20):
        twinkle(g, int(rnd.uniform(4, W - 4)), int(rnd.uniform(0, H)), rnd.choice((1, 1, 2)), rgb("#7a80c2"), rgb("#d6d8f4"))
    return [g.im]


def star_near():
    """左右の端にだけ見える、手前の夜の雲。まん中は透明"""
    rnd = random.Random(15)
    g = Ground((0, 0, 0, 0))
    tones = [rgb(c) for c in ("#3b3474", "#4d4590", "#6158a6")]
    for side in (0, 1):
        y = rnd.uniform(20, 60)
        while y < H - 20:
            r = rnd.uniform(16, 24)
            x = rnd.uniform(-13, -7)
            bank(g, rnd, x if side == 0 else W - x, y, r, tones)
            y += rnd.uniform(62, 108)
    return [g.im]


STAR = {
    "swallow": swallow,
    "dark-dragon": dark_dragon,
    "night-dragon": lambda: [img(night(f, "warn" if f >= 2 else "calm")) for f in range(4)],
    "night-dragon-happy": lambda: [img(night(f, "happy")) for f in range(2)],
    "flame": flame,
    "star-far": star_far,
    "star-near": star_near,
}
