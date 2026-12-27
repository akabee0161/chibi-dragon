"""仲間 5 匹と、その弾。back はうしろ姿（目・鼻・口を描かない）、front は正面"""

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


def ladybug(view):
    """テントウムシ。赤い殻を開き、白い羽をふるわせる。24×24"""
    frames = []
    for f in range(2):
        W = H = 24
        out = blank(W, H)
        l = L(W, H)
        if f == 0:
            l.poly([(14, 10), (20, 6), (23.2, 8.4), (22, 13), (16, 15)], "c", True)
        else:
            l.poly([(14, 11), (20, 13), (23, 17.4), (20, 20.4), (15, 16)], "c", True)
        over(out, l.low())
        l = L(W, H)
        l.line((13, 4), (15.4, 1), 1, "k", True)
        over(out, l.low(False))
        if view == "back":
            l = L(W, H)
            l.ell(12, 14, 3.4, 6.6, "X")
            over(out, l.low())
            # 頭
            l = L(W, H)
            l.ell(12, 6.4, 4, 3.2, "X")
            l.ell(14.4, 6.6, 1.3, 1.3, "w", True)
            over(out, l.low())
            # 左右に開いた殻
            l = L(W, H)
            l.poly([(12.4, 8), (16.4, 7.4), (20, 11), (20.4, 16.4), (18, 20.4), (15.4, 19), (13.8, 13)], "r", True)
            over(out, l.low())
            dots(out, ((6, 11), (7, 11), (6, 12), (7, 12), (5, 16), (6, 16), (5, 17), (6, 17)), "k")
            dots(out, ((8, 9), (7, 9)), "R", False)
        else:
            l = L(W, H)
            l.line((14.6, 19), (16, 22), 1.6, "X", True)
            l.ell(12, 14, 8, 7.4, "d")
            l.ell(11.8, 13.4, 7.4, 6.6, "r")
            over(out, l.low())
            for y in range(10, 21):
                out[y][11] = out[y][12] = "k"
            dots(out, ((6, 12), (7, 12), (6, 13), (7, 13), (8, 16), (9, 16), (8, 17), (9, 17), (5, 16)), "k")
            l = L(W, H)
            l.ell(12, 6.8, 5, 4.2, "X")
            l.ell(14.2, 6.8, 2, 2.2, "w", True)
            over(out, l.low())
            dots(out, ((10, 7), (10, 8)), "k")
            dots(out, ((7, 9),), "p")
        frames.append(img(out))
    return frames


def firefly(view):
    """ホタル。細長い体で、おしりが大きく光る。24×28"""
    frames = []
    for f in range(2):
        W, H = 24, 28
        out = blank(W, H)
        l = L(W, H)
        if f == 0:
            l.poly([(13, 12), (18, 5), (22.6, 5), (22.4, 10), (17, 15)], "c", True)
        else:
            l.poly([(13, 12), (20, 11.4), (23, 15), (20, 18), (14, 16)], "c", True)
        over(out, l.low())
        # 光るおしり
        l = L(W, H)
        l.ell(12, 21.4, 5 + f * 0.6, 5 + f * 0.5, "I")
        l.ell(12, 21.2, 4.2 + f * 0.5, 4 + f * 0.5, "i")
        l.ell(11.4, 20.6, 2.2, 2, "w")
        over(out, l.low())
        l = L(W, H)
        l.line((13, 4.6), (17, 0.8), 1, "j", True)
        over(out, l.low())
        l = L(W, H)
        if view == "back":
            l.poly([(12, 9), (16, 10), (16.6, 16), (13.8, 20), (12, 18.6)], "q", True)
            l.line((12, 10), (12, 18), 0.9, "Q")
            l.line((14.6, 11), (14.8, 16), 0.9, "j", True)
            over(out, l.low())
            l = L(W, H)
            l.ell(12, 7.6, 4.8, 3.8, "a")
            l.ell(12, 5, 2.8, 1.9, "X")
            l.line((12, 7), (12, 10.4), 1.4, "A")
            over(out, l.low())
        else:
            l.ell(12, 14.6, 4, 4.8, "q")
            l.ell(12, 15, 2.4, 3.6, "j")
            over(out, l.low())
            l = L(W, H)
            l.ell(12, 7.8, 5.6, 4.8, "a")
            l.ell(12, 8.6, 4.4, 3.6, "b")
            over(out, l.low())
            dots(out, ((10, 8), (10, 9)), "k")
            dots(out, ((8, 10),), "p")
            out[11][11] = out[11][12] = "d"
        frames.append(img(out))
    return frames


