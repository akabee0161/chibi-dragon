"""ステージ 4（雪山）の敵・氷・背景。どの関数もコマの一覧を返す"""

import random

from kit import H, W, Ground, blank, dots, rgb, shift
from pixel import L, img, over


def puff(out, cx, cy, r, f, warn=False):
    """シマエナガ 1 羽。白くて丸い体、小さな黒い目とくちばし、黒い羽と長い尾。r は体の半径"""
    W, H = len(out[0]), len(out)
    k = r / 9

    def layer(draw, outline=True):
        l = L(W, H)
        draw(l)
        over(out, l.low(outline))

    def both(l, pts, c):
        l.poly([(cx + x * k, cy + y * k) for x, y in pts], c)
        l.poly([(cx - x * k, cy + y * k) for x, y in pts], c)

    # 長い尾。右上へのびる
    layer(lambda l: (
        l.poly([(cx + x * k, cy + y * k) for x, y in ((2, -5), (6, -11.6), (8.2, -12.2), (8.6, -10), (5.4, -3))], "X"),
        l.line((cx + 5.4 * k, cy - 7 * k), (cx + 7.6 * k, cy - 11 * k), 0.8 * k, "w"),
    ))
    # 羽
    up = [(6, -1), (10, -5.4), (13.4, -7.6), (13, -4.6), (13.6, -3.4), (12.2, -1.4), (12.4, 0.2), (10.4, 1.4), (7, 4)]
    down = [(6, -2), (10, -0.4), (13.4, 3), (12, 3.8), (12.4, 5.6), (10.6, 5.8), (10.4, 7.6), (8.4, 6.6), (6, 5)]
    wing = down if f else up
    tips = [(12, -4.9), (11.4, -1.6)] if not f else [(11.6, 3.2), (9.6, 5.8)]

    def feathers(l):
        both(l, wing, "x")
        both(l, [(6 + (x - 6) * 0.62, 1 + (y - 1) * 0.62) for x, y in wing], "j")
        for m in (-1, 1):
            for x, y in tips:
                l.line((cx + m * 8 * k, cy + (y * 0.4 + 0.6) * k), (cx + m * x * k, cy + y * k), 0.8 * k, "w")

    layer(feathers)
    # 体。左上が白く、右下がうす青
    layer(lambda l: (
        l.ell(cx, cy, r, r * 0.92, "C"),
        l.ell(cx - 0.4 * k, cy - 0.7 * k, r * 0.93, r * 0.84, "c"),
        l.ell(cx - 0.9 * k, cy - 1.4 * k, r * 0.82, r * 0.7, "w"),
    ))


def longtail():
    """シマエナガ。22×20"""
    frames = []
    for f in range(2):
        out = blank(22, 20)
        puff(out, 11, 12, 7, f)
        dots(out, ((7, 11), (7, 12), (10, 12), (10, 13)), "k")
        dots(out, ((6, 13),), "p")
        frames.append(img(out))
    return frames


def longtail_pair():
    """2 羽がほおをくっつけている。34×24"""
    frames = []
    for f in range(2):
        out = blank(34, 24)
        puff(out, 23, 13.4, 7.2, f)
        # 左の 1 羽は、尾が左へ出るように裏返して重ねる
        left = blank(34, 24)
        puff(left, 23, 15, 7.2, f)
        over(out, [row[::-1] for row in left])
        for a, b, y in ((7, 14, 14), (20, 26, 12)):
            for x in (a, b):
                out[y][x] = out[y + 1][x] = "k"
            mid = (a + b) // 2
            for x in (mid, mid + 1):
                out[y + 1][x] = out[y + 2][x] = "k"
            out[y + 2][a - 1] = out[y + 2][b + 1] = "p"
        frames.append(img(out))
    return frames


