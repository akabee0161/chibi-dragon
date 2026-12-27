"""仲間 3 匹と、その弾。back はうしろ姿（目・鼻・口を描かない）、front は正面"""

from kit import blank, dots
from pixel import L, img, over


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


def sheep(view):
    """ひつじ。もこもこの毛に、短い羽。24×24"""
    frames = []
    for f in range(2):
        W = H = 24
        out = blank(W, H)
        l = L(W, H)
        # 羽
        if f == 0:
            l.poly([(15, 13), (19, 7), (23, 6.5), (22.4, 11), (18, 15)], "c", True)
        else:
            l.poly([(15, 13), (20, 12.5), (23, 15.5), (20.5, 18), (16, 17)], "c", True)
        over(out, l.low())
        # 足
        l = L(W, H)
        l.line((14.6, 19), (14.8 + f * 0.6, 22), 2, "X", True)
        over(out, l.low())
        # 体の毛
        l = L(W, H)
        for x, y, r in ((12, 15, 6), (7.6, 13.4, 3.2), (16.4, 13.4, 3.2), (8.4, 18, 3), (15.6, 18, 3)):
            l.ell(x, y, r, r, "E")
        for x, y, r in ((11.6, 14, 5.4), (7.4, 12.8, 2.6), (15.8, 12.8, 2.6), (8.6, 17, 2.2)):
            l.ell(x, y, r, r, "e")
        over(out, l.low())
        # 耳と頭
        l = L(W, H)
        l.ell(18, 8.4, 2.8, 1.5, "B", True)
        over(out, l.low())
        l = L(W, H)
        if view == "front":
            l.ell(12, 8.4, 4.6, 4.8, "b")
            for x, y, r in ((12, 3.6, 2.7), (8.8, 4.8, 2.2), (15.2, 4.8, 2.2)):
                l.ell(x, y, r, r, "e")
        else:
            for x, y, r in ((12, 7.6, 4.8), (8.8, 5.4, 2.6), (15.2, 5.4, 2.6), (12, 3.8, 2.6)):
                l.ell(x, y, r, r, "E")
            for x, y, r in ((11.6, 7, 4.2), (8.8, 5, 2), (14.6, 5, 2), (11.6, 3.6, 2)):
                l.ell(x, y, r, r, "e")
        over(out, l.low())
        if view == "front":
            dots(out, ((9, 8), (9, 9)), "k")
            dots(out, ((8, 10),), "p")
            dots(out, ((11, 11),), "d")
        else:
            # 毛のうずと、しっぽ
            dots(out, ((10, 6), (9, 7), (9, 8), (8, 13), (7, 14), (10, 15)), "E")
            l = L(W, H)
            l.ell(12, 18.4, 2, 2, "w")
            over(out, l.low())
        frames.append(img(out))
    return frames