def feather():
    """ことりが撃つ羽。8×10"""
    l = L(8, 10)
    l.poly([(4, 1), (6.6, 4), (5.8, 7.4), (4, 9), (2.2, 7.4), (1.4, 4)], "S")
    l.line((4, 2.6), (4, 8.4), 1, "w")
    out = l.low()
    return [img([["t" if c == "o" else c for c in row] for row in out])]


def cloud_bit():
    """消えた雲のかけら。10×10"""
    l = L(10, 10)
    for x, y in ((3.4, 3.4), (6.6, 3.4), (3.4, 6.6), (6.6, 6.6)):
        l.ell(x, y, 2.3, 2.3, "e")
    l.ell(6.4, 6.6, 1.4, 1.2, "E")
    l.ell(4.2, 4, 1.1, 1.1, "w")
    out = l.low()
    return [img([["Q" if c == "o" else c for c in row] for row in out])]


def petal():
    """テントウムシが撃つ小さな花。10×10"""
    l = L(10, 10)
    for x, y in ((5, 2.6), (7.4, 4.4), (6.5, 7.2), (3.5, 7.2), (2.6, 4.4)):
        l.ell(x, y, 1.7, 1.7, "w")
    l.ell(5, 5, 1.6, 1.6, "y")
    return [img([["A" if c == "o" else c for c in row] for row in l.low()])]


def glow():
    """ホタルが撃つ光の玉。10×10"""
    frames = []
    for r in (3.2, 3.8):
        l = L(10, 10)
        l.ell(5, 5, r, r, "i")
        l.ell(5, 5, r * 0.5, r * 0.5, "w")
        frames.append(img([["I" if c == "o" else c for c in row] for row in l.low()]))
    return frames


def dragonfly(view):
    """トンボ。細長い体と、左右 2 枚ずつの長い羽、大きな目。28×24"""
    frames = []
    for f in range(2):
        W, H = 28, 24
        out = blank(W, H)
        l = L(W, H)
        if f == 0:
            l.poly([(15, 8.6), (21, 3.4), (26.6, 2.4), (27.2, 5.2), (22, 8.4), (15, 10.4)], "c", True)
            l.poly([(15, 10), (22, 10.4), (26, 13), (24.6, 15.6), (19.6, 14.4), (15, 12)], "c", True)
        else:
            l.poly([(15, 8.4), (22, 6.4), (27.2, 7.4), (26.8, 10.2), (21, 10.4), (15, 10.6)], "c", True)
            l.poly([(15, 10.4), (20.4, 12.6), (24, 17), (21.6, 18.8), (17.4, 16), (15, 12.6)], "c", True)
        over(out, l.low())
        dots(out, ((2, 3),) if f == 0 else ((2, 8),), "5")
        # しっぽ
        l = L(W, H)
        l.poly([(12.6, 11), (15.4, 11), (15, 23), (13, 23)], "4")
        over(out, l.low())
        for y in (15, 18, 21):
            dots(out, ((13, y),), "5")
        l = L(W, H)
        l.ell(14, 10, 2.7, 3.2, "4")
        l.ell(13.4, 9.4, 1.2, 1.6, "6")
        over(out, l.low())
        l = L(W, H)
        if view == "back":
            l.ell(14, 4.8, 3, 2.6, "5")
            l.ell(16.8, 4.2, 2.6, 2.6, "i", True)
            over(out, l.low())
            dots(out, ((10, 3),), "w")
        else:
            l.ell(14, 6, 4, 3.4, "b")
            l.ell(17.8, 4.8, 3.1, 3.4, "i", True)
            over(out, l.low())
            dots(out, ((10, 4), (10, 5), (11, 4), (11, 5)), "k")
            dots(out, ((10, 4), (16, 4)), "w", False)
            dots(out, ((13, 7),), "d")
        frames.append(img(out))
    return frames