def round_boss(W, H, r):
    """大きなシマエナガ。0・1 はふつう、2・3 は羽を上げ、くちばしを開けて合図"""
    frames = []
    for f in range(4):
        warn = f >= 2
        d = f % 2
        out = blank(W, H)
        cx, cy = W / 2, H * 0.57
        k = r / 9
        puff(out, cx, cy, r, 0 if warn else d)
        l = L(W, H)
        # 頭の両わきの、黒っぽい筋
        l.poly([(cx + 2.6 * k, cy - 7.8 * k), (cx + 6 * k, cy - 5.6 * k), (cx + 7 * k, cy - 3 * k), (cx + 4.8 * k, cy - 4.8 * k)], "x", True)
        l.ell(cx + 3.7 * k, cy - 1.2 * k, 1.15 * k, (1 if warn else 1.35) * k, "k", True)
        l.line((cx + 1.9 * k, cy - 3.4 * k), (cx + 5.2 * k, cy - 4.8 * k), 0.6 * k, "k", True)
        l.ell(cx + 5.6 * k, cy + 1.4 * k, 1.1 * k, 0.7 * k, "a" if warn else "p", True)
        if warn:
            l.poly([(cx - 1.7 * k, cy), (cx + 1.7 * k, cy), (cx, cy - 1.4 * k)], "k")
            l.ell(cx, cy + 1.1 * k, 1.5 * k, 1.4 * k, "k")
            l.ell(cx, cy + 1.5 * k, 0.9 * k, 0.7 * k, "r")
        else:
            l.poly([(cx - 1.4 * k, cy - 0.3 * k), (cx + 1.4 * k, cy - 0.3 * k), (cx, cy + 1.7 * k)], "k")
        # 胸の、ふわふわの毛
        for x, y in ((-3, 4.6), (0, 5.8), (3, 4.6)):
            l.line((cx + (x - 0.9) * k, cy + y * k), (cx + x * k, cy + (y + 0.7) * k), 0.34 * k, "C")
            l.line((cx + x * k, cy + (y + 0.7) * k), (cx + (x + 0.9) * k, cy + y * k), 0.34 * k, "C")
        if k > 2:
            for m in (-1, 1):
                l.ell(cx + m * 3.7 * k - 0.4 * k, cy - 1.9 * k, 0.4 * k, 0.4 * k, "w")
        over(out, l.low(False))
        frames.append(img(shift(out, d * 2 - 1, 0) if warn else out))
    return frames


