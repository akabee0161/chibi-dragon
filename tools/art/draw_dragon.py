"""主人公。3 段階の大きさを、うしろ姿・こっち向き・目が回る絵で描く"""

import math
from pixel import L, over

# (size, body rx, ry, head r, wing span, horn len, tail len, spikes)
ST = {
    1: dict(W=40, H=40, cy=24, rx=5, ry=5.5, hr=7.6, span=12, wh=8, horn=3, tail=8, sp=2),
    2: dict(W=56, H=52, cy=28, rx=6, ry=8.5, hr=7.6, span=19, wh=13, horn=5, tail=12, sp=3),
    3: dict(W=76, H=68, cy=35, rx=7.5, ry=11.5, hr=9, span=28, wh=19, horn=8, tail=17, sp=4),
}


def px2(g, x, y, c):
    W = len(g[0])
    g[y][x] = c
    g[y][W - 1 - x] = c


def eye(g, x, y, st):
    w, h = {1: (2, 2), 1.5: (2, 3), 2: (2, 3), 2.5: (3, 4), 3: (3, 3), 3.5: (3, 5)}[st]
    W = len(g[0])
    for j in range(h):
        for i in range(w):
            px2(g, x + i, y + j, "k")
    g[y][x] = "w"
    g[y][W - x - w] = "w"
    if h > 3:
        g[y + 1][x] = "w"
        g[y + 1][W - x - w] = "w"


def dizzy_eye(g, x, y, st):
    """目が回っている印。白い地に、ばつ"""
    n = 3 if st < 3 else 5
    for j in range(n):
        for i in range(n):
            px2(g, x + i, y + j, "k" if i == j or i + j == n - 1 else "w")


