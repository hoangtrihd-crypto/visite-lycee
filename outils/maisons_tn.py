"""Version 5 : les maisons de la rue Thanh Niên refaites une par une d'après Street View (juin 2025).

Méthode : vues de face prises depuis la chaussée côté lac (angle presque frontal), largeur et hauteur d'étage
mesurées sur ces vues, puis chaque façade est redessinée ici à la main (aucune image Street View copiée).
Les enseignes gardent leur couleur et leur place, avec un mot générique au lieu du nom du commerce.

Chaque maison = un dessin de toute la façade (1,5 texel par unité) + des retraits 3D (loggias, entrées, portes,
rideaux : le même dessin sur le plan en retrait, comme dans le skill façade CS 1.6) + des reliefs 3D (balcons et
garde-corps, bow-windows vitrés, corniches, colonnes, enseignes, auvents, toits en tuiles, tours, frontons).

Utilisé par rue.py avec l'option --v5 (R = le module rue : box, face, TEX, BR, NEWENT, XF, XB…)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R = None
M = 39.37                        # unités Hammer par mètre
S = 1.5                          # texels par unité dans les dessins de façade
Z0 = 32                          # dessus du trottoir
ALLEY = (5420, 5580)             # ruelle (ngõ) entre le chantier et la maison 106
RNG = random.Random(6)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONTR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def dk(c, f=.75): return tuple(int(v * f) for v in c[:3])
def lt(c, f=30): return tuple(min(255, v + f) for v in c[:3])


class Fa:
    """Une façade : dessin + retraits + reliefs. Coordonnées en mètres : x depuis le bord sud (à gauche quand on
    regarde la façade depuis la rue), z depuis le trottoir, d = saillie vers la rue (négatif = en retrait)."""

    def __init__(s, k, a, b, H, wall):
        s.k, s.a, s.b, s.H, s.wall = k, a, b, H, wall
        s.W = (b - a) / M
        s.px = S * M
        s.im = R.img(R.plaster(max(8, round(s.W * s.px)), max(8, round(H * s.px)), wall, .7))
        s.d = ImageDraw.Draw(s.im)
        s.rec = []
        s.ops = []
        s.name = 'R6_H%02d' % k
        s.flat = s.name + 'W'
        R.TEX[s.flat] = R.img(R.plaster(64, 64, wall, .5))
        s.revn = s.name + 'R'
        R.TEX[s.revn] = R.img(R.plaster(64, 64, dk(wall, .8), .5))

    # ---------------------------------------------------------------- dessin (coordonnées en m)
    def B(s, x0, z0, x1, z1):
        p = s.px
        return [round(x0 * p), round((s.H - z1) * p), max(round(x0 * p), round(x1 * p) - 1), max(round((s.H - z1) * p), round((s.H - z0) * p) - 1)]

    def rect(s, x0, z0, x1, z1, fill=None, outline=None, w=1):
        s.d.rectangle(s.B(x0, z0, x1, z1), fill=fill, outline=outline, width=max(1, round(w)))

    def hline(s, x0, x1, z, col, t=.06):
        s.rect(x0, z - t / 2, x1, z + t / 2, col)

    def band(s, z0, z1, col=None, x0=0, x1=None):
        x1 = s.W if x1 is None else x1; col = col or lt(s.wall, 14)
        s.rect(x0, z0, x1, z1, col); s.hline(x0, x1, z0 + .02, dk(col, .7), .04); s.rect(x0, z0 - .12, x1, z0, dk(s.wall, .86))

    def pil(s, x0, x1, z0, z1, col=None, cap=True):
        col = col or lt(s.wall, 10)
        s.rect(x0, z0, x1, z1, col); s.rect(x0, z0, x0 + .04, z1, dk(col, .85)); s.rect(x1 - .04, z0, x1, z1, dk(col, .8))
        if cap: s.rect(x0 - .06, z1 - .18, x1 + .06, z1, lt(col, 10), dk(col, .7))

    def arch_mask(s, x0, z0, x1, z1, col=None):
        bb = s.B(x0, z0, x1, z1); r = (bb[2] - bb[0]) / 2
        if bb[3] - bb[1] < r or r < 2: return
        w, h = bb[2] - bb[0] + 1, int(r) + 1
        m = Image.new('L', (w, h), 255); md = ImageDraw.Draw(m); md.pieslice([0, 0, w - 1, 2 * r], 180, 360, fill=0)
        s.im.paste(Image.new('RGB', (w, h), col or s.wall), (bb[0], bb[1]), m)
        ImageDraw.Draw(s.im).arc([bb[0], bb[1], bb[2], bb[1] + 2 * r], 180, 360, fill=dk(col or s.wall, .7), width=3)

    def glass(s, x0, z0, x1, z1, frame=(236, 236, 232), gl=(70, 94, 108), n=2, rows=1, arch=False, refl=True):
        s.rect(x0 - .06, z0 - .06, x1 + .06, z1 + .06, dk(s.wall, .82))
        s.rect(x0, z0, x1, z1, frame)
        fw = .05; cw = (x1 - x0 - fw) / n; rh = (z1 - z0 - fw) / rows
        for i in range(n):
            for j in range(rows):
                a, c = x0 + fw + i * cw, x0 + (i + 1) * cw
                e, f = z0 + fw + j * rh, z0 + (j + 1) * rh
                s.rect(a, e, c, f, gl)
                if refl:
                    bb = s.B(a, e, c, f); s.d.line([bb[0] + 3, bb[1] + (bb[3] - bb[1]) * .55, bb[0] + (bb[2] - bb[0]) * .6, bb[1] + 3], fill=lt(gl, 45), width=2)
        if arch: s.arch_mask(x0 - .06, z0 - .06, x1 + .06, z1 + .06)

    def louvres(s, x0, z0, x1, z1, col=(120, 70, 40), arch=False, n=2):
        s.rect(x0 - .06, z0 - .06, x1 + .06, z1 + .06, dk(s.wall, .82))
        cw = (x1 - x0) / n
        for i in range(n):
            a = x0 + i * cw
            s.rect(a, z0, a + cw, z1, col, dk(col, .6))
            z = z0 + .06
            while z < z1 - .04: s.hline(a + .05, a + cw - .05, z, dk(col, .7), .025); z += .09
        if arch: s.arch_mask(x0 - .06, z0 - .06, x1 + .06, z1 + .06)

    def shutter(s, x0, z0, x1, z1, col=(170, 172, 174), box=True):
        s.rect(x0, z0, x1, z1, col); z = z0 + .05
        while z < z1: s.hline(x0, x1, z, dk(col, .82), .025); z += .08
        if box: s.rect(x0, z1 - .2, x1, z1, dk(col, .85))
        s.rect((x0 + x1) / 2 - .12, z0 + .08, (x0 + x1) / 2 + .12, z0 + .14, dk(col, .5))

    def iron(s, x0, z0, x1, z1, col=(36, 36, 38), bg=(60, 56, 52), arch=False):
        s.rect(x0, z0, x1, z1, bg)
        x = x0 + .04
        while x < x1: s.rect(x, z0, x + .025, z1, col); x += .11
        for z in (z0 + .1, (z0 + z1) / 2, z1 - .1): s.hline(x0, x1, z, col, .05)
        x = x0 + .1
        while x < x1 - .2: bb = s.B(x, z1 - .45, x + .2, z1 - .25); s.d.ellipse(bb, outline=col, width=2); x += .26
        s.rect((x0 + x1) / 2 - .03, z0, (x0 + x1) / 2 + .03, z1, col)
        if arch: s.arch_mask(x0, z0, x1, z1)

    def steelgate(s, x0, z0, x1, z1, col=(150, 152, 150), leaves=2):
        s.rect(x0, z0, x1, z1, col, dk(col, .6), 2)
        lw = (x1 - x0) / leaves
        for i in range(leaves):
            a = x0 + i * lw
            s.rect(a, z0, a + lw, z1, None, dk(col, .55), 2)
            x = a + .1
            while x < a + lw - .1: s.rect(x, z0 + .1, x + .02, z1 - .1, lt(col, 12)); x += .12
            for t in (.15, .5, .85):
                zz = z0 + (z1 - z0) * t; s.rect(a + .05, zz - .03, a + lw - .05, zz + .03, dk(col, .8))

    def gold(s, x0, z0, x1, z1, n=4):
        g, gd = (200, 164, 74), (126, 92, 34)
        s.rect(x0, z0, x1, z1, (110, 82, 40)); cw = (x1 - x0) / n
        for i in range(n):
            a, c = x0 + i * cw + .04, x0 + (i + 1) * cw - .04
            s.rect(a, z0 + .04, c, z1 - .04, g, gd, 3)
            s.rect(a + .14, z0 + .4, c - .14, z1 - .5, (70, 74, 76), gd, 3)
            for t in (.25, .6):
                bb = s.B(a + .2, z0 + (z1 - z0) * t, c - .2, z0 + (z1 - z0) * t + .55); s.d.ellipse(bb, outline=(236, 206, 110), width=3)
            bb = s.B(a + .1, z1 - .5, c - .1, z1 - .1); s.d.arc([bb[0], bb[1], bb[2], bb[3] + (bb[3] - bb[1])], 180, 360, fill=(236, 206, 110), width=3)

    def shop(s, x0, z0, x1, z1, n=3, items=True):
        s.rect(x0, z0, x1, z1, (210, 212, 210))
        s.rect(x0 + .05, z0 + .05, x1 - .05, z1 - .05, (150, 140, 120))
        if items:
            z = z0 + .3
            while z < z1 - .6:
                s.hline(x0 + .1, x1 - .1, z, (110, 100, 86), .04)
                x = x0 + .15
                while x < x1 - .2:
                    s.rect(x, z + .03, x + .12, z + RNG.uniform(.15, .3), RNG.choice([(200, 60, 50), (230, 190, 60), (60, 110, 180), (240, 240, 236), (80, 150, 90)])); x += .17
                z += .45
        cw = (x1 - x0) / n
        for i in range(1, n): s.rect(x0 + i * cw - .03, z0, x0 + i * cw + .03, z1, (200, 202, 204))
        bb = s.B(x0, z0, x1, z1); s.d.line([bb[0] + 8, bb[3] - 10, bb[0] + (bb[2] - bb[0]) // 3, bb[1] + 8], fill=(220, 226, 230), width=3)

    def balus(s, x0, x1, z0, h=1.0, col=(244, 242, 236)):
        s.rect(x0, z0 + h - .12, x1, z0 + h, col, dk(col, .8)); s.rect(x0, z0, x1, z0 + .12, col, dk(col, .8))
        x = x0 + .05
        while x < x1 - .1:
            bb = s.B(x, z0 + .12, x + .11, z0 + h - .12); s.d.ellipse([bb[0], bb[1] + (bb[3] - bb[1]) * .2, bb[2], bb[3]], fill=col, outline=dk(col, .75)); x += .16

    def text(s, x0, z0, x1, z1, txt, fg, bg=None, bold=True, maxh=None, outline=None):
        if bg: s.rect(x0, z0, x1, z1, bg, outline)
        bb = s.B(x0, z0, x1, z1); W, H = bb[2] - bb[0], bb[3] - bb[1]
        sz = int(min(H * .8, (maxh or 99) * s.px))
        while sz > 6:
            f = ImageFont.truetype(FONT if bold else FONTR, sz); t = s.d.textbbox((0, 0), txt, font=f)
            if t[2] - t[0] <= W * .92 and t[3] - t[1] <= H * .86: break
            sz -= 1
        s.d.text((bb[0] + (W - (t[2] - t[0])) / 2 - t[0], bb[1] + (H - (t[3] - t[1])) / 2 - t[1]), txt, font=f, fill=fg)

    def plants(s, x0, x1, z0, h=.5):
        for _ in range(int((x1 - x0) * 14)):
            x = RNG.uniform(x0, x1); z = z0 + RNG.uniform(0, h); r = RNG.uniform(.05, .12)
            s.d.ellipse(s.B(x - r, z - r, x + r, z + r), fill=RNG.choice([(54, 110, 46), (76, 136, 58), (40, 90, 40), (96, 150, 70)]))

    def ac(s, x, z):
        s.rect(x, z, x + .8, z + .55, (234, 234, 230), (180, 180, 176)); s.d.ellipse(s.B(x + .1, z + .08, x + .5, z + .48), fill=(150, 152, 150))

    def recess(s, x0, z0, x1, z1, dep, rev=None):
        s.rec.append((max(0, x0), max(0, z0), min(s.W, x1), min(s.H, z1), dep, rev))

    def op(s, *a): s.ops.append(a)


# ------------------------------------------------------------------ textures communes
def common_tex():
    T = R.TEX
    a = np.zeros((64, 128, 3), np.float32) + (172, 70, 46)
    im = R.img(a + R.noise(128, 64, 8)[..., None]); d = ImageDraw.Draw(im)
    for y in range(0, 64, 8):
        d.line([0, y + 7, 128, y + 7], fill=(118, 44, 30), width=2)
        for x in range((y // 8) % 2 * 8, 128, 16): d.line([x, y, x, y + 7], fill=(140, 52, 36))
    T['R6_TILE'] = im
    T['R6_CONC'] = R.img(R.plaster(64, 64, (178, 176, 170), 1.2))
    T['R6_DARK'] = R.img(R.plaster(64, 64, (60, 56, 52), .5))
    T['R6_WHITE'] = R.img(R.plaster(64, 64, (238, 236, 230), .4))
    T['R6_GREY'] = R.img(R.plaster(128, 128, (168, 170, 170), 1.3))
    a = np.zeros((128, 128, 3), np.float32) + (54, 120, 78)
    a *= (0.84 + 0.16 * np.cos(np.arange(128) / 128 * 2 * math.pi * 16))[None, :, None]
    T['R6_HOARD'] = R.img(a + R.noise(128, 128, 5)[..., None])
    im = Image.new('RGB', (128, 128), (64, 92, 108)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 127, 127], outline=(238, 238, 234), width=6)
    d.line([64, 0, 64, 128], fill=(238, 238, 234), width=5); d.line([0, 40, 128, 40], fill=(238, 238, 234), width=4)
    d.line([10, 120, 50, 48], fill=(110, 140, 156), width=3)
    T['R6_BAY'] = im
    im = Image.new('RGB', (256, 128), (54, 52, 50)); d = ImageDraw.Draw(im)
    for x in range(0, 256, 64): d.rectangle([x, 0, x + 9, 128], fill=(150, 148, 142))          # poteaux béton
    d.rectangle([0, 0, 256, 10], fill=(160, 158, 150)); d.rectangle([0, 118, 256, 128], fill=(160, 158, 150))
    for x in (64, 128):
        d.rectangle([x + 10, 12, x + 63, 116], fill=(40, 92, 172))
        for y in range(12, 116, 6): d.line([x + 10, y, x + 63, y], fill=(30, 74, 150))
    for x in range(14, 256, 22): d.line([x, 12, x, 116], fill=(120, 110, 90))                   # étais
    T['R6_SITE'] = im
    im = Image.new('RGBA', (128, 128), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for x in range(0, 128, 32): d.rectangle([x, 0, x + 2, 127], fill=(150, 150, 150, 255))
    for y in range(0, 128, 32): d.rectangle([0, y, 127, y + 2], fill=(150, 150, 150, 255)); d.rectangle([0, y + 26, 127, y + 29], fill=(160, 120, 70, 255))
    d.line([0, 127, 127, 0], fill=(140, 140, 140, 255), width=2); T['{R6_SCAF'] = im
    im = Image.new('RGBA', (128, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = (244, 242, 234, 255)
    d.rectangle([0, 0, 127, 8], fill=c); d.rectangle([0, 56, 127, 63], fill=c)
    for x in range(3, 128, 13): d.ellipse([x, 10, x + 8, 30], fill=c); d.ellipse([x + 1, 26, x + 7, 54], fill=c); d.rectangle([x + 2, 8, x + 6, 56], fill=c)
    T['{R6_BAL'] = im
    im = Image.new('RGBA', (128, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = (28, 28, 30, 255)
    d.rectangle([0, 0, 127, 4], fill=c); d.rectangle([0, 58, 127, 63], fill=c); d.rectangle([0, 46, 127, 48], fill=c)
    for x in range(4, 128, 10): d.line([x, 4, x, 58], fill=c, width=2)
    for x in range(0, 128, 20): d.arc([x, 10, x + 20, 42], 0, 360, fill=c, width=2)
    T['{R6_IRON'] = im
    im = Image.new('RGBA', (128, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = (30, 30, 32, 255)
    d.rectangle([0, 0, 127, 5], fill=c); d.rectangle([0, 30, 127, 32], fill=c)
    for x in range(2, 128, 8): d.rectangle([x, 0, x + 2, 63], fill=c)
    T['{R6_STEEL'] = im
    im = Image.new('RGBA', (128, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = (40, 110, 70, 255)
    d.rectangle([0, 0, 127, 4], fill=c)
    for x in range(2, 128, 8): d.rectangle([x, 0, x + 2, 63], fill=c)
    T['{R6_FENCE'] = im


def solid(name, col, w=64, h=64):
    if name not in R.TEX: R.TEX[name] = R.img(R.plaster(w, h, col, .5))
    return name


# ------------------------------------------------------------------ construction d'une façade
def fit_face(verts, name, o, ua, lu, lv):
    im = R.TEX[name]
    return R.face(verts, name.upper(), 'fit', (o, ua, (0, 0, -1), lu, lv), im.width, im.height)


def prism_fit(poly, z0, z1, top, sides, bottom='NULL'):
    fs = [R.face([(x, y, z1) for x, y in poly], top), R.face([(x, y, z0) for x, y in poly[::-1]], bottom)]
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        vs = [(a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)]
        t = sides(i, a, b)
        if isinstance(t, tuple):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); ua = ((b[0] - a[0]) / L, (b[1] - a[1]) / L, 0)
            fs.append(fit_face(vs, t[0], (a[0], a[1], z1), ua, L, z1 - z0))
        else: fs.append(R.face(vs, t or 'NULL'))
    R.BR.append(dict(ent=None, faces=fs))


def chamfer_poly(XF, y0, y1, D, c):
    c = min(c, D * .95, (y1 - y0) * .45)
    p = [(XF, y0), (XF + D - c, y0), (XF + D, y0 + c), (XF + D, y1 - c), (XF + D - c, y1), (XF, y1)]
    return [q for i, q in enumerate(p) if i == 0 or q != p[i - 1]]


def build(f, xb, left_h, right_h, side):
    XF = R.XF; a, b = f.a, f.b
    name = f.name + 'F'; R.TEX[name] = f.im
    Zt = Z0 + f.H * M
    m = lambda v: v * M
    xs = sorted({0.0, f.W} | {r[0] for r in f.rec} | {r[2] for r in f.rec})
    zs = sorted({0.0, f.H} | {r[1] for r in f.rec} | {r[3] for r in f.rec})
    xs = [x for x in xs if 0 <= x <= f.W]; zs = [z for z in zs if 0 <= z <= f.H]
    def dep(x, z):
        best = (0.0, None)
        for x0, z0, x1, z1, d, rv in f.rec:
            if x0 <= x < x1 and z0 <= z < z1 and d > best[0]: best = (d, rv)
        return best
    rows = []
    for j in range(len(zs) - 1):
        zc = (zs[j] + zs[j + 1]) / 2; row = []
        for i in range(len(xs) - 1):
            if xs[i + 1] - xs[i] < 1e-6: continue
            d, rv = dep((xs[i] + xs[i + 1]) / 2, zc)
            if row and row[-1][2] == d and row[-1][3] == rv: row[-1][1] = xs[i + 1]
            else: row.append([xs[i], xs[i + 1], d, rv])
        rows.append(row)
    def depth_at(j, x):
        if j < 0 or j >= len(rows): return None
        for x0, x1, d, rv in rows[j]:
            if x0 <= x < x1: return d
        return 0.0
    rv_of = lambda c: c[3] or (f.revn if c[2] < .6 else 'R6_DARK')
    for j, row in enumerate(rows):
        z0, z1 = Z0 + m(zs[j]), Z0 + m(zs[j + 1])
        if z1 - z0 < .5: continue
        for i, cell in enumerate(row):
            x0, x1, d, rv = cell
            y0, y1 = a + m(x0), a + m(x1)
            t = {}
            if i == 0: t['s'] = side if z1 > left_h else 'NULL'
            else: t['s'] = rv_of(row[i - 1]) if row[i - 1][2] > d else 'NULL'
            if i == len(row) - 1: t['n'] = side if z1 > right_h else 'NULL'
            else: t['n'] = rv_of(row[i + 1]) if row[i + 1][2] > d else 'NULL'
            xm = [x0 + (x1 - x0) * q for q in (.02, .25, .5, .75, .98)]
            up = [depth_at(j + 1, x) for x in xm]; dn = [depth_at(j - 1, x) for x in xm]
            if j == len(rows) - 1: t['top'] = 'R4_ROOF'
            elif any(u is not None and u > d for u in up): t['top'] = rv_of(cell) if d > 0 else f.revn
            if j > 0 and any(u is not None and u > d for u in dn): t['bottom'] = rv_of(cell)
            xf = XF - m(d)
            if xf - xb < 4: continue
            bx = R.box(xb, y0, z0, xf, y1, z1, t)
            vs = [(xf, y0, z0), (xf, y1, z0), (xf, y1, z1), (xf, y0, z1)]
            bx['faces'][2] = fit_face(vs, name, (xf, a, Zt), (0, 1, 0), b - a, Zt - Z0)
    for o in f.ops:
        kind, *p = o
        OPS[kind](f, *p)


def Y(f, x): return f.a + x * M
def Zm(z): return Z0 + z * M


def op_slab(f, x0, x1, z, d, th=.15, rnd=0, tex=None, back=0):
    XF = R.XF; tex = tex or f.flat; xr = XF - back * M
    poly = chamfer_poly(xr, Y(f, x0), Y(f, x1), (d + back) * M, rnd * M)
    prism_fit(poly, Zm(z - th), Zm(z), tex, lambda i, p, q: tex if (p[0] > xr + .1 or q[0] > xr + .1) else None, tex)


def op_rail(f, x0, x1, z, d, kind='bal', rnd=0, h=1.0, back=0, sides=True):
    XF = R.XF; rail = kind if kind.startswith('{') else {'bal': '{R6_BAL', 'iron': '{R6_IRON', 'steel': '{R6_STEEL', 'fence': '{R6_FENCE'}[kind]
    poly = chamfer_poly(XF - back * M, Y(f, x0) + 2, Y(f, x1) - 2, (d + back) * M - 2, rnd * M)
    for i in range(len(poly) - 1):
        p, q = poly[i], poly[i + 1]
        if not sides and (p[1] == q[1]): continue
        L = math.hypot(q[0] - p[0], q[1] - p[1])
        if L < 1: continue
        nx, ny = (q[1] - p[1]) / L, -(q[0] - p[0]) / L
        p2, q2 = (p[0] - nx * 2, p[1] - ny * 2), (q[0] - nx * 2, q[1] - ny * 2)
        prism_fit([p, q, q2, p2], Zm(z), Zm(z + h), 'NULL', lambda j, s_, t_: (rail, 'fit') if j in (0, 2) else None)


def op_balcony(f, x0, x1, z, d, kind='bal', rnd=0, th=.18, soffit=None, h=1.0):
    op_slab(f, x0, x1, z, d, th, rnd, soffit)
    op_rail(f, x0, x1, z, d, kind, rnd, h)


def op_column(f, x, z0, z1, d, size=.32, tex=None):
    XF = R.XF; tex = tex or solid(f.name + 'C', lt(f.wall, 12))
    y = Y(f, x); r = size * M / 2
    R.box(XF + d * M - r, y - r, Zm(z0), XF + d * M + r, y + r, Zm(z1), {'all': tex, 'w': 'NULL'})


def op_bay(f, x0, x1, z0, z1, d, rnd=.5):
    XF = R.XF
    poly = chamfer_poly(XF, Y(f, x0), Y(f, x1), d * M, rnd * M)
    prism_fit(poly, Zm(z0), Zm(z1), f.flat, lambda i, p, q: ('R6_BAY', 'fit') if (p[0] > XF + .1 or q[0] > XF + .1) else None, f.flat)


def op_box(f, x0, x1, z0, z1, d0, d1, tex=None, front=None):
    XF = R.XF; tex = tex or f.flat
    t = {'all': tex}
    if front: t['e'] = (front, 'fit')
    R.box(XF + d0 * M, Y(f, x0), Zm(z0), XF + d1 * M, Y(f, x1), Zm(z1), t)


def op_sign(f, x0, z0, x1, z1, txt, bg, fg, d=.15, style=None, sub=None):
    n = f.name + 'S%d' % len([k for k in R.TEX if k.startswith(f.name + 'S') and k[len(f.name) + 1:].isdigit()])
    w, h = max(16, int((x1 - x0) * 60)), max(8, int((z1 - z0) * 60))
    im = Image.new('RGB', (w, h), bg); dd = ImageDraw.Draw(im)
    dd.rectangle([1, 1, w - 2, h - 2], outline=dk(bg, .75), width=2)
    def put(box, t, col, bold=True):
        x0_, y0_, x1_, y1_ = box; sz = int((y1_ - y0_) * .8)
        while sz > 6:
            fnt = ImageFont.truetype(FONT if bold else FONTR, sz); bb = dd.textbbox((0, 0), t, font=fnt)
            if bb[2] - bb[0] <= (x1_ - x0_) * .92 and bb[3] - bb[1] <= (y1_ - y0_) * .86: break
            sz -= 1
        dd.text(((x0_ + x1_ - (bb[2] - bb[0])) / 2 - bb[0], (y0_ + y1_ - (bb[3] - bb[1])) / 2 - bb[1]), t, font=fnt, fill=col)
    if sub:
        put((0, 0, w, int(h * .62)), txt, fg); put((0, int(h * .62), w, h), sub, fg, False)
    else:
        put((0, 0, w, h), txt, fg)
    R.TEX[n] = im
    op_box(f, x0, x1, z0, z1, 0, d, solid(f.name + 'SB', dk(bg, .8)), n)


def slope(x0, x1, y0, y1, zb0, zb1, zt0, zt1, top, other, front=None):
    zt = lambda x: zt0 if x == x0 else zt1
    zb = lambda x: zb0 if x == x0 else zb1
    P = [[(x0, y0, zt(x0)), (x1, y0, zt(x1)), (x1, y1, zt(x1)), (x0, y1, zt(x0))],
         [(x0, y0, zb(x0)), (x0, y1, zb(x0)), (x1, y1, zb(x1)), (x1, y0, zb(x1))],
         [(x1, y0, zb(x1)), (x1, y1, zb(x1)), (x1, y1, zt(x1)), (x1, y0, zt(x1))],
         [(x0, y0, zb(x0)), (x0, y0, zt(x0)), (x0, y1, zt(x0)), (x0, y1, zb(x0))],
         [(x0, y1, zb(x0)), (x0, y1, zt(x0)), (x1, y1, zt(x1)), (x1, y1, zb(x1))],
         [(x0, y0, zb(x0)), (x1, y0, zb(x1)), (x1, y0, zt(x1)), (x0, y0, zt(x0))]]
    tx = [top, other, front or other, 'NULL', other, other]
    R.BR.append(dict(ent=None, faces=[R.face(v, t) for v, t in zip(P, tx)]))


def op_awning(f, x0, x1, z, d, drop, col, stripes=False):
    n = f.name + 'A'
    im = Image.new('RGB', (64, 64), col); dd = ImageDraw.Draw(im)
    if stripes:
        for x in range(0, 64, 16): dd.rectangle([x, 0, x + 7, 63], fill=(244, 244, 244))
    R.TEX[n] = im
    XF = R.XF; zt = Zm(z)
    slope(XF, XF + d * M, Y(f, x0), Y(f, x1), zt - 5, zt - drop * M - 3, zt, zt - drop * M, n, n)


def op_tilecanopy(f, x0, x1, z, d, h=.35):
    XF = R.XF
    slope(XF, XF + d * M, Y(f, x0), Y(f, x1), Zm(z) - 4, Zm(z - h) - 2, Zm(z) + 2, Zm(z - h) + 4, 'R6_TILE', 'R6_TILE')


def op_hip(f, x0, x1, z, d0, d1, h, tex='R6_TILE', over=.25):
    """Toit à quatre pans en tuiles sur [x0,x1] × [d1 (arrière), d0 (avant)]."""
    XF = R.XF
    ya, yb = Y(f, x0) - over * M, Y(f, x1) + over * M
    xa, xb2 = XF + d1 * M, XF + d0 * M + over * M
    zb, zt = Zm(z), Zm(z + h)
    c = [(xa, ya), (xb2, ya), (xb2, yb), (xa, yb)]
    lx, ly = xb2 - xa, yb - ya
    if abs(lx - ly) < 2:
        ap = ((xa + xb2) / 2, (ya + yb) / 2, zt)
        faces = [R.face([(x, y, zb) for x, y in c[::-1]], tex)] + [R.face([(c[i][0], c[i][1], zb), (c[(i + 1) % 4][0], c[(i + 1) % 4][1], zb), ap], tex) for i in range(4)]
    elif lx > ly:
        r = ly / 2; p1, p2 = (xa + r, (ya + yb) / 2), (xb2 - r, (ya + yb) / 2)
        faces = [R.face([(x, y, zb) for x, y in c[::-1]], tex),
                 R.face([(c[0][0], c[0][1], zb), (c[1][0], c[1][1], zb), (p2[0], p2[1], zt), (p1[0], p1[1], zt)], tex),
                 R.face([(c[1][0], c[1][1], zb), (c[2][0], c[2][1], zb), (p2[0], p2[1], zt)], tex),
                 R.face([(c[2][0], c[2][1], zb), (c[3][0], c[3][1], zb), (p1[0], p1[1], zt), (p2[0], p2[1], zt)], tex),
                 R.face([(c[3][0], c[3][1], zb), (c[0][0], c[0][1], zb), (p1[0], p1[1], zt)], tex)]
    else:
        r = lx / 2; p1, p2 = ((xa + xb2) / 2, ya + r), ((xa + xb2) / 2, yb - r)
        faces = [R.face([(x, y, zb) for x, y in c[::-1]], tex),
                 R.face([(c[0][0], c[0][1], zb), (c[1][0], c[1][1], zb), (p1[0], p1[1], zt)], tex),
                 R.face([(c[1][0], c[1][1], zb), (c[2][0], c[2][1], zb), (p2[0], p2[1], zt), (p1[0], p1[1], zt)], tex),
                 R.face([(c[2][0], c[2][1], zb), (c[3][0], c[3][1], zb), (p2[0], p2[1], zt)], tex),
                 R.face([(c[3][0], c[3][1], zb), (c[0][0], c[0][1], zb), (p1[0], p1[1], zt), (p2[0], p2[1], zt)], tex)]
    R.BR.append(dict(ent=None, faces=faces))


def op_gable(f, x0, x1, z, h, d=0, draw=None):
    """Fronton triangulaire, face avant dessinée, rampants en tuiles."""
    XF = R.XF + d * M; a, b = Y(f, x0), Y(f, x1); mid = (a + b) / 2; zb, zt = Zm(z), Zm(z + h)
    n = f.name + 'G%d' % len([k for k in R.TEX if k.startswith(f.name + 'G')])
    w, hh = max(16, int((x1 - x0) * 60)), max(8, int(h * 60))
    im = R.img(R.plaster(w, hh, f.wall, .5)); dd = ImageDraw.Draw(im)
    dd.line([(4, hh - 4), (w // 2, 6), (w - 4, hh - 4)], fill=dk(f.wall, .7), width=4)
    if draw: draw(dd, w, hh)
    R.TEX[n] = im
    x0_ = XF - 14
    fs = [fit_face([(XF, a, zb), (XF, b, zb), (XF, mid, zt)], n, (XF, a, zt), (0, 1, 0), b - a, zt - zb),
          R.face([(x0_, a, zb), (x0_, mid, zt), (x0_, b, zb)], 'NULL'),
          R.face([(x0_, a, zb), (x0_, b, zb), (XF, b, zb), (XF, a, zb)], 'NULL'),
          R.face([(x0_, a, zb), (XF, a, zb), (XF, mid, zt), (x0_, mid, zt)], 'R6_TILE'),
          R.face([(XF, b, zb), (x0_, b, zb), (x0_, mid, zt), (XF, mid, zt)], 'R6_TILE')]
    R.BR.append(dict(ent=None, faces=fs))


def op_tower(f, x0, x1, z0, z1, d1, d0, draw=None, roof='hip', rh=1.6):
    n = f.name + 'T%d' % len([k for k in R.TEX if k.startswith(f.name + 'T')])
    w, hh = max(16, int((x1 - x0) * 60)), max(8, int((z1 - z0) * 60))
    im = R.img(R.plaster(w, hh, f.wall, .6))
    if draw: draw(ImageDraw.Draw(im), w, hh)
    R.TEX[n] = im
    op_box(f, x0, x1, z0, z1, d1, d0, f.flat, n)
    if roof == 'hip': op_hip(f, x0, x1, z1, d0, d1, rh)


def op_model(f, mdl, x, d, z=0, ang=0, cls='cycler'):
    R.NEWENT.append(dict(classname=cls, flags=0, kv={'model': 'models/rue/%s.mdl' % mdl, 'angles': '0 %d 0' % ang}, origin=(R.XF + d * M, Y(f, x), Zm(z))))


OPS = dict(slab=op_slab, rail=op_rail, balcony=op_balcony, column=op_column, bay=op_bay, box=op_box,
           sign=op_sign, awning=op_awning, tilecan=op_tilecanopy, hip=op_hip, gable=op_gable, tower=op_tower, model=op_model)


def tw_arch_window(col=(130, 60, 40)):
    def dr(d, w, h):
        x0, x1 = int(w * .3), int(w * .7); y0, y1 = int(h * .25), int(h * .8)
        d.rectangle([x0, y0 + (x1 - x0) // 2, x1, y1], fill=col)
        d.pieslice([x0, y0, x1, y0 + (x1 - x0)], 180, 360, fill=col)
        for k in range(y0 + 6, y1, 5): d.line([x0 + 2, k, x1 - 2, k], fill=dk(col, .7))
    return dr


# ------------------------------------------------------------------ les maisons (du sud au nord, côté ouest)
G = 3.7     # hauteur du RDC (m)
U = 3.3     # hauteur d'étage (m)
CREAM = (238, 224, 190)


def h_pergola(f):          # a : maison étroite, terrasse à pergola, bandeau rouge
    W = f.W
    f.shop(.3, .1, W - .3, 2.6, 2); f.recess(.3, .1, W - .3, 2.6, .3)
    f.text(.2, 2.75, W - .2, 3.4, 'NHÀ HÀNG', (255, 255, 255), (178, 34, 40))
    for i, z in enumerate((G, G + U, G + 2 * U)):
        f.glass(.5, z + .3, W - .5, z + 2.6, n=3)
        f.op('balcony', 0, W, z, .9, 'iron' if i else 'steel', 0, .18)
        f.plants(.2, W - .2, z + .9, .3)
    f.op('slab', -.1, W + .1, f.H + .1, 1.4, .12, 0, 'R6_DARK')


def h_bay(f):              # b : bow-windows vitrés arrondis sur 3 niveaux
    W = f.W
    f.rect(.4, .1, W - .4, 2.9, dk(f.wall, .9)); f.iron(.8, .1, W - .8, 2.8, (90, 92, 96), (60, 62, 64), arch=True)
    f.recess(.8, .1, W - .8, 2.8, .25)
    for z in (G, G + U, G + 2 * U):
        f.op('bay', .15, W * .78, z + .1, z + U - .2, .9, .7)
        f.op('slab', 0, W, z + .1, 1.0, .2, .7)
        f.glass(W * .8, z + .5, W - .1, z + 2.6, n=1)
    f.op('slab', 0, W, G + 3 * U + .1, 1.0, .2, .7)
    f.op('rail', 0, W, G + 3 * U + .1, 1.0, 'iron', .7)
    f.op('slab', -.1, W + .1, f.H + .05, 1.3, .2, .9)
    f.glass(.6, G + 3 * U + .4, W - .6, f.H - .4, n=3)


def h_korea(f):            # c : grand restaurant coréen, balcons arrondis profonds + colonne d'arcs
    W = f.W; L = W * .62
    f.shop(.3, .1, L - .2, 2.7, 3); f.glass(L + .1, .1, W - .3, 2.7, frame=(120, 80, 50), gl=(52, 44, 40), n=2)
    f.recess(.3, .1, W - .3, 2.7, .4)
    f.op('sign', .1, 2.75, W - .1, 3.6, 'KOREA RESTAURANT', (250, 250, 248), (40, 40, 40), .25, None, 'NHÀ HÀNG HÀN QUỐC')
    for i in range(4):
        z = G + i * U
        f.recess(.3, z, L - .1, z + U - .35, .9)
        f.glass(.8, z + .2, L - .6, z + 2.5, n=3)
        f.op('balcony', 0, L + .2, z, 1.3, 'bal', 1.0, .3)
        f.op('column', .25, z, z + U - .3, 1.15, .28)
        f.op('column', L - .05, z, z + U - .3, 1.15, .28)
        f.louvres(L + .55, z + .5, W - .55, z + 2.5, (128, 82, 46), arch=True)
        f.band(z + U - .3, z + U - .1)
    f.op('slab', -.05, L + .25, G + 4 * U + .05, 1.4, .3, 1.1)
    f.op('gable', L, W, f.H, 1.4, 0)
    f.op('gable', .3, L - .3, G + 4 * U + .05, 1.2, 1.0)


def h_office(f):           # d : bureau étroit, enseigne rouge, auvent rayé
    W = f.W
    f.rect(.2, .05, W - .2, 2.7, (238, 234, 222)); f.recess(.2, .05, W - .2, 2.7, 1.0, 'R6_WHITE')
    f.rect(.6, .4, W - .6, 2.2, (200, 196, 186)); f.text(.2, 2.72, W - .2, 3.1, 'TUYỂN NHÂN VIÊN', (200, 30, 30), (250, 250, 246), maxh=.3)
    f.op('awning', -.05, W + .05, 3.3, 1.1, .45, (40, 90, 190), True)
    f.op('sign', .2, G + .5, W - .2, G + 1.7, 'CÔNG TY', (196, 32, 36), (255, 255, 255), .12)
    f.glass(W * .35, G + 1.8, W * .8, G + U - .2, n=2); f.op('rail', W * .3, W * .85, G + 1.75, .35, 'iron')
    z = G + U; f.glass(W * .25, z + .5, W * .75, z + 2.6, n=2); f.op('rail', W * .2, W * .8, z + .3, .3, 'iron')


def h_lantern(f):          # d2 : porte en arc, auvent rayé, toit-pagode en tuiles
    W = f.W
    f.rect(.3, .05, W - .3, 3.0, lt(f.wall, 6)); f.rect(.8, .05, W - .8, 2.7, (86, 40, 30))
    f.rect(.95, .1, W / 2 - .05, 2.6, (110, 54, 40), (70, 30, 20), 2); f.rect(W / 2 + .05, .1, W - .95, 2.6, (110, 54, 40), (70, 30, 20), 2)
    f.arch_mask(.8, .05, W - .8, 3.0); f.recess(.8, .05, W - .8, 2.2, .35)
    f.op('awning', -.05, W + .05, 3.3, 1.1, .45, (40, 90, 190), True)
    for z in (G, G + U):
        f.louvres(W * .3, z + .5, W * .7, z + 2.6, (128, 82, 46), arch=True)
        f.op('balcony', W * .15, W * .85, z, .5, 'bal', 0)
    f.op('slab', 0, W, f.H, .5, .2, 0, 'R6_TILE')
    f.op('hip', .2, W - .2, f.H, .2, -3.5, 1.6)


def h_villa(f):            # e : villa blanche néoclassique, portail doré, loggias à colonnes, toit en tuiles
    W = f.W
    f.rect(0, 0, W, G + .1, (150, 120, 96))
    f.gold(.55, .05, W - .55, 3.0); f.recess(.55, .05, W - .55, 3.0, .45, 'R6_DARK')
    f.rect(0, G - .45, W, G + .35, (246, 244, 238)); f.hline(0, W, G - .4, (190, 186, 176), .05)
    bays = [(0.35, W * .3), (W * .35, W * .65), (W * .7, W - .35)]
    for i in range(4):
        z = G + .35 + i * U
        for k, (x0, x1) in enumerate(bays):
            f.recess(x0, z + .05, x1, z + U - .25, 1.0, 'R6_WHITE')
            f.glass(x0 + .2, z + .2, x1 - .2, z + 2.6, (250, 250, 248), (54, 62, 70), 2, arch=(i == 3))
            if k == 1 and i < 3: f.op('balcony', x0 - .1, x1 + .1, z, .8, 'iron', .4)
            elif i < 3: f.balus(x0, x1, z + .05, .9)
            if i == 3: f.arch_mask(x0, z + .05, x1, z + U - .25, (250, 250, 248))
        for x in (.2, W * .33, W * .67, W - .2): f.pil(x - .17, x + .17, z, z + U - .2, (250, 250, 246))
        f.band(z + U - .25, z + U, (250, 250, 246))
    zt = G + .35 + 4 * U
    f.balus(.2, W - .2, zt, .9); f.op('slab', 0, W, zt, .3, .3, 0, 'R6_WHITE')
    f.op('hip', .6, W - .6, f.H - .1, -.2, -5, 2.4)
    for x in (W * .33, W * .67): f.op('column', x, G + .35, zt, .2, .4, 'R6_WHITE')


def h_dentist(f):          # f : cabinet dentaire, grand vitrage en arc, étage en retrait à persiennes
    W = f.W
    f.shutter(.5, .05, W - .5, 2.7, (214, 202, 176)); f.recess(.5, .05, W - .5, 2.7, .25)
    f.op('awning', .2, W - .2, 3.0, 1.0, .4, (32, 80, 176))
    f.op('sign', .3, 3.05, W - .3, 3.75, 'NHA KHOA', (250, 250, 250), (200, 30, 36), .2, None, 'Răng - Hàm - Mặt')
    z = G
    f.rect(.6, z + .2, W - .6, z + 3.4, (36, 44, 54)); f.glass(.7, z + .3, W - .7, z + 3.3, (210, 212, 214), (44, 56, 70), 4, 3)
    f.arch_mask(.6, z + .2, W - .6, z + 3.8)
    f.text(1.0, z + .9, W - 1.0, z + 1.6, 'NHA KHOA', (220, 30, 36), None)
    bb = f.B(W * .3, z + 1.6, W * .45, z + 3.0); f.d.arc(bb, 200, 340, fill=(40, 120, 220), width=8)
    f.pil(.15, .5, z, z + 3.9, (250, 250, 248)); f.pil(W - .5, W - .15, z, z + 3.9, (250, 250, 248))
    f.band(z + 3.9, z + 4.2, (250, 250, 248))
    z2 = z + 4.2
    f.recess(0, z2, W, f.H, .8)
    f.louvres(.4, z2 + .2, W - .4, f.H - .3, (204, 190, 160), n=4)
    f.op('slab', -.05, W + .05, f.H + .15, .5, .15, 0, 'R6_GREY')


def h_blue(f):             # g : maison bleu-gris, fenêtres en arc à volets, tourelle à droite, pignon
    W = f.W; T = W * .66
    f.shop(.2, .1, W - .2, 2.6, 4); f.recess(.2, .1, W - .2, 2.6, .3)
    f.op('sign', 0, 2.7, W, 4.2, 'SIÊU THỊ MINI', (250, 250, 250), (20, 20, 20), .25, None, 'Hàng nhập khẩu')
    for i in range(3):
        z = G + .6 + i * U
        if i == 0:
            for k in range(3): f.louvres(.25 + k * T / 3, z + .3, .25 + (k + 1) * T / 3 - .35, z + 2.3, (120, 52, 40), True, 1)
        else:
            f.recess(.2, z, T - .1, z + U - .3, .9)
            f.louvres(.5, z + .2, T - .4, z + 2.4, (120, 52, 40), False, 2)
            f.op('balcony', T * .25, T * .8, z, .6, 'bal', .2)
        f.louvres(T + .35, z + .4, W - .35, z + 2.4, (120, 52, 40), True, 1)
        f.band(z + U - .3, z + U - .15, (244, 244, 240))
    f.rect(T - .05, G + .6, T + .05, f.H, (240, 240, 236))
    f.op('tower', T, W, f.H, f.H + 1.8, -3.0, .05, tw_arch_window((120, 52, 40)), 'hip', 1.2)
    f.op('gable', 0, T, f.H, 1.5, 0)


def h_aodai(f):            # h : boutique d'áo dài : vitrine, vitrine haute à mannequins, grand panneau
    W = f.W
    f.shop(.2, .1, W - .2, 2.7, 3, items=False); f.recess(.2, .1, W - .2, 2.7, .5, 'R6_WHITE')
    f.op('sign', 0, 2.75, W, 3.5, 'ÁO DÀI', (250, 250, 250), (200, 30, 36), .2, None, 'May đo')
    z = G
    f.glass(.2, z + .1, W - .2, z + 2.6, (240, 240, 240), (226, 220, 212), 3, refl=False)
    cols = [(200, 40, 70), (240, 240, 230), (60, 150, 90), (230, 90, 120), (200, 160, 60), (90, 60, 160), (230, 60, 60)]
    for i in range(7):
        x = .5 + i * (W - 1) / 6
        f.d.ellipse(f.B(x - .07, z + 2.0, x + .07, z + 2.2), fill=(220, 190, 160))
        p = [f.B(x - .1, z + 1.9, x - .1, z + 1.9)[:2], f.B(x + .1, z + 1.9, x + .1, z + 1.9)[:2], f.B(x + .2, z + .3, x + .2, z + .3)[:2], f.B(x - .2, z + .3, x - .2, z + .3)[:2]]
        f.d.polygon([tuple(q) for q in p], fill=cols[i])
    f.op('sign', 0, G + 2.8, W, G + 5.0, 'ÁO DÀI', (250, 250, 248), (204, 30, 40), .3, None, 'Thời trang')
    f.op('slab', 0, W, f.H, .25, .15)


def h_whitebal(f):         # i : maison blanche, balcons en saillie, menuiseries bois, plantes, terrasse
    W = f.W
    f.rect(.3, .05, W - .3, 2.8, (244, 244, 240)); f.iron(.5, .05, W - .5, 2.6, (226, 226, 222), (190, 190, 186))
    f.recess(.5, .05, W - .5, 2.6, .25); f.plants(.3, W - .3, 2.6, .6)
    for i in range(3):
        z = G + i * U
        f.louvres(.6, z + .2, W - .6, z + 2.6, (126, 76, 42), n=3)
        f.op('balcony', 0, W, z, 1.1, 'steel' if i else 'bal', 0, .2)
        f.plants(.2, W - .2, z + .2, .5)
    f.recess(0, G + 3 * U, W, f.H, 2.0)
    f.glass(.6, G + 3 * U + .3, W - .6, f.H - .4, n=2)
    f.op('slab', -.05, W + .05, f.H + .1, .2, .12, 0, None, 2.0)


def h_lowset(f):           # j : portail coulissant gris, maison basse, étage en retrait
    W = f.W
    f.steelgate(.15, .05, W - .15, 2.4, (150, 152, 150), 2)
    f.recess(0, 2.6, W, f.H, 3.5)
    f.glass(.8, 3.2, W - .8, 5.4, n=3)
    f.op('slab', -.05, W + .05, 2.9, .2, .15, 0, 'R4_TON2', 3.3)


def h_court(f):            # k : cour au manguier : muret, grille, portail vert, vieille maison au fond
    W = f.W
    f.iron(W * .2, .9, W * .55, 1.9, (40, 40, 40), (90, 100, 90)); f.iron(W * .6, .05, W * .95, 2.1, (40, 110, 70), (70, 80, 72))
    f.op('model', 'cay_bang', W * .4, -3, 0, 120)
    old = solid(f.name + 'O', (214, 206, 176))
    f.op('box', 0, W, 0, 6.6, -10.0, -9.0, old)
    f.op('hip', 0, W, 6.6, -9.0, -14, 1.4)


def h_moto(f):             # l : petit atelier, enseigne orange, tabourets
    W = f.W
    f.rect(.1, .05, W - .1, 2.8, (52, 46, 40)); f.recess(.1, .05, W - .1, 2.8, 1.0)
    f.op('sign', 0, 2.85, W, 3.6, 'DẦU NHỚT  SỬA XE', (232, 110, 30), (255, 255, 255), .2)
    f.glass(.6, G + .5, W - .6, G + 2.4, n=2)
    f.op('model', 'ban_ghe_nhua', W / 2, 1.5, 0, 0, 'cycler_sprite')


def h_cosmo(f):            # m : immeuble blanc étroit de 7 niveaux, balcons acier noir, enseignes
    W = f.W
    f.shutter(.3, .05, W - .3, 3.0, (214, 202, 176)); f.recess(.3, .05, W - .3, 3.0, .2)
    f.rect(0, 3.0, W, G, (150, 64, 52)); f.text(.2, 3.05, W - .2, G - .05, 'MỸ PHẨM', (255, 255, 255), None)
    for i in range(6):
        z = G + i * U
        f.recess(0, z, W, z + U - .25, .6)
        f.glass(.3, z + .1, W - .3, z + U - .4, (60, 60, 62), (60, 80, 90), 3)
        f.op('slab', 0, W, z + .05, .9, .2)
        f.op('rail', 0, W, z + .05, .9, 'steel', 0, 1.0)
        if i in (1, 2): f.op('sign', .3, z + 1.1, W - .3, z + 1.7, 'MỸ PHẨM' if i == 1 else 'CÔNG TY TNHH', (250, 250, 250), (200, 30, 36), 1.05)
    f.op('slab', 0, W, f.H, .9, .2)


def h_orange(f):           # n : petite boutique orange
    W = f.W
    f.rect(0, 0, W, 3.6, (224, 122, 46)); f.rect(0, 3.2, W, 3.6, (40, 130, 70))
    f.shutter(.3, .05, W * .7, 2.8, (214, 202, 176)); f.recess(.3, .05, W * .7, 2.8, .2)
    f.rect(W * .74, .05, W - .2, 2.8, (230, 120, 40), dk((230, 120, 40))); f.recess(W * .74, .05, W - .2, 2.8, .2)
    f.text(.4, 2.85, W - .4, 3.15, 'TẠP HOÁ 112', (255, 255, 255), None)
    f.recess(0, 3.6, W, f.H, 1.0); f.glass(.8, 4.2, W - .8, 6.2, n=2)


def h_greengate(f):        # o : portail vert foncé
    W = f.W
    f.steelgate(.2, .05, W - .2, 2.4, (36, 72, 52), 2)


def h_site(f):             # p : chantier : palissade verte, portail, immeuble en construction en retrait
    W = f.W
    x = 0
    while x < W: f.rect(x, 0, x + .06, f.H, (44, 100, 64)); x += .2
    f.rect(.4, .9, 2.0, 1.9, (200, 40, 40)); f.text(.5, 1.0, 1.9, 1.8, 'CÔNG TRÌNH', (250, 230, 120), None)
    f.rect(W * .62, 0, W * .62 + 3.5, f.H, (36, 70, 50))
    for k in range(50):
        x = RNG.uniform(W * .08, W * .3); z = f.H + RNG.uniform(-.6, 0)
        f.d.ellipse(f.B(x - .12, z - .1, x + .12, z + .1), fill=RNG.choice([(220, 60, 140), (200, 40, 120), (70, 130, 60)]))
    f.op('box', 1.0, W - 1.0, 0, 5 * U + 1, -12, -6, 'R6_SITE', 'R6_SITE')
    for i in range(1, 6): f.op('slab', 1.0, W - 1.0, i * U, -5.6, .25, 0, 'R6_CONC', 12)
    f.op('box', 1.0, W - 1.0, 0, 5 * U + 1, -5.4, -5.35, '{R6_SCAF', '{R6_SCAF')
    f.op('box', W * .2, W * .4, 5 * U + 1, 5 * U + 3.5, -10, -8, 'R6_CONC')


def h_alleygate(f):        # q : portail noir d'entrée de cour, panneau rouge
    W = f.W
    f.rect(.2, 1.3, 1.4, 2.2, (200, 32, 36)); f.text(.25, 1.35, 1.35, 2.15, 'THÔNG BÁO', (250, 230, 120), None)
    f.iron(1.6, .05, W - .2, 2.3, (28, 28, 30), (70, 70, 66)); f.recess(1.6, .05, W - .2, 2.3, .2)


def h_106(f):              # r : maison 106 : porche de tuiles, lanternes, enseigne brune en attique
    W = f.W
    f.rect(W * .3, .05, W * .7, 2.6, (96, 40, 30)); f.rect(W * .32, .1, W * .49, 2.5, (124, 52, 38), (70, 30, 20), 2); f.rect(W * .51, .1, W * .68, 2.5, (124, 52, 38), (70, 30, 20), 2)
    f.recess(W * .3, .05, W * .7, 2.6, .4)
    for x in (W * .08, W * .78): f.glass(x, .9, x + W * .14, 2.2, (60, 110, 70), (50, 70, 60), 1)
    f.op('tilecan', W * .22, W * .78, 3.1, 1.1, .5)
    for x in (W * .26, W * .74): f.d.ellipse(f.B(x - .15, 2.1, x + .15, 2.5), fill=(220, 40, 40))
    z = G
    for x0 in (W * .12, W * .56):
        f.glass(x0, z + .5, x0 + W * .32, z + 2.5, (244, 244, 240), (60, 74, 84), 2)
        f.op('tilecan', x0 - .2, x0 + W * .32 + .2, z + 2.9, .6, .35)
    f.rect(.1, G + U + .2, W - .1, f.H - .1, (120, 46, 36))
    f.text(.4, G + U + .5, W - .4, f.H - .4, 'NHÀ HÀNG', (126, 214, 120), None)
    f.rect(.05, G + U + .15, W - .05, G + U + .3, (196, 160, 60))


def h_tower(f):            # s : villa jaune à tourelle (toit en tuiles), balcons à balustres, frontons
    W = f.W; L = W * .5
    f.rect(0, 0, W, G, lt(f.wall, 6))
    f.steelgate(.3, .05, L - .2, 2.7, (130, 124, 110), 2); f.recess(.3, .05, L - .2, 2.7, .3); f.arch_mask(.3, .05, L - .2, 3.3)
    f.shutter(L + .2, .05, W - .3, 2.7, (238, 238, 234)); f.recess(L + .2, .05, W - .3, 2.7, .3); f.arch_mask(L + .2, .05, W - .3, 3.3)
    for x0, x1 in ((.1, L), (L, W - .1)):
        bb = f.B(x0, 3.0, x1, 3.6); f.d.polygon([(bb[0], bb[3]), ((bb[0] + bb[2]) // 2, bb[1]), (bb[2], bb[3])], outline=(240, 236, 226), width=5)
    for i in range(2):
        z = G + i * U
        f.recess(.2, z, W - .2, z + U - .3, 1.0)
        f.glass(.6, z + .2, L - .5, z + 2.6, (244, 240, 230), (60, 70, 80), 3)
        f.glass(L + .5, z + .2, W - .6, z + 2.6, (244, 240, 230), (60, 70, 80), 3)
        f.op('balcony', 0, W, z, .9, 'bal', .3, .2)
        for x in (.2, L, W - .2): f.op('column', x, z + .2, z + U - .3, .75, .3)
        f.band(z + U - .3, z + U, (244, 240, 230))
    f.op('slab', 0, W, f.H + .05, .9, .2, .3)
    f.op('tower', .2, L, f.H, f.H + U, -3.5, .2, tw_arch_window((70, 80, 90)), 'hip', 1.8)
    f.op('gable', L + .2, W - .2, f.H, 1.6, 0, lambda d, w, h: d.ellipse([w // 2 - 10, h // 2 - 4, w // 2 + 10, h // 2 + 16], outline=(170, 150, 110), width=3))


def h_grill(f):            # t : restaurant coréen en rez-de-chaussée, 3 rideaux verts, carrelage gris
    W = f.W; w3 = (W - .6) / 3
    for y in np.arange(0, f.H, .3):
        for x in np.arange((int(y / .3) % 2) * .3, W, .6): f.rect(x, y, x + .6, y + .3, None, (130, 132, 130))
    for k in range(3):
        x0 = .3 + k * w3
        f.shutter(x0 + .1, .05, x0 + w3 - .1, 2.9, (64, 124, 84), False); f.rect(x0 + .1, .05, x0 + w3 - .1, .9, (150, 152, 156))
        f.recess(x0 + .1, .05, x0 + w3 - .1, 2.9, .2)
    f.text(W * .3, 3.0, W * .7, 3.4, 'WELCOME', (236, 190, 40), None)
    for x0 in (.1, W - 1.6): f.op('sign', x0, 3.3, x0 + 1.5, 3.9, 'QUÁN NƯỚNG', (150, 32, 30), (250, 210, 90), .15)
    for x in (.3, W - .3):
        for dd in (-.5, -3.5): f.op('box', x - .05, x + .05, f.H, f.H + 2.6, dd - .05, dd + .05, 'R6_GREY')
    f.op('slab', .2, W - .2, f.H + 2.6, -.4, .1, 0, 'R6_GREY', 3.6)


def h_plot(f):             # u : terrain clos, muret + clôture verte, lagerstroemia
    W = f.W
    f.plants(.2, W - .2, .8, .3)
    f.op('rail', 0, W, f.H, -.1, 'fence', 0, 1.4, 0, False)
    f.op('model', 'bang_lang', W / 2, -2.5, 0, 10)
    f.op('model', 'buisson', W * .25, -1.2, 0, 70, 'cycler_sprite'); f.op('model', 'buisson', W * .75, -1.0, 0, 200, 'cycler_sprite')


def h_korea2(f):           # v : restaurant coréen à enseigne blanche, étage en retrait
    W = f.W
    f.shutter(.4, .05, W - .4, 2.6, (160, 162, 164)); f.recess(.4, .05, W - .4, 2.6, .2)
    f.rect(0, 0, W, 2.6, None)
    f.op('sign', .1, 2.7, W - .1, 3.6, 'NHÀ HÀNG HÀN QUỐC', (250, 250, 250), (30, 30, 30), .25)
    f.recess(0, G, W, f.H, 1.5); f.glass(.6, G + .5, W - .6, f.H - .5, n=3)
    f.ac(W * .2, G + 2.6)


def h_salmon(f):           # w : villa blanche à bandeaux saumon, fenêtres en arc, pignon
    W = f.W; sal = (224, 146, 120)
    for i in range(3):
        z = G + i * U
        f.rect(0, z - .1, W, z + .25, sal)
        f.glass(W * .25, z + .4, W * .75, z + 2.6, (244, 244, 240), (60, 70, 80), 2, arch=True)
        if i < 2: f.op('balcony', W * .1, W * .9, z + .2, .7, 'bal', .25)
    f.rect(W * .3, .05, W * .7, 2.9, (110, 66, 40)); f.arch_mask(W * .3, .05, W * .7, 3.2); f.recess(W * .3, .05, W * .7, 2.9, .3)
    f.op('gable', 0, W, f.H, 1.6, 0, lambda d, w, h: d.ellipse([w // 2 - 9, h // 2 - 4, w // 2 + 9, h // 2 + 14], fill=dk(f.wall, .8)))
    f.op('rail', .4, W - .4, 0, 1.6, 'iron', 0, 1.2, 0, False)
    for x in (.2, W - .2): f.op('column', x, 0, 1.6, 1.6, .35, 'R6_WHITE')


def h_turq(f):             # x : maison turquoise, auvent bleu clair, enseigne blanche
    W = f.W
    f.shutter(.3, .05, W - .3, 2.6, (90, 92, 96)); f.recess(.3, .05, W - .3, 2.6, .2)
    f.op('awning', 0, W, 2.9, 1.0, .35, (120, 180, 230))
    f.op('sign', .3, 3.0, W - .3, 3.65, 'QUÁN ĂN', (250, 250, 250), (30, 30, 30), .5)
    for i in range(2):
        z = G + i * U
        f.glass(.5, z + .4, W - .5, z + 2.6, (244, 244, 240), (60, 80, 84), 3)
        f.op('balcony', 0, W, z, .8, 'bal', 0)
    f.op('slab', 0, W, f.H, .5, .15)


def h_modern(f):           # y : immeuble blanc moderne vitré
    W = f.W
    f.shop(.2, .1, W - .2, 3.0, 4); f.recess(.2, .1, W - .2, 3.0, .4)
    for i in range(4):
        z = G + i * U
        f.glass(.3, z + .2, W - .3, z + U - .3, (200, 204, 206), (80, 110, 130), 4)
    f.op('slab', -.1, W + .1, f.H + .1, .6, .15)


# nom, fonction, largeur mesurée (m), hauteur (m, sans toits), couleur du mur
HOUSES = [
    ('a', h_pergola, 3.6, G + 3 * U + .3, (222, 196, 140)),
    ('b', h_bay, 4.2, G + 4 * U, (230, 200, 120)),
    ('c', h_korea, 7.4, G + 4 * U + 1.4, CREAM),
    ('d', h_office, 3.6, G + 2 * U, (240, 236, 226)),
    ('d2', h_lantern, 4.2, G + 2 * U, (236, 222, 196)),
    ('e', h_villa, 7.8, G + .35 + 4 * U + 1.0, (248, 246, 240)),
    ('f', h_dentist, 6.6, G + 4.2 + 2.6, (246, 246, 244)),
    ('g', h_blue, 6.0, G + .6 + 3 * U, (172, 188, 204)),
    ('h', h_aodai, 4.8, G + 5.2, (246, 246, 244)),
    ('i', h_whitebal, 4.9, G + 3 * U + 3.0, (244, 244, 240)),
    ('j', h_lowset, 5.5, 6.0, (236, 222, 186)),
    ('k', h_court, 6.0, 2.2, (176, 172, 162)),
    ('l', h_moto, 3.2, G + U, (226, 214, 190)),
    ('m', h_cosmo, 4.6, G + 6 * U, (246, 246, 246)),
    ('n', h_orange, 4.4, 6.8, (232, 230, 224)),
    ('o', h_greengate, 2.6, 2.6, (200, 196, 186)),
    ('p', h_site, 16.0, 2.4, (54, 120, 78)),
    # ---- ruelle ----
    ('q', h_alleygate, 3.0, 2.5, (236, 230, 216)),
    ('r', h_106, 5.2, G + U + 1.6, (240, 230, 216)),
    ('s', h_tower, 7.2, G + 2 * U, (232, 212, 160)),
    ('t', h_grill, 6.6, 4.2, (150, 152, 150)),
    # ---- au-delà de la barrière (décor) ----
    ('u', h_plot, 5.0, 1.0, (180, 176, 168)),
    ('v', h_korea2, 6.0, G + U, (164, 92, 72)),
    ('w', h_salmon, 4.6, G + 3 * U, (244, 238, 230)),
    ('x', h_turq, 5.0, G + 2 * U, (110, 196, 176)),
    ('y', h_modern, 6.0, G + 4 * U, (246, 246, 246)),
]
SEG = [(None, 'ALLEY0', 0, 17), ('ALLEY1', 'END', 17, 21), ('END', 'VIS', 21, len(HOUSES))]
TREES = [('cay_bang', 'd', .9), ('bang_lang', 'f', .6), ('cay_bang', 'm', 0), ('bang_lang', 'u', .2), ('cay_bang', 'v', .3)]


def layout():
    pos = dict(ALLEY0=ALLEY[0], ALLEY1=ALLEY[1], END=R.Y_END, VIS=R.Y_VIS)
    out = []
    for s0, s1, i0, i1 in SEG:
        y0 = R.Y_HOUSES if s0 is None else pos[s0]; y1 = pos[s1]
        tot = sum(HOUSES[i][2] for i in range(i0, i1)); y = y0
        for i in range(i0, i1):
            ww = (y1 - y0) * HOUSES[i][2] / tot
            out.append([i, round(y), round(y + ww)]); y += ww
        out[-1][2] = y1
    return out


def houses():
    RNG.seed(6)
    common_tex()
    lay = layout()
    facs = []
    for i, a, b in lay:
        nm, fn, w, H, wall = HOUSES[i]
        f = Fa(i, a, b, H, wall); fn(f); facs.append(f)
    tops = [Z0 + f.H * M for f in facs]
    for n, f in enumerate(facs):
        xb = R.XF - 300 if f.a < 2330 else R.XB
        left = tops[n - 1] if n > 0 and facs[n - 1].b == f.a else (10000 if n == 0 else 0)
        right = tops[n + 1] if n + 1 < len(facs) and facs[n + 1].a == f.b else 0
        build(f, xb, left, right, 'R4_SIDE%d' % (n % 4))
    R.box(R.XB, ALLEY[0], 0, R.XF, ALLEY[1], 34, {'top': 'R6_CONC', 'e': 'R4_SLAB'})
    R.box(R.XF - 520, ALLEY[0], 0, R.XF - 504, ALLEY[1], 200, {'e': 'R4_SIDE1', 'top': 'R4_SLAB'})
    byname = {HOUSES[i][0]: f for f, (i, a, b) in zip(facs, lay)}
    for mdl, hn, t in TREES:
        f = byname[hn]
        R.NEWENT.append(dict(classname='cycler', flags=0, kv={'model': 'models/rue/%s.mdl' % mdl, 'angles': '0 %d 0' % RNG.randrange(360)},
                             origin=(1160, f.a + (f.b - f.a) * t, 32)))
    houses_south()
    print('v5 : maisons', len(lay), [(HOUSES[i][0], round((b - a) / M, 1)) for i, a, b in lay])


def trees_and_poles(ents):
    """Parc : motif de l'existant décalé ; poteaux électriques. Les arbres de trottoir sont placés par houses()."""
    src = [e for e in ents if e['kv'].get('model', '').endswith('.mdl') and e['origin'][0] > 1650 and -100 <= e['origin'][1] < 2300]
    for shift in (2500, 5000):
        for e in src:
            x, y, z = e['origin']
            if R.Y_JOIN + 40 < y + shift < R.Y_VIS - 40 and x < R.shore_x(y + shift) - 60:
                R.NEWENT.append(dict(classname=e['classname'], flags=0, kv=dict(e['kv']), origin=(x, y + shift, z)))
    for y in range(R.Y_JOIN + 300, R.Y_VIS, 1100):
        if not (ALLEY[0] - 40 < y < ALLEY[1] + 40):
            R.NEWENT.append(dict(classname='cycler_sprite', flags=0, kv={'model': 'models/rue/cot_dien.mdl', 'angles': '0 0 0'}, origin=(1176, y, 32)))
    trees_south(ents)