def hummingbird(view):
    """ハチドリ。緑の体と長いくちばし、赤紫ののど、細くとがった羽。24×24"""
    frames = []
    for f in range(2):
        W = H = 24
        out = blank(W, H)
        # 二またの尾
        l = L(W, H)
        l.poly([(12, 16), (14.4, 16), (16.8, 23), (13.6, 21.6), (12, 19.4)], "D", True)
        over(out, l.low())
        l = L(W, H)
        if f == 0:
            l.poly([(14, 12.6), (16, 7), (22.6, 2.2), (22, 7.6), (18.6, 12), (15, 15)], "6", True)
            l.line((15.6, 12), (21, 5), 0.9, "4", True)
        else:
            l.poly([(14, 11.6), (19, 11), (23.6, 15.6), (19.6, 16.6), (15, 15.4)], "6", True)
            l.line((15.6, 13), (21.4, 14.8), 0.9, "4", True)
        over(out, l.low())
        if view == "back":
            l = L(W, H)
            l.poly([(11, 9), (11.2, 1), (12.8, 1), (13, 9)], "m")
            over(out, l.low())
        l = L(W, H)
        l.poly([(10, 11), (14, 11), (15.6, 15.6), (12, 20), (8.4, 15.6)], "l")
        l.ell(12, 9.4, 4.5, 3.6, "l")
        if view == "back":
            l.ell(10.8, 8.2, 1.5, 1.3, "i")
            l.line((12, 14), (12, 18), 1.1, "D")
            over(out, l.low())
            # 首の切れ目と、背中の羽の重なり
            dots(out, ((9, 12), (10, 13), (11, 13), (9, 15), (10, 16)), "D")
        else:
            l.poly([(9.6, 13), (14.4, 13), (12, 18)], "e")
            l.ell(12, 13.4, 3.2, 2.2, "a")
            over(out, l.low())
            dots(out, ((10, 8), (10, 9)), "k")
            # 長いくちばし。ななめ下へ向け、正面でも長さが分かるようにする
            l = L(W, H)
            l.poly([(11, 11.4), (12.6, 10.4), (20.4, 15.4), (19.8, 16.4)], "m")
            over(out, l.low())
        frames.append(img(out))
    return frames


def needle():
    """トンボが撃つ、突き抜ける細い光。6×14"""
    l = L(6, 14)
    l.poly([(3, 0.4), (4.6, 5), (3.6, 13.6), (2.4, 13.6), (1.4, 5)], "6")
    l.line((3, 3), (3, 10), 1, "w")
    return [img([["5" if c == "o" else c for c in row] for row in l.low()])]


def nectar():
    """ハチドリが撃つ、花のみつの玉。8×8"""
    l = L(8, 8)
    l.ell(4, 4, 2.8, 2.8, "a")
    l.ell(3.4, 3.4, 1.2, 1.2, "w")
    return [img([["A" if c == "o" else c for c in row] for row in l.low()])]


FRIENDS = {
    "dragonfly-back": lambda: dragonfly("back"),
    "dragonfly-front": lambda: dragonfly("front"),
    "hummingbird-back": lambda: hummingbird("back"),
    "hummingbird-front": lambda: hummingbird("front"),
    "needle": needle,
    "nectar": nectar,
    "bird-back": lambda: bird("back"),
    "bird-front": lambda: bird("front"),
    "feather": feather,
    "ladybug-back": lambda: ladybug("back"),
    "ladybug-front": lambda: ladybug("front"),
    "firefly-back": lambda: firefly("back"),
    "firefly-front": lambda: firefly("front"),
    "petal": petal,
    "glow": glow,
    "cloud-bit": cloud_bit,
}