def ice_eagle():
    """ボス。氷の大ワシ。0・1 は羽ばたき、2・3 は羽を高く上げて口を開ける合図。104×80"""
    up = [(60, 42), (68, 26), (80, 15), (92, 10), (101, 11), (97, 18), (102, 22), (95, 28), (99, 34), (90, 38), (92, 45), (82, 47), (66, 54)]
    high = [(60, 42), (66, 20), (75, 7), (86, 2), (97, 1), (93, 9), (100, 11), (93, 18), (99, 23), (90, 29), (94, 36), (83, 43), (66, 54)]
    down = [(60, 36), (72, 31), (86, 33), (97, 41), (102, 51), (94, 50), (95, 59), (86, 56), (85, 65), (77, 60), (73, 67), (68, 60), (62, 56)]
    frames = []
    for f in range(4):
        W, H = 104, 80
        warn = f >= 2
        d = f % 2
        wing = high if warn else (down if d else up)
        out = blank(W, H)
        # 尾羽。とがった氷
        l = L(W, H)
        l.poly([(52, 56), (62, 62), (63, 74), (58, 71), (55, 79), (52, 73)], "S", True)
        l.line((55, 62), (55, 74), 1.2, "s", True)
        over(out, l.low())
        # 羽。先が氷のつららのようにとがる
        l = L(W, H)
        l.poly(wing, "S", True)
        l.poly([(60 + (x - 60) * 0.8, 44 + (y - 44) * 0.82) for x, y in wing], "s", True)
        l.poly([(60 + (x - 60) * 0.52, 44 + (y - 44) * 0.6) for x, y in wing], "t", True)
        for x, y in wing[4:11:2]:
            l.line((64 + (x - 64) * 0.55, 45 + (y - 45) * 0.6), (64 + (x - 64) * 0.96, 45 + (y - 45) * 0.96), 1.3, "w", True)
        over(out, l.low())
        # 足とつめ
        l = L(W, H)
        for x in (57, 61, 65):
            l.line((61, 65), (x, 71), 2.6, "m", True)
        over(out, l.low())
        l = L(W, H)
        for x in (56.6, 61, 65.4):
            l.poly([(x - 1.4, 71), (x + 1.4, 71), (x, 76)], "k", True)
        over(out, l.low(False))
        # 体。胸に白い羽が重なる
        l = L(W, H)
        l.ell(52, 50, 15.4, 18, "3")
        l.ell(51.4, 48.6, 14, 16.4, "t")
        l.poly([(41, 38), (63, 38), (61, 45), (58, 43), (55.6, 50), (52, 46), (48.4, 50), (46, 43), (43, 45)], "w")
        for row, xs in ((54, (46, 52, 58)), (59.6, (49, 55))):
            for x in xs:
                l.poly([(x - 2.4, row - 1.6), (x + 2.4, row - 1.6), (x, row + 2.4)], "S")
        over(out, l.low())
        # 頭。後ろへとがった飾り羽
        l = L(W, H)
        l.poly([(56, 12), (66, 6), (64, 13), (70, 14), (65, 20), (69, 25), (62, 29)], "S", True)
        l.poly([(47, 12), (49, 3), (52, 8), (55, 3), (57, 12)], "S")
        over(out, l.low())
        l = L(W, H)
        l.ell(52, 24, 14, 13.4, "C")
        l.ell(51.4, 23, 13, 12.2, "w")
        over(out, l.low())
        # 目。するどいまゆ
        l = L(W, H)
        l.ell(58, 22.4, 3.2, 3.2, "y", True)
        l.ell(57.4, 22.8, 1.5, 1.3 if warn else 2, "k", True)
        l.poly([(52.8, 21), (63.6, 15.4), (64, 18.6), (53.6, 23)], "3", True)
        over(out, l.low(False))
        # かぎの形のくちばし
        l = L(W, H)
        if warn:
            l.poly([(45, 26), (59, 26), (57.4, 31), (52, 34), (46.6, 31)], "m")
            l.poly([(47, 32), (57, 32), (52, 41)], "M")
            l.poly([(47.4, 30.6), (56.6, 30.6), (54.4, 36), (49.6, 36)], "d")
        else:
            l.poly([(45, 26), (59, 26), (57, 33), (53, 38), (52, 41), (49.6, 37), (46.6, 32)], "m")
            l.poly([(46.6, 27), (52, 27), (50, 34)], "g")
        over(out, l.low())
        dots(out, ((49, 28),), "Q")
        if warn:
            # まわりに散る雪のつぶ
            for x, y in ((74, 54), (82, 58), (78, 64)) if d else ((76, 58), (84, 53), (72, 65)):
                dots(out, ((x, y), (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)), "w")
        frames.append(img(shift(out, d * 2 - 1, 0) if warn else out))
    return frames


def ice():
    """氷の壁 1 つ分。2 コマ目は、ひびが入る。40×32"""
    frames = []
    for f in range(2):
        W, H = 40, 32
        l = L(W, H)
        l.poly([(4, 1), (36, 1), (39, 5), (39, 27), (35, 31), (5, 31), (1, 27), (1, 5)], "s")
        l.poly([(4, 1), (36, 1), (32, 7), (8, 7)], "w")
        l.poly([(1, 5), (4, 1), (8, 7), (8, 25), (4, 30), (1, 27)], "S")
        l.poly([(8, 7), (32, 7), (32, 25), (8, 25)], "S")
        l.poly([(8, 7), (24, 7), (8, 22)], "c")
        l.poly([(26, 10), (30, 10), (16, 24), (12, 24)], "c")
        l.poly([(8, 25), (32, 25), (36, 31), (4, 31)], "t")
        if f:
            for a, b in (((20, 1), (17, 8)), ((17, 8), (23, 14)), ((23, 14), (18, 21)), ((18, 21), (22, 31)),
                         ((23, 14), (33, 11)), ((33, 11), (39, 14)), ((18, 21), (9, 19)), ((9, 19), (1, 23))):
                l.line(a, b, 1.5, "3")
        out = l.low()
        # 縁は濃い青。雪の背景に沈ませない
        for y in range(H):
            for x in range(W):
                if out[y][x] == "o" or (out[y][x] and (x in (0, W - 1) or y in (0, H - 1))):
                    out[y][x] = "3"
        frames.append(img(out))
    return frames