# ================================================================== tronçon SUD (100 m au sud de la map d'origine)
# La rue d'origine s'arrête à y = -768 (lat. 20.94126). On la prolonge de 100 m vers le sud (jusqu'à YS), avec
# une rue transversale à l'ouest (lat. ≈ 20.94081) et un peu de décor après la barrière (jusqu'à YSV).
YS = -768 - 3937           # fin du tronçon jouable (barrière)
YSV = -5300                # décor au-delà de la barrière
SIDE = (-2968, -2732)      # rue transversale (côté ouest)
X0S, X1S = 240, 3700       # enveloppe de ciel du tronçon sud
LAKE_S = [(-768, 2347), (-3480, 2416), (-4352, 2641), (-4830, 3631)]   # rive du lac (OSM, recalée)


def shore_s(y):
    if y <= LAKE_S[-1][0]: return 3600
    for (ya, xa), (yb, xb) in zip(LAKE_S, LAKE_S[1:]):
        if yb <= y <= ya: return xa + (y - ya) * (xb - xa) / (yb - ya)
    return LAKE_S[0][1]


def front(f, w, h, fn):
    """Texture dessinée pour une face de volume (tour en retrait, villa au fond de la cour)."""
    n = f.name + 'T%d' % len([k for k in R.TEX if k.startswith(f.name + 'T')])
    im = R.img(R.plaster(max(16, int(w * 40)), max(16, int(h * 40)), f.wall, .6)); fn(ImageDraw.Draw(im), im.width, im.height)
    R.TEX[n] = im
    return n