def squirrel(view):
    """かみなりリス。茶色の体に大きなしっぽ。しっぽの先に青白い火花。24×28"""
    frames = []
    for f in range(2):
        W, H = 24, 28
        out = blank(W, H)
        sway = 0.7 if f else -0.7

        def tail():
            l = L(W, H)
            # 付け根は細く、先ほどふくらんで、横へ巻く
            l.ell(12, 23, 2.4, 2.6, "Q")
            l.ell(13 + sway * 0.5, 19.4, 3.8, 3.8, "Q")
            l.ell(14 + sway, 14.6, 5.6, 5.2, "Q")
            l.ell(18 + sway, 12.4, 3.4, 3.4, "Q")
            l.ell(13.4 + sway, 14, 4, 3.6, "j")
            l.ell(17.6 + sway, 12, 2, 2, "j")
            l.ell(12.8 + sway, 13.2, 2.2, 1.8, "h")
            l.line((12.4, 22.4), (13 + sway * 0.6, 18.6), 1.6, "j")
            over(out, l.low())

        def body():
            l = L(W, H)
            # 腕を左右に広げて飛ぶ
            l.line((15, 14.6), (20.4, 12.4 + f * 3), 2.6, "q", True)
            l.line((14, 21), (16.4, 25 - f), 2.6, "q", True)
            over(out, l.low())
            l = L(W, H)
            l.ell(12, 17, 4.8, 5.6, "q")
            if view == "front":
                l.ell(12, 18, 3, 4.2, "j")
            over(out, l.low())

        def head():
            l = L(W, H)
            l.poly([(13.6, 5), (17.4, 0.8), (18.2, 6.6)], "q", True)
            over(out, l.low())
            l = L(W, H)
            l.ell(12, 7.8, 5.8, 4.8, "Q")
            l.ell(11.6, 7.2, 5.2, 4.2, "q")
            if view == "front":
                l.ell(14, 9.6, 2.6, 2.2, "j", True)
            over(out, l.low())

        if view == "front":
            l = L(W, H)
            l.ell(19 + sway, 14.6, 3.8, 6, "Q")
            l.ell(19 + sway, 14, 2.6, 4.6, "j")
            l.ell(17.4 + sway, 20, 3.4, 4, "Q")
            over(out, l.low())
            body()
            head()
            dots(out, ((8, 7), (8, 8)), "k")
            out[9][11] = out[9][12] = "k"
            spark = ((20, 5), (21, 6), (22, 5), (21, 4)) if f else ((21, 6), (22, 7), (20, 7), (21, 8))
        else:
            body()
            head()
            tail()
            spark = ((4, 11), (3, 13), (20, 17)) if f else ((19, 11), (20, 13), (3, 17))
        for i, (x, y) in enumerate(spark):
            out[y][x] = "S" if i % 2 else "w"
            if view == "back":
                out[y - 1][x] = "s"
        frames.append(img(out))
    return frames


def feather():
    """ことりが撃つ羽。8×10"""
    l = L(8, 10)
    l.poly([(4, 1), (6.6, 4), (5.8, 7.4), (4, 9), (2.2, 7.4), (1.4, 4)], "S")
    l.line((4, 2.6), (4, 8.4), 1, "w")
    out = l.low()
    return [img([["t" if c == "o" else c for c in row] for row in out])]


def wool():
    """ひつじが撃つ毛玉。10×10"""
    l = L(10, 10)
    for x, y in ((3.4, 3.4), (6.6, 3.4), (3.4, 6.6), (6.6, 6.6)):
        l.ell(x, y, 2.3, 2.3, "e")
    l.ell(6.4, 6.6, 1.4, 1.2, "E")
    l.ell(4.2, 4, 1.1, 1.1, "w")
    out = l.low()
    return [img([["Q" if c == "o" else c for c in row] for row in out])]


def spark():
    """リスが撃つ、青白い火花。10×10"""
    frames = []
    for f in range(2):
        l = L(10, 10)
        a, b = (4.2, 1.3) if f == 0 else (3.2, 3.2)
        l.poly([(5, 5 - a), (6.2, 5), (5, 5 + a), (3.8, 5)], "S")
        l.poly([(5 - a, 5), (5, 3.8), (5 + a, 5), (5, 6.2)], "S")
        l.poly([(5 - b, 5 - b), (5 + 0.8, 5 - 0.8), (5 + b, 5 + b), (5 - 0.8, 5 + 0.8)], "S")
        l.ell(5, 5, 1.7, 1.7, "w")
        out = l.low()
        frames.append(img([["t" if c == "o" else c for c in row] for row in out]))
    return frames


FRIENDS = {
    "bird-back": lambda: bird("back"),
    "bird-front": lambda: bird("front"),
    "feather": feather,
    "sheep-back": lambda: sheep("back"),
    "sheep-front": lambda: sheep("front"),
    "squirrel-back": lambda: squirrel("back"),
    "squirrel-front": lambda: squirrel("front"),
    "wool": wool,
    "spark": spark,
}