# ---- 背景 ----


def shape(g, pts, c):
    """上下でつながるように描く多角形"""
    for dy in (-H, 0, H):
        g.d.polygon([(x, y + dy) for x, y in pts], fill=c)


def peak(g, rnd, x, y, w, h, tones):
    """雪をかぶった山。左の面が明るい"""
    shade, rock, snow, lit = tones
    top = (x + rnd.uniform(-0.1, 0.1) * w, y - h)
    a, b, m = (x - w / 2, y), (x + w / 2, y), (x + w * 0.08, y + h * 0.06)
    shape(g, [a, top, m], rock)
    shape(g, [b, top, m], shade)

    def at(p, k):
        return (top[0] + (p[0] - top[0]) * k, top[1] + (p[1] - top[1]) * k)

    shape(g, [top, at(a, 0.62), at((x - w * 0.24, y), 0.48), at((x - w * 0.1, y), 0.72), at(m, 0.55)], lit)
    shape(g, [top, at(m, 0.55), at((x + w * 0.2, y), 0.74), at((x + w * 0.32, y), 0.46), at(b, 0.6)], snow)


def fir(g, x, y, s, tones):
    """雪をのせたモミの木"""
    dark, green, snow = tones
    for i in range(3):
        half, top = s * (0.3 + 0.14 * i), y - s * (1.25 - 0.38 * i)
        low = top + s * 0.56
        shape(g, [(x - half, low), (x, top), (x + half, low)], green)
        shape(g, [(x + half, low), (x, top), (x + half * 0.1, low)], dark)
        shape(g, [(x - half * 0.7, top + s * 0.4), (x, top), (x + half * 0.6, top + s * 0.34), (x, top + s * 0.28)], snow)


def snow_far():
    """青みのある灰色の雪原と山。白い鳥と氷が沈まない暗さにする"""
    rnd = random.Random(41)
    g = Ground(rgb("#7f94b4"))
    for _ in range(46):
        g.disc(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(16, 44), rgb("#879cba"), rnd.uniform(5, 13))
    tones = [rgb(c) for c in ("#6b7fa2", "#7488a9", "#8fa3c0", "#9bafc9")]
    items = []
    for i in range(9):
        x = (50, 178, 112)[i % 3] + rnd.uniform(-26, 26)
        items.append((i * H / 9 + rnd.uniform(-6, 6), "peak", x, rnd.uniform(62, 92)))
    for _ in range(34):
        items.append((rnd.uniform(0, H), "fir", rnd.uniform(6, W - 6), rnd.uniform(8, 13)))
    trees = [rgb(c) for c in ("#5d7690", "#67829a", "#96abc4")]
    for y, kind, x, size in sorted(items):
        if kind == "peak":
            peak(g, rnd, x, y, size, size * 0.62, tones)
        else:
            fir(g, x, y, size, trees)
    for _ in range(90):
        g.dot(rnd.uniform(0, W), rnd.uniform(0, H), rgb("#b2c2d8"))
    return [g.im]


def snow_near():
    """左右の端にだけ見える、手前のモミの木。まん中は透明"""
    rnd = random.Random(14)
    g = Ground((0, 0, 0, 0))
    tones = [rgb(c) for c in ("#3f5a74", "#4c6a84", "#a3b6cc")]
    for side in (0, 1):
        y = rnd.uniform(60, 80)
        while y < H - 6:
            s = rnd.uniform(34, 46)
            x = rnd.uniform(-9, -2)
            fir(g, x if side == 0 else W - x, y, s, tones)
            y += rnd.uniform(58, 100)
    return [g.im]


SNOW = {
    "longtail": longtail,
    "longtail-pair": longtail_pair,
    "big-longtail": lambda: round_boss(64, 56, 20.4),
    "mid-longtail": lambda: round_boss(44, 38, 13.8),
    "ice-eagle": ice_eagle,
    "ice": ice,
    "snow-far": snow_far,
    "snow-near": snow_near,
}