def win_grid(cols, rows, frame=(236, 236, 232), gl=(60, 74, 84), wfrac=.6, band=None):
    def dr(d, w, h):
        cw, rh = w / cols, h / rows
        for j in range(rows):
            if band: d.rectangle([0, int(j * rh), w, int(j * rh + rh * .12)], fill=band)
            for i in range(cols):
                x0 = int(i * cw + cw * (1 - wfrac) / 2); x1 = int((i + 1) * cw - cw * (1 - wfrac) / 2)
                y0 = int(j * rh + rh * .25); y1 = int(j * rh + rh * .85)
                d.rectangle([x0 - 2, y0 - 2, x1 + 2, y1 + 2], fill=frame); d.rectangle([x0 + 2, y0 + 2, x1 - 2, y1 - 2], fill=gl)
                d.line([(x0 + x1) // 2, y0, (x0 + x1) // 2, y1], fill=frame, width=2)
    return dr


def s_blue(f):             # sa : maison blanche, rideau gris cadré de bleu, auvent vert, pignon décoré
    W = f.W; blue = (40, 96, 190)
    f.rect(0, 0, W, 3.0, (236, 236, 232)); f.rect(.15, .05, .45, 3.0, blue); f.rect(W - .45, .05, W - .15, 3.0, blue)
    f.shutter(.5, .05, W - .5, 2.8, (176, 178, 180)); f.recess(.5, .05, W - .5, 2.8, .25)
    f.op('awning', -.05, W + .05, 3.15, 1.0, .35, (40, 130, 80))
    for i in range(2):
        z = G + i * U
        f.glass(W * .22, z + .5, W * .78, z + 2.5, (238, 238, 236), (70, 90, 110), 2)
        f.rect(W * .2, z + .3, W * .8, z + .45, (220, 220, 216))
        f.band(z + U - .25, z + U - .05, (244, 244, 240))
    f.op('slab', -.05, W + .05, f.H, .35, .15, 0, 'R6_WHITE')
    f.op('gable', .2, W - .2, f.H, 1.4, 0, lambda d, w, h: (d.ellipse([w // 2 - 12, h // 2 - 6, w // 2 + 12, h // 2 + 14], outline=(40, 96, 190), width=4),
                                                         d.line([12, h - 8, w - 12, h - 8], fill=(40, 96, 190), width=3)))


def s_pho(f):              # sb : restaurant de phở, deux bandeaux d'enseigne (orange et jaune), auvent vert
    W = f.W
    f.rect(0, 0, W, 2.7, (180, 40, 36))
    f.glass(.3, .1, W - .3, 2.5, (186, 50, 40), (70, 64, 56), 3); f.recess(.3, .1, W - .3, 2.5, .3)
    f.op('awning', 0, W, 2.75, .9, .3, (40, 130, 80))
    f.op('sign', 0, 2.8, W, 3.6, 'PHỞ BÒ', (226, 90, 30), (255, 250, 230), .15, None, 'Phở - Cơm - Bún')
    f.op('sign', 0, 3.65, W, 4.6, 'LẨU CHÁO', (240, 200, 40), (150, 30, 20), .25, None, 'Cơm niêu - Gà mẹt')
    z = G + U
    f.glass(W * .2, z + .3, W * .8, z + 2.4, (238, 232, 214), (64, 76, 80), 3)
    f.op('slab', -.1, W + .1, f.H, .5, .15, 0, 'R6_WHITE')
    f.op('hip', .2, W - .2, f.H, .2, -4, 1.4, 'R6_GTILE')


def s_ramen(f):            # sc : restaurant de nouilles, bandeau en bois orangé, tour étroite vitrée en retrait
    W = f.W
    f.rect(0, 0, W, 2.8, (70, 58, 48))
    f.glass(.3, .1, W - .3, 2.6, (60, 50, 44), (96, 100, 96), 4); f.recess(.3, .1, W - .3, 2.6, .35)
    f.rect(0, 2.8, W, 3.9, (176, 96, 46))
    for x in np.arange(.1, W, .25): f.rect(x, 2.85, x + .03, 3.85, (150, 78, 36))
    bb = f.B(.3, 2.95, 1.1, 3.75); f.d.ellipse(bb, fill=(250, 246, 236))
    f.text(1.3, 2.95, W - .3, 3.75, 'MÌ RAMEN', (250, 246, 236), None)
    z = G + .2
    f.glass(.5, z + .3, W * .55, z + 2.4, (60, 60, 62), (70, 84, 90), 3); f.ac(W * .62, z + 1.0)
    f.op('slab', -.05, W + .05, f.H, .4, .15, 0, 'R6_GREY')
    T = front(f, 3.2, 3 * U, win_grid(1, 3, (40, 40, 42), (54, 66, 76), .75, (70, 66, 60)))
    f.op('box', W - 3.4, W - .2, f.H, f.H + 3 * U, -3.5, -1.2, 'R6_DARK', T)
    f.op('slab', W - 3.5, W - .1, f.H + 3 * U + .2, -.9, .2, 0, 'R6_WHITE', 2.8)


def s_glasses(f):          # sd : opticien, vitrine entre poteaux blancs, grande enseigne blanche et rose
    W = f.W
    f.rect(0, 0, W, 3.0, (240, 240, 238))
    for x0, x1 in ((.4, W * .48), (W * .52, W - .4)):
        f.glass(x0, .1, x1, 2.8, (230, 230, 228), (110, 126, 130), 2); f.recess(x0, .1, x1, 2.8, .3)
    f.pil(.05, .35, 0, 3.0, (248, 248, 246), False); f.pil(W - .35, W - .05, 0, 3.0, (248, 248, 246), False)
    f.op('sign', 0, 3.0, W * .6, 4.2, 'KÍNH MẮT', (250, 250, 250), (110, 110, 110), .25, None, 'Kính áp tròng')
    f.op('sign', W * .6, 3.05, W, 3.65, 'KHÁM MẮT', (232, 92, 130), (255, 255, 255), .2)
    z = G + .5
    f.glass(W * .15, z + .3, W * .45, z + 2.3, (236, 236, 232), (70, 84, 96), 2)
    f.glass(W * .55, z + .3, W * .85, z + 2.3, (236, 236, 232), (70, 84, 96), 2)
    f.op('slab', -.05, W + .05, f.H, .3, .15, 0, 'R6_GREY')
    f.op('box', .3, W - .3, f.H, f.H + 2.6, -6, -3, 'R6_GREY', front(f, W - .6, 2.6, win_grid(2, 1)))


def s_shop_gable(f):       # se : boutique à enseigne bleue, balcon à balustres, loggia fleurie, fronton
    W = f.W
    f.rect(0, 0, W, G, (226, 210, 170))
    f.shutter(.6, .05, W - .6, 2.6, (226, 206, 160)); f.recess(.6, .05, W - .6, 2.6, .25)
    for x0 in (.1, W - .55): f.rect(x0, .3, x0 + .45, 2.4, (190, 200, 60)); f.rect(x0 + .05, .4, x0 + .4, 1.4, (60, 130, 70))
    f.op('sign', .2, 2.75, W - .2, 3.55, 'CỬA HÀNG', (30, 80, 190), (255, 255, 255), .2)
    z = G
    f.rect(.4, z + .2, W - .4, z + 2.6, (230, 214, 180)); f.louvres(W * .25, z + .3, W * .75, z + 2.5, (130, 60, 40), n=2)
    f.op('balcony', 0, W, z + .05, .6, 'bal', 0, .2)
    z = G + U
    f.recess(.35, z, W - .35, z + U - .3, 1.6)
    f.glass(W * .3, z + .3, W * .7, z + 2.4, (230, 214, 180), (60, 64, 60), 2)
    f.op('slab', 0, W, z + .05, .6, .2, 0, 'R6_GREY'); f.op('box', .1, W - .1, z + .05, z + .5, .2, .6, 'R6_GREY')
    f.plants(.2, W - .2, z + .5, .4)
    for x in (.18, W - .18): f.op('column', x, z + .05, z + U - .3, .1, .3, 'R6_WHITE')
    f.op('slab', -.1, W + .1, f.H, .7, .2, 0, 'R6_GREY')
    f.op('gable', 0, W, f.H, 1.6, .5, lambda d, w, h: d.ellipse([w // 2 - 14, h // 2 - 4, w // 2 + 14, h // 2 + 16], outline=(150, 140, 120), width=4))


def s_redwhite(f):         # sf : grande maison blanche à bandeaux rouges, balcons, piliers en pierre au RDC
    W = f.W; red = (176, 62, 60); L = W * .62
    f.rect(0, 0, W, G, (120, 86, 66))
    for x0, x1 in ((.5, L - .25), (L + .25, W - .5)):
        f.shutter(x0, .05, x1, 2.9, (188, 190, 190)); f.recess(x0, .05, x1, 2.9, .25)
    for x in (.05, L - .2, W - .45): f.pil(x, x + .4, 0, G, (140, 104, 80), False)
    f.rect(0, G - .35, W, G, red)
    for i in range(4):
        z = G + i * U
        f.rect(L - .05, z, L + .25, z + U, red); f.rect(0, z, .2, z + U, red)
        f.glass(.6, z + .3, L - .5, z + 2.6, (244, 244, 240), (90, 100, 110), 3)
        f.glass(L + .6, z + .3, W - .6, z + 2.6, (244, 244, 240), (90, 100, 110), 1, 3)
        f.op('balcony', .1, L, z, .9, 'steel', 0, .25)
        f.rect(0, z + U - .3, L + .25, z + U, red)
    f.op('slab', 0, L + .2, f.H + .05, .9, .2, 0, 'R6_WHITE')
    for x in (.3, L - .2):
        f.op('box', x - .06, x + .06, f.H, f.H + 2.5, .7, .82, 'R6_GREY')
    f.op('slab', 0, L + .2, f.H + 2.5, .9, .1, 0, 'R6_GREY', 2)


def s_studio(f):           # sg : studio photo, grande enseigne blanche, étages couverts d'un filet noir
    W = f.W
    f.rect(0, 0, W, 3.0, (240, 240, 238))
    f.shutter(.5, .05, W - .5, 2.7, (214, 204, 180)); f.recess(.5, .05, W - .5, 2.7, .3)
    f.op('sign', 0, 2.9, W, 4.3, 'CHỤP ẢNH', (250, 250, 250), (210, 40, 40), .3, None, 'Studio gia đình')
    f.rect(.1, 4.4, W - .1, f.H - .2, (26, 26, 28))
    for x in np.arange(.2, W - .2, .5): f.rect(x, 4.4, x + .03, f.H - .2, (44, 44, 46))
    f.op('slab', -.05, W + .05, f.H + .05, .5, .15, 0, 'R6_WHITE')


def s_corner(f):           # sh : immeuble orange d'angle, bandes vitrées, tour ronde vitrée côté rue transversale
    W = f.W; o = (232, 116, 72)
    f.rect(0, 0, W, f.H, o)
    f.rect(.4, .05, 2.4, 2.8, (64, 56, 48)); f.recess(.4, .05, 2.4, 2.8, .8)
    f.shutter(2.8, .05, W * .58, 2.8, (170, 172, 174)); f.recess(2.8, .05, W * .58, 2.8, .25)
    f.glass(W * .62, .1, W - .4, 2.7, (236, 236, 232), (150, 136, 130), 2); f.recess(W * .62, .1, W - .4, 2.7, .3)
    f.band(3.1, 3.5, dk(o, .9))
    for i in range(2):
        z = G + .6 + i * U
        f.glass(2.6, z + .2, W - .2, z + 2.3, (240, 240, 236), (196, 194, 196), 6, refl=False)
        f.op('slab', 2.4, W, z, .25, .25, 0, f.flat)
        f.ac(W * .62, z + 2.45 - U if i else z - .6)
    f.recess(0, G + .6 + 2 * U, W, f.H, 1.2)
    f.glass(2.8, G + .6 + 2 * U + .3, W - .6, f.H - .5, (236, 236, 232), (80, 90, 96), 3)
    f.op('slab', -.1, W + .1, f.H + .1, .6, .3, 0, f.flat)
    f.op('bay', 0, 2.4, G, f.H, .6, 1.0)
    f.op('slab', 0, 2.4, f.H + .3, .8, .3, 1.0, f.flat)


def s_clinic(f):           # si : clinique dentaire : mur de clôture, portail blanc, auvent en tuiles, villa jaune au fond
    W = f.W
    f.rect(0, 0, W, f.H, (238, 236, 228))
    f.iron(W * .3, .05, W * .7, 2.3, (236, 236, 230), (90, 80, 70)); f.recess(W * .3, .05, W * .7, 2.3, .2)
    f.rect(W * .74, .6, W - .3, 1.8, (40, 90, 96)); f.text(W * .75, .7, W - .32, 1.7, 'NHA KHOA', (250, 250, 250), None)
    f.op('tilecan', W * .26, W * .74, 3.1, .7, .45)
    f.op('sign', .2, 2.3, W * .28, 3.0, 'NHA KHOA', (250, 250, 250), (200, 30, 36), .15)
    def villa(d, w, h):
        u = h / 3
        for j in range(3):
            d.rectangle([0, int(j * u), w, int(j * u + 8)], fill=(214, 190, 130))
            d.rectangle([int(w * .3), int(j * u + u * .25), int(w * .7), int(j * u + u * .9)], fill=(110, 60, 40))
        d.rectangle([int(w * .2), int(u * 1.75), int(w * .8), int(u * 2)], fill=(244, 240, 226))
    f.op('box', .3, W - .3, 0, G + 2 * U, -5.5, -4.5, solid(f.name + 'V', (226, 206, 150)), front(f, W - .6, G + 2 * U, villa))
    f.op('balcony', W * .2, W * .8, G + U, -3.8, 'bal', 0, .2)
    f.op('gable', .3, W - .3, G + 2 * U, 1.8, -4.5, lambda d, w, h: d.rectangle([w // 2 - 16, h // 2, w // 2 + 16, h - 10], fill=(170, 80, 60)))


def s_minimart(f):         # sj : supérette : rideaux verts, cadre et enseigne rouges, étages vitrés gris
    W = f.W; red = (210, 36, 40)
    f.rect(0, 0, W, 3.6, red)
    for x0, x1 in ((.4, W / 2 - .05), (W / 2 + .05, W - .4)):
        f.shutter(x0, .05, x1, 2.7, (60, 130, 90), False); f.recess(x0, .05, x1, 2.7, .25)
    f.op('sign', 0, 2.8, W, 3.7, 'MINI MART', red, (255, 255, 255), .25, None, 'Cửa hàng tiện lợi')
    for i in range(3):
        z = G + i * U
        f.glass(.3, z + .2, W - .3, z + U - .3, (220, 222, 222), (120, 136, 146), 4, 2)
        if i == 0: f.op('rail', .1, W - .1, z, .4, 'steel')
        f.rect(0, z + U - .3, W, z + U, (196, 200, 200))
    f.op('slab', -.05, W + .05, f.H + .05, .6, .2, 0, 'R6_GREY')


def s_gap(f):              # sk : parcelle vide en chantier, mur mitoyen gris au fond
    W = f.W
    f.op('box', 0, W, 0, 4.0, -12, -11.6, 'R6_CONC')
    f.op('box', 0, .3, 0, 9.0, -11.6, 0, 'R6_GREY'); f.op('box', W - .3, W, 0, 6.0, -11.6, 0, 'R6_GREY')
    f.op('box', W * .3, W * .7, 0, .5, -3, -1.5, 'R6_CONC')
    f.op('model', 'buisson', W * .5, -6, 0, 40, 'cycler_sprite')


def s_studio186(f):        # sl : studio à bardage blanc et gris, enseigne noire verticale, maison rose derrière
    W = f.W
    for k, x in enumerate(np.arange(0, W, .6)): f.rect(x, 0, x + .58, f.H, (236, 236, 236) if k % 2 else (200, 202, 204))
    f.shutter(.5, .05, W - .5, 2.6, (200, 200, 196)); f.recess(.5, .05, W - .5, 2.6, .25)
    f.rect(.3, 2.8, 1.4, f.H - .3, (24, 24, 26)); f.text(.35, 3.0, 1.35, 3.8, 'STUDIO', (250, 250, 250), None)
    f.rect(W - .9, 2.8, W - .6, f.H - .3, (24, 24, 26))
    T = front(f, W, 3 * U, win_grid(1, 3, (236, 230, 220), (110, 60, 40), .5, (200, 140, 120)))
    f.op('box', 0, W, f.H, G + 3 * U, -4, -1, 'R4_SIDE2', T)


def s_star(f):             # sm : maison à frontons orange étoilés, portes en grille dorée, balcons rouges
    W = f.W; red = (170, 60, 44)
    def star(d, w, h):
        cx, cy, r = w // 2, h // 2 + 4, min(w, h) // 4
        pts = [(cx + (r if k % 2 == 0 else r // 3) * math.cos(math.pi / 2 + k * math.pi / 4), cy - (r if k % 2 == 0 else r // 3) * math.sin(math.pi / 2 + k * math.pi / 4)) for k in range(8)]
        d.polygon(pts, fill=(220, 180, 60)); d.line([8, h - 6, w // 2, 8, w - 8, h - 6], fill=(224, 120, 50), width=5)
    f.rect(0, 0, W, G, (226, 212, 190))
    f.gold(.3, .05, W - .3, 2.8, 3); f.recess(.3, .05, W - .3, 2.8, .25)
    f.op('gable', -.05, W + .05, 2.9, 1.0, .4, star)
    for i in range(3):
        z = G + i * U
        f.louvres(W * .55, z + .2, W * .85, z + 2.4, (150, 40, 30), n=2)
        f.glass(W * .12, z + .9, W * .42, z + 2.3, (240, 240, 236), (60, 70, 80), 2)
        f.op('balcony', 0, W, z, .8 if i % 2 == 0 else .5, 'iron', 0, .2, 'R6_RED')
    f.op('slab', 0, W, f.H, .8, .2, 0, 'R6_RED')
    f.op('gable', 0, W, f.H, 1.5, .3, star)
    f.op('box', W * .6, W + .6, G, f.H + 1.0, -3, -.2, solid(f.name + 'P', (214, 180, 160)), front(f, W * .4 + .6, f.H + 1 - G, win_grid(1, 4, (236, 230, 220), (120, 50, 40), .5)))


def s_villa(f):            # sn : villa moderne grise, dalles blanches, garde-corps vitrés, clôture grise devant
    W = f.W
    f.rect(0, 0, W, f.H, (90, 94, 98))
    f.steelgate(.2, .05, W - .2, 2.2, (110, 114, 118), 4)
    def facade(d, w, h):
        u = h / 3
        for j in range(3):
            d.rectangle([0, int(j * u), w, int(j * u + 10)], fill=(236, 236, 232))
            for i in range(4):
                x0 = int(w * (.06 + i * .235)); x1 = int(x0 + w * .2)
                d.rectangle([x0, int(j * u + u * .2), x1, int(j * u + u * .95)], fill=(210, 206, 196)); d.rectangle([x0 + 3, int(j * u + u * .22), x1 - 3, int(j * u + u * .93)], fill=(150, 146, 140))
        d.rectangle([0, int(2 * u + 10), w, h], fill=(40, 42, 48))
    vf = front(f, W - .4, 3 * U, facade)
    f.op('box', .2, W - .2, 0, 3 * U, -6, -4, solid(f.name + 'V', (96, 100, 106)), vf)
    for j in (1, 2, 3):
        f.op('slab', 0, W, j * U, -3.0, .3, 0, 'R6_WHITE', 3.2)
        if j < 3: f.op('rail', .3, W - .3, j * U, -3.2, 'steel', 0, 1.0, 0.8)
    f.op('rail', 0, W, 0, -.05, 'steel', 0, 2.2, .3, False)


def s_baytall(f):          # so : immeuble gris étroit, bow-windows vitrés sur 4 niveaux, petit fronton au RDC
    W = f.W
    f.shutter(.4, .05, W - .4, 2.6, (210, 196, 168)); f.recess(.4, .05, W - .4, 2.6, .25)
    f.op('gable', .2, W - .2, 2.9, .9, .4)
    f.op('slab', 0, W, 2.9, .4, .15, 0, 'R6_WHITE')
    for i in range(4):
        z = G + .3 + i * U
        f.op('bay', .3, W - .3, z, z + U - .4, .9, .4)
        f.op('slab', .2, W - .2, z, 1.0, .2, .4, 'R6_WHITE')
    f.op('balcony', .3, W - .3, f.H - .1, 1.0, 'bal', .4)
    f.recess(0, f.H - U, W, f.H, .5); f.arch_mask(W * .3, f.H - 2.6, W * .7, f.H - .4)


def s_battery(f):          # sp : immeuble gris à vitrages verts, enseigne bleue d'atelier au RDC
    W = f.W
    f.rect(0, 0, W * .3, 3.0, (40, 130, 80))
    f.shutter(W * .32, .05, W - .3, 2.7, (150, 152, 150)); f.recess(W * .32, .05, W - .3, 2.7, .3)
    f.op('sign', 0, 2.8, W, 3.5, 'ẮC QUY', (30, 70, 160), (250, 220, 60), .15, None, 'Sửa chữa ô tô')
    for i in range(4):
        z = G + i * U
        f.glass(.3, z + .2, W - .3, z + U - .3, (180, 190, 186), (70, 150, 120), 3, 2)
        f.ac(.3, z + .1)
    f.op('slab', 0, W, f.H, .3, .2, 0, 'R6_GREY')


def s_beige(f):            # sq : maison crème à liserés orange, balcons à allège pleine, toit-terrasse vert
    W = f.W; o = (226, 140, 60)
    f.rect(0, 0, W, G, (236, 232, 220))
    f.glass(.3, .1, W * .5, 2.7, (210, 210, 206), (80, 84, 86), 2); f.recess(.3, .1, W * .5, 2.7, .3)
    f.iron(W * .55, .05, W - .3, 2.7, (120, 110, 90), (70, 66, 60)); f.recess(W * .55, .05, W - .3, 2.7, .3)
    for i in range(3):
        z = G + i * U
        f.louvres(W * .15, z + .3, W * .45, z + 2.5, (120, 80, 60), n=2); f.louvres(W * .55, z + .3, W * .85, z + 2.5, (120, 80, 60), n=2)
        f.rect(0, z - .1, .12, z + U, o); f.rect(W - .12, z - .1, W, z + U, o)
        if i < 2:
            f.op('box', 0, W, z, z + 1.0, 0, 1.0, solid(f.name + 'B', (240, 230, 200)))
            f.op('box', 0, W, z + 1.0, z + 1.1, -.05, 1.05, solid(f.name + 'O', o))
            f.op('rail', .1, W - .1, z + 1.1, 1.0, 'steel', 0, .3)
    z = G + 3 * U
    f.rect(0, z, W, f.H, (240, 232, 206)); f.rect(0, z, W, z + .15, o)
    for k in range(5): f.rect(.4 + k * (W - .8) / 5, z + .4, .4 + k * (W - .8) / 5 + .45, z + .85, (60, 60, 60))
    f.op('slab', -.1, W + .1, f.H + .1, .5, .15, 0, 'R6_GTILE')
    f.op('box', .2, W - .2, f.H, f.H + 2.2, -4, -.5, solid(f.name + 'T', (90, 120, 100)))


def s_hotpot(f):           # sr : restaurant de fondue, RDC en pierre sombre, enseigne rouge à l'étage, balcons noirs
    W = f.W
    for y in np.arange(0, G, .4):
        f.rect(0, y, W, y + .4, (92, 84, 80) if int(y / .4) % 2 else (110, 100, 94))
    f.glass(.5, .1, W - .5, 2.6, (40, 40, 42), (64, 80, 84), 2); f.recess(.5, .1, W - .5, 2.6, .3)
    f.op('sign', 0, 2.75, W, 3.6, 'QUÁN LẨU', (150, 40, 36), (250, 250, 250), .15, None, 'Lẩu - Nướng')
    for i in range(3):
        z = G + i * U
        f.rect(0, z, W, z + U, (70, 70, 72))
        f.glass(.4, z + .2, W - .4, z + U - .4, (36, 36, 38), (60, 72, 80), 3)
        f.op('slab', 0, W, z + .05, .8, .2, 0, 'R6_GREY')
        if i == 0: f.op('sign', 0, z + .1, W, z + .9, 'LẨU NƯỚNG', (200, 30, 36), (255, 255, 255), .85)
        else: f.op('rail', 0, W, z + .05, .8, 'steel')
    f.op('slab', 0, W, f.H, .8, .2, 0, 'R6_GREY'); f.op('rail', 0, W, f.H, .8, 'steel')


def s_fence(f):            # ss : long mur de clôture crème devant une parcelle vide
    W = f.W
    for x in np.arange(0, W, 2.0): f.rect(x, 0, x + .3, f.H, (226, 214, 180))
    f.rect(0, f.H - .15, W, f.H, (210, 196, 160))
    for k in range(40):
        x = RNG.uniform(0, W); z = RNG.uniform(0, .6); f.d.ellipse(f.B(x - .08, z - .06, x + .08, z + .06), fill=(170, 150, 120))


# du sud au nord : segment entre la barrière et la rue transversale, puis entre la rue transversale et la map d'origine
HOUSES_S = [
    # ---- au-delà de la barrière (décor)
    ('sx1', h_whitebal, 5.0, G + 3 * U + 3.0, (236, 214, 206)),
    ('sx2', h_salmon, 5.0, G + 3 * U, (240, 236, 220)),
    ('sx3', h_turq, 5.0, G + 2 * U, (210, 200, 170)),
    # ---- barrière → rue transversale
    ('sp', s_battery, 5.0, G + 4 * U, (176, 178, 176)),
    ('so', s_baytall, 5.2, G + .3 + 4 * U + 1.2, (176, 176, 172)),
    ('sn', s_villa, 10.5, 2.4, (90, 94, 98)),
    ('sm', s_star, 4.6, G + 3 * U, (244, 242, 236)),
    ('sl', s_studio186, 3.6, G + 1.6, (236, 236, 236)),
    ('sk', s_gap, 4.0, .3, (170, 168, 160)),
    ('sj', s_minimart, 4.6, G + 3 * U, (190, 196, 198)),
    ('si', s_clinic, 5.2, 2.6, (238, 236, 228)),
    # ---- rue transversale → map d'origine
    ('sh', s_corner, 9.0, G + .6 + 3 * U, (232, 116, 72)),
    ('sg', s_studio, 4.6, G + 4 * U, (240, 240, 238)),
    ('sf', s_redwhite, 7.0, G + 4 * U, (244, 244, 240)),
    ('se', s_shop_gable, 4.4, G + 2 * U, (230, 214, 180)),
    ('sd', s_glasses, 6.2, G + U + .5, (180, 180, 176)),
    ('sb', s_pho, 5.0, G + 2 * U, (238, 232, 214)),
    ('sc', s_ramen, 6.6, G + U, (86, 80, 72)),
    ('sa', s_blue, 4.6, G + 2 * U, (240, 240, 238)),
    # ---- à la place du panneau photo de la map d'origine (y -768 → -128)
    ('sq', s_beige, 5.0, G + 3 * U + 1.0, (240, 232, 206)),
    ('sr', s_hotpot, 4.6, G + 3 * U, (70, 70, 72)),
    ('ss', s_fence, 6.6, 2.8, (226, 214, 180)),
]
SEG_S = [(YSV, YS, 0, 3), (YS, SIDE[0], 3, 11), (SIDE[1], -128, 11, len(HOUSES_S))]
TREES_S = [('cay_bang', 'sh', .15), ('cay_bang', 'sg', .1), ('cay_bang', 'sd', .45), ('cay_bang', 'sj', .3), ('cay_bang', 'sm', .1),
           ('bang_lang', 'si', .5), ('cay_bang', 'so', .5), ('cay_bang', 'sx2', .5), ('cay_bang', 'ss', .5), ('bang_lang', 'ss', .85)]


def south_tex():
    T = R.TEX
    a = np.zeros((64, 128, 3), np.float32) + (60, 120, 80)
    im = R.img(a + R.noise(128, 64, 8)[..., None]); d = ImageDraw.Draw(im)
    for y in range(0, 64, 8): d.line([0, y + 7, 128, y + 7], fill=(36, 80, 50), width=2)
    T['R6_GTILE'] = im
    T['R6_RED'] = R.img(R.plaster(64, 64, (170, 60, 44), .5))
    im = R.img(R.plaster(512, 192, (214, 206, 190), .8)); d = ImageDraw.Draw(im)
    for k, (x0, x1, col) in enumerate(((0, 150, (226, 200, 150)), (150, 330, (236, 236, 230)), (330, 512, (200, 170, 150)))):
        d.rectangle([x0, 20 + 12 * (k % 2), x1, 192], fill=col)
        for j in range(3):
            for i in range(2):
                xa = x0 + 20 + i * (x1 - x0 - 40) // 2; d.rectangle([xa, 40 + j * 50 + 12 * (k % 2), xa + (x1 - x0 - 80) // 2, 70 + j * 50 + 12 * (k % 2)], fill=(80, 90, 100))
        d.rectangle([x0 + 20, 172, x1 - 20, 192], fill=(150, 150, 150))
    T['R6_BACKDROP'] = im


def south_street():
    box, prism = R.box, R.prism
    y0, y1 = YSV, -768
    box(1192, y0, 0, 1536, y1, 24, {'top': 'PAVEMENT001'})
    box(1184, y0, 0, 1192, y1, 32, {'top': 'SILO2_WET1B', 'e': 'SILO2_WET1B'})
    box(1088, y0, 0, 1184, SIDE[0], 32, {'top': 'OPT_CUGROUNDA'})
    box(1088, SIDE[1], 0, 1184, y1, 32, {'top': 'OPT_CUGROUNDA'})
    box(1088, SIDE[0], 0, 1184, SIDE[1], 28, {'top': 'OPT_CUGROUNDA', 's': 'R6_CONC', 'n': 'R6_CONC'})
    box(1536, y0, 0, 1544, y1, 32, {'top': 'PAVEMENT001', 'w': 'PAVEMENT001'})
    box(1544, y0, 0, 1632, y1, 32, {'top': 'OPT_CUGROUNDA'})
    box(1632, y0, 0, 1696, y1, 32, {'top': 'MILGROUND005'})
    # rue transversale (vers l'ouest) et fond de décor
    box(320, SIDE[0], 0, 1088, SIDE[1], 24, {'top': 'PAVEMENT001'})
    box(300, SIDE[0] - 200, 0, 320, SIDE[1] + 200, 420, {'e': ('R6_BACKDROP', 'fit'), 'top': 'R4_SLAB'})
    for ya, yb in ((SIDE[0] - 16, SIDE[0]), (SIDE[1], SIDE[1] + 16)):
        box(320, ya, 0, R.XB, yb, 300, {'all': 'R4_SIDE1', 'top': 'R4_SLAB'})
    # parc, quai, garde-corps, eau
    ys = list(range(y0, y1, 400)) + [y1]
    for a, b in zip(ys, ys[1:]):
        sa, sb = shore_s(a), shore_s(b)
        prism([(1696, a), (sa - 16, a), (sb - 16, b), (1696, b)], 0, 32, 'MILGROUND002', 'MILGROUND002')
        prism([(sa - 16, a), (sa, a), (sb, b), (sb - 16, b)], R.Z_WATER - 40, 40, 'R4_STONE', 'R4_STONE')
        if max(sa, sb) < 3590:
            prism([(sa, a), (sa + 2, a), (sb + 2, b), (sb, b)], 40, 88, 'NULL', lambda i: '{R4_LRAIL' if i in (1, 3) else 'NULL')
            prism([(sa, a), (X1S, a), (X1S, b), (sb, b)], R.Z_WATER - 32, R.Z_WATER, 'R4_WATER', 'NULL', top_scale=4.0)
        prism([(sa, a), (sa + 32, a), (sb + 32, b), (sb, b)], 0, 1000, 'CLIP', 'CLIP')
    # raccord avec la map d'origine (bande y -896..-768 à l'est du mur du parc)
    s0 = shore_s(-768)
    box(2048, -896, 0, 2176, -768, 32, {'top': 'MILGROUND002'})
    box(2240, -896, 0, s0 - 16, -768, 32, {'top': 'MILGROUND002'})
    box(s0 - 16, -896, R.Z_WATER - 40, s0, -768, 40, {'all': 'R4_STONE'})
    box(s0, -896, R.Z_WATER - 32, X1S, -768, R.Z_WATER, {'top': ('R4_WATER', 4.0)})
    # barrière de fin + mur invisible
    for xa, xb in ((1096, 1176), (1210, 1520), (1552, 1690)):
        box(xa, YS - 6, 32 if xa != 1210 else 24, xb, YS, 72, {'s': ('R4_BARRIER', 'fit'), 'n': ('R4_BARRIER', 'fit'), 'top': 'R4_SLAB'})
    box(1088, YS - 8, 0, 3600, YS, 1000, {'all': 'CLIP'})
    # enveloppe de ciel
    S = {'all': 'SKY'}
    box(-3526, -960, -64, X0S, -896, 1088, S)            # reste du mur sud d'origine, à l'ouest
    box(2176, -960, -64, X1S + 64, -896, 1088, S)        # au-dessus du lac, au nord du tronçon
    box(X0S - 64, YSV - 64, -64, X0S, -896, 1088, S)
    box(X0S - 64, YSV - 128, -64, X1S + 64, YSV - 64, 1088, S)
    box(X1S, YSV - 64, -64, X1S + 64, -960, 1088, S)
    box(X0S - 64, YSV - 128, -128, X1S + 64, -896, -64, {'all': 'NULL'})
    box(X0S - 64, YSV - 128, 1024, X1S + 64, -896, 1088, S)


def houses_south():
    south_tex(); south_street()
    facs = []
    for y0, y1, i0, i1 in SEG_S:
        tot = sum(HOUSES_S[i][2] for i in range(i0, i1)); y = y0; seg = []
        for i in range(i0, i1):
            nm, fn, w, H, wall = HOUSES_S[i]
            ww = (y1 - y0) * w / tot; a, b = round(y), round(y + ww) if i < i1 - 1 else y1; y += ww
            f = Fa(50 + i, a, b, H, wall); fn(f); seg.append(f)
        facs.append(seg)
    byname = {}
    for seg in facs:
        tops = [Z0 + f.H * M for f in seg]
        for n, f in enumerate(seg):
            left = tops[n - 1] if n > 0 else 0
            right = tops[n + 1] if n + 1 < len(seg) else 0
            build(f, R.XB, left, right, 'R4_SIDE%d' % (n % 4))
            byname[HOUSES_S[f.k - 50][0]] = f
    for mdl, hn, t in TREES_S:
        f = byname[hn]
        R.NEWENT.append(dict(classname='cycler', flags=0, kv={'model': 'models/rue/%s.mdl' % mdl, 'angles': '0 %d 0' % RNG.randrange(360)},
                             origin=(1150, f.a + (f.b - f.a) * t, 32)))
    print('v5 sud : maisons', len(byname), [(k, round((f.b - f.a) / M, 1)) for k, f in byname.items()])


def trees_south(ents):
    src = [e for e in ents if e['kv'].get('model', '').endswith('.mdl') and e['origin'][0] > 1650 and -100 <= e['origin'][1] < 2300]
    for shift in (-2500, -5000):
        for e in src:
            x, y, z = e['origin']
            if YSV + 40 < y + shift < -800 and x < shore_s(y + shift) - 60:
                R.NEWENT.append(dict(classname=e['classname'], flags=0, kv=dict(e['kv']), origin=(x, y + shift, z)))
    for y in range(-768 - 500, YSV, -1100):
        if not (SIDE[0] - 60 < y < SIDE[1] + 60):
            R.NEWENT.append(dict(classname='cycler_sprite', flags=0, kv={'model': 'models/rue/cot_dien.mdl', 'angles': '0 0 0'}, origin=(1176, y, 32)))


DROP_S = ((1088, -832, -64, 2048, -768, 136), (-3526, -960, -64, 2240, -896, 1088),
          (192, -768, 32, 1088, -128, 640))      # panneau photo flou des maisons voisines (remplacé par sq, sr, ss)