def dragon(st, fr, view):
    """st は姿 1〜3、fr は羽ばたき 0〜3、view は back / front / dizzy"""
    s = ST[st]
    W, H = s["W"], s["H"]
    cx = W / 2
    cy = s["cy"]
    rx, ry = s["rx"], s["ry"]
    out = [[None] * W for _ in range(H)]
    sway = [-1, 0, 1, 0][fr] * (0.6 + 0.3 * st)
    # tail
    l = L(W, H)
    n = 14
    base = cy + ry - 2
    pts = []
    for i in range(n + 1):
        t = i / n
        pts.append(
            (
                cx + math.sin(t * 3.6) * sway * 2 * t + math.sin(t * 4) * 1.2 * st * t,
                base + t * s["tail"],
                rx * 0.55 * (1 - t) + 0.9,
            )
        )
    for x, y, r in pts:
        l.ell(x, y, r, r, "r")
    for x, y, r in pts[:-3]:
        l.ell(x - r * 0.3, y, r * 0.35, r * 0.6, "R")
    x, y, _ = pts[-1]
    a = 1.7 + 0.75 * st
    l.poly(
        [
            (x, y - a * 0.5),
            (x + a * 1.35, y - a * 0.35),
            (x + a * 0.9, y + a * 0.6),
            (x, y + a * 1.7),
            (x - a * 0.9, y + a * 0.6),
            (x - a * 1.35, y - a * 0.35),
        ],
        "m",
    )
    over(out, l.low())
    # wings
    l = L(W, H)
    f = [0, 0.5, 1, 0.5][fr]
    sp = s["span"] * (1 - 0.3 * f)
    wh = s["wh"]
    S = (cx + rx * 0.5, cy - ry * 0.35)
    w = (S[0] + sp * 0.52, S[1] - wh * (0.62 - 0.45 * f))
    T = [
        (S[0] + sp, S[1] - wh * (0.28 - 0.62 * f)),
        (S[0] + sp * 0.86, S[1] + wh * (0.36 + 0.42 * f)),
        (S[0] + sp * 0.48, S[1] + wh * (0.62 + 0.3 * f)),
    ]
    R = (cx + rx * 0.5, cy + ry * 0.45)

    def mid(a, b, k):
        return ((a[0] + b[0]) / 2 * (1 - k) + w[0] * k, (a[1] + b[1]) / 2 * (1 - k) + w[1] * k)

    l.poly(
        [
            S,
            w,
            T[0],
            mid(T[0], T[1], 0.28),
            T[1],
            mid(T[1], T[2], 0.28),
            T[2],
            mid(T[2], R, 0.2),
            R,
        ],
        "m",
        True,
    )
    l.poly([S, w, mid(T[1], T[2], 0.35), T[2], mid(T[2], R, 0.2), R], "M", True)
    bw = 0.9 + 0.28 * st
    for t in T:
        l.line(w, t, bw * 0.8, "d", True)
    l.line(S, w, bw * 1.9, "r", True)
    l.line((w[0], w[1]), (w[0] + 0.3, w[1] - 1.2 - 0.5 * st), bw, "h", True)
    over(out, l.low())
    # feet
    l = L(W, H)
    l.ell(cx + rx * 0.85, cy + ry * 0.72, 1.5 + 0.45 * st, 1.8 + 0.5 * st, "r", True)
    over(out, l.low())
    # body
    l = L(W, H)
    l.ell(cx, cy, rx, ry, "d")
    l.ell(cx - 0.5, cy - 0.6, rx - 0.7, ry - 0.6, "r")
    if view != "back":
        l.ell(cx, cy + 1, rx * 0.62, ry * 0.82, "b")
        for i in range(-2, 3):
            l.line(
                (cx - rx * 0.45, cy + 1 + i * ry * 0.3),
                (cx + rx * 0.45, cy + 1 + i * ry * 0.3),
                0.55,
                "B",
            )
    else:
        l.ell(cx - rx * 0.45, cy - ry * 0.2, rx * 0.25, ry * 0.5, "R")
    over(out, l.low())
    hr = s["hr"]
    hy = cy - ry - hr * 0.35
    if view == "back":
        l = L(W, H)
        k = s["sp"] + 1
        for i in range(k):
            y = cy - ry * 0.45 + i * (ry * 1.5 / k)
            a = 1.3 + 0.35 * st
            l.poly([(cx - a * 0.75, y + a), (cx, y - a * 0.7), (cx + a * 0.75, y + a)], "g")
        over(out, l.low(False))
        # 角。頭より先に重ねて根元を頭の後ろの縁に隠し、先を外へ開く。目の下に白い所を出さない
        l = L(W, H)
        h = s["horn"]
        l.poly(
            [
                (cx + hr * 0.6, hy + hr * 0.12),
                (cx + hr * 0.55, hy + hr * 0.6),
                (cx + hr * 0.95 + h * 0.2, hy + hr * 0.62 + h * 0.22),
                (cx + hr * 1.0 + h * 0.75, hy + hr * 0.75 + h * 0.75),
                (cx + hr * 1.05 + h * 0.4, hy + hr * 0.35 + h * 0.15),
            ],
            "h",
            True,
        )
        over(out, l.low())
        l = L(W, H)
        l.ell(cx, hy, hr * 0.92, hr * 0.85, "r")
        l.ell(cx, hy - hr * 0.75, hr * 0.58, hr * 0.62, "r")
        l.ell(cx - hr * 0.3, hy + hr * 0.05, hr * 0.28, hr * 0.4, "R")
        l.ell(cx, hy - hr * 0.95, hr * 0.36, hr * 0.3, "R")
        over(out, l.low())
        ex = int(cx + hr * 0.55)
        ey = int(hy - hr * 0.35)
        eye(out, ex, ey, st)
        l = L(W, H)
        l.ell(cx + hr * 0.26, hy - hr * 1.18, 0.55, 0.55, "n", True)
        a = 1.2 + 0.3 * st
        l.poly([(cx - a, hy + hr * 0.55), (cx, hy - hr * 0.1), (cx + a, hy + hr * 0.55)], "g")
        over(out, l.low(False))
    else:
        l = L(W, H)
        h = s["horn"] * 1.15 + 0.6
        l.poly(
            [
                (cx + hr * 0.25, hy - hr * 0.6),
                (cx + hr * 0.75, hy - hr * 0.4),
                (cx + hr * 0.75 + h * 0.4, hy - hr * 0.75 - h),
            ],
            "h",
            True,
        )
        over(out, l.low())
        l = L(W, H)
        l.poly(
            [
                (cx + hr * 0.7, hy - hr * 0.1),
                (cx + hr * 1.45, hy - hr * 0.35),
                (cx + hr * 1.25, hy + hr * 0.1),
                (cx + hr * 1.4, hy + hr * 0.5),
                (cx + hr * 0.7, hy + hr * 0.6),
            ],
            "m",
            True,
        )
        over(out, l.low())
        l = L(W, H)
        c = 1.5 + 0.45 * st
        l.poly(
            [(cx - c, hy - hr * 0.7), (cx, hy - hr * 0.85 - c * 1.3), (cx + c, hy - hr * 0.7)], "g"
        )
        over(out, l.low())
        l = L(W, H)
        l.ell(cx, hy, hr, hr * 0.9, "r")
        l.ell(cx - hr * 0.4, hy - hr * 0.55, hr * 0.35, hr * 0.2, "R")
        l.ell(cx, hy + hr * 0.5, hr * 0.66, hr * 0.42, "R")
        over(out, l.low())
        if view == "dizzy":
            dizzy_eye(out, int(cx + hr * 0.3), int(hy - hr * 0.42), st)
        else:
            eye(out, int(cx + hr * 0.3), int(hy - hr * 0.42), st + 0.5)
        y = int(hy + hr * 0.38)
        x = int(cx + hr * 0.2)
        px2(out, x, y, "n")
        m = [2, 3, 4][st - 1]
        y = int(hy + hr * 0.62)
        for i in range(m):
            px2(out, int(cx) + i, y, "n")
        px2(out, int(cx) + m, y - 1, "n")
        px2(out, int(cx + hr * 0.68), int(hy + hr * 0.2), "p")
        if st > 1:
            px2(out, int(cx) + m - 1, y + 1, "w")
    return out
