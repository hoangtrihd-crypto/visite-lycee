"""Version 6 : les rues à l'ouest du lycée — Canh Nông (de Hai Bà Trưng à Quang Trung), Nguyễn Văn Tố (jusqu'au
bout, 190 m), un bout de Quang Trung de part et d'autre du carrefour. Relevé Street View de décembre 2026 (vues de
juin 2025), façades redessinées à la main comme pour la v5 (aucune image Street View copiée, enseignes génériques).

Principe : chaque rangée de maisons est construite dans le repère de maisons_tn (façade sur le plan x = R.XF,
tournée vers +x, maisons alignées le long de +y), puis tournée et déplacée en place par frame(). Les rues Est-Ouest
sont dans l'axe de Canh Nông (y = 1836), à l'échelle réelle à partir de Hai Bà Trưng (x = -2880) ; Quang Trung est
inclinée de 11,5° (NNE). Utilisé par rue.py avec --v6 (R = module rue, T = module maisons_tn)."""
import math
import numpy as np
from PIL import Image, ImageDraw

R = None
T = None
M = 39.37
TH = math.radians(11.5)                 # inclinaison de Quang Trung (vers l'est en allant au nord)
XQ = round(-2880 - 85.4 * M)            # axe de Quang Trung au carrefour (-6242)
XW = round(XQ - 193 * M)                # bout ouest de Nguyễn Văn Tố (rue transversale)
X_W0 = XW - 760                         # mur de ciel ouest
YA = 1836                               # axe des rues Est-Ouest
ROAD = (1688, 1984)                     # chaussée (comme la Canh Nông d'origine)
YF_N, YF_S = 2088, 1584                 # lignes de façade nord et sud
QW, QS = 160, 260                       # Quang Trung : demi-chaussée, ligne de façade
QN, QSo = 1530, -1560                   # Quang Trung : bouts nord et sud (coordonnée locale le long de l'axe)
X_HBT = -3142                           # ligne des façades ouest de la rue Hai Bà Trưng (maison d'angle)
G, U = 3.7, 3.3


# ------------------------------------------------------------------ repère local -> monde
def rot(ang):
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return lambda x, y: (c * x - s * y, s * x + c * y)


def frame(fn, ang, lp, wp):
    """Exécute fn() dans le repère local, puis tourne de ang (degrés, trigonométrique) et déplace les brosses et
    entités créées de sorte que le point local lp arrive au point monde wp."""
    n0, e0 = len(R.BR), len(R.NEWENT)
    fn()
    rt = rot(ang)
    def P(p):
        x, y = rt(p[0] - lp[0], p[1] - lp[1]); return (wp[0] + x, wp[1] + y, p[2])
    t = P((0, 0, 0))
    for b in R.BR[n0:]:
        for f in b['faces']:
            f['verts'] = [P(v) for v in f['verts']]
            ua = rt(f['ua'][0], f['ua'][1]) + (f['ua'][2],)
            va = rt(f['va'][0], f['va'][1]) + (f['va'][2],)
            f['us'] = f['us'] - (t[0] * ua[0] + t[1] * ua[1] + t[2] * ua[2]) / f['usc']
            f['vs'] = f['vs'] - (t[0] * va[0] + t[1] * va[1] + t[2] * va[2]) / f['vsc']
            f['ua'], f['va'] = ua, va
    for e in R.NEWENT[e0:]:
        e['origin'] = P(e['origin'])
        a = e['kv'].get('angles', '0 0 0').split()
        e['kv']['angles'] = '%s %d %s' % (a[0], (int(float(a[1])) + round(ang)) % 360, a[2])


def qx(c, y):
    """Abscisse monde de la ligne « distance c à l'axe de Quang Trung » à l'ordonnée y."""
    return XQ + c / math.cos(TH) + (y - YA) * math.tan(TH)


def qly(c, y):
    """Coordonnée locale le long de Quang Trung du point de la ligne c à l'ordonnée monde y."""
    return (y - YA + c * math.sin(TH)) / math.cos(TH)


def Q(lx, ly):
    return (XQ + lx * math.cos(TH) + ly * math.sin(TH), YA - lx * math.sin(TH) + ly * math.cos(TH))


# ------------------------------------------------------------------ rues
def west_tex():
    TX = R.TEX
    im = R.img(R.plaster(512, 192, (206, 200, 186), .8)); d = ImageDraw.Draw(im)
    for k, (x0, x1, col) in enumerate(((0, 120, (232, 220, 170)), (120, 260, (240, 240, 236)), (260, 380, (190, 200, 190)), (380, 512, (226, 196, 160)))):
        d.rectangle([x0, 16 + 14 * (k % 2), x1, 192], fill=col)
        for j in range(3):
            for i in range(2):
                xa = x0 + 16 + i * (x1 - x0 - 32) // 2
                d.rectangle([xa, 36 + j * 50 + 14 * (k % 2), xa + (x1 - x0 - 64) // 2, 66 + j * 50 + 14 * (k % 2)], fill=(74, 86, 96))
        d.rectangle([x0 + 14, 170, x1 - 14, 192], fill=(140, 140, 140))
    TX['R7_BACKDROP'] = im
    a = np.zeros((128, 128, 3), np.float32) + (176, 60, 48)
    im = R.img(a + R.noise(128, 128, 10)[..., None]); d = ImageDraw.Draw(im)
    for y in range(0, 128, 16):
        d.line([0, y + 15, 128, y + 15], fill=(120, 40, 32), width=2)
        for x in range((y // 16) % 2 * 16, 128, 32): d.line([x, y, x, y + 15], fill=(130, 44, 36))
    TX['R7_BRICK'] = im
    TX['R7_GRASS'] = R.img(R.plaster(128, 128, (96, 118, 70), 1.4))


def ew_streets():
    """Canh Nông (de Hai Bà Trưng au carrefour) et Nguyễn Văn Tố (du carrefour au bout ouest), dans l'axe y = 1836."""
    box, prism = R.box, R.prism
    y0, y1 = ROAD
    # Canh Nông : chaussée, bordures, trottoirs, avec un bout biais contre Quang Trung
    prism([(qx(QW, y0), y0), (-3072, y0), (-3072, y1), (qx(QW, y1), y1)], 0, 24, 'PAVEMENT001', 'NULL')
    prism([(qx(QS, y1), y1), (-2877, y1), (-2877, y1 + 8), (qx(QS, y1 + 8), y1 + 8)], 0, 32, 'SILO2_WET1B', 'SILO2_WET1B')
    prism([(qx(QS, y1 + 8), y1 + 8), (-2877, y1 + 8), (-2877, YF_N), (qx(QS, YF_N), YF_N)], 0, 32, 'SOL_CARROUGE', 'NULL')
    prism([(qx(QS, y0 - 8), y0 - 8), (-3062, y0 - 8), (-3062, y0), (qx(QS, y0), y0)], 0, 32, 'SILO2_WET1B', 'SILO2_WET1B')
    prism([(qx(QS, YF_S), YF_S), (X_HBT, YF_S), (X_HBT, y0 - 8), (qx(QS, y0 - 8), y0 - 8)], 0, 32, 'OPT_CUGROUNDA', 'SILO2_WET1B')
    box(X_HBT, 1519, 0, -3062, y0 - 8, 24, {'top': 'SOL_HEXGRIS', 'e': 'SILO2_WET1B', 's': 'SILO2_WET1B'})   # trottoir ouest de Hai Bà Trưng (devant la maison d'angle)
    # Nguyễn Văn Tố
    prism([(XW, y0), (qx(-QW, y0), y0), (qx(-QW, y1), y1), (XW, y1)], 0, 24, 'PAVEMENT001', 'NULL')
    prism([(XW, y1), (qx(-QS, y1), y1), (qx(-QS, y1 + 8), y1 + 8), (XW, y1 + 8)], 0, 32, 'SILO2_WET1B', 'SILO2_WET1B')
    prism([(XW, y1 + 8), (qx(-QS, y1 + 8), y1 + 8), (qx(-QS, YF_N), YF_N), (XW, YF_N)], 0, 32, 'SOL_CARROUGE', 'NULL')
    prism([(XW, y0 - 8), (qx(-QS, y0 - 8), y0 - 8), (qx(-QS, y0), y0), (XW, y0)], 0, 32, 'SILO2_WET1B', 'SILO2_WET1B')
    prism([(XW, YF_S), (qx(-QS, YF_S), YF_S), (qx(-QS, y0 - 8), y0 - 8), (XW, y0 - 8)], 0, 32, 'SOL_CARROUGE', 'NULL')
    # bout ouest : rue transversale, barrière, fond de décor
    box(XW - 320, YF_S - 300, 0, XW, YF_N + 300, 24, {'top': 'PAVEMENT001'})
    box(XW - 340, YF_S - 300, 0, XW - 320, YF_N + 300, 420, {'e': ('R7_BACKDROP', 'fit'), 'top': 'R4_SLAB'})
    for ya, yb in ((YF_S - 316, YF_S - 300), (YF_N + 300, YF_N + 316)):
        box(XW - 340, ya, 0, XW, yb, 300, {'all': 'R4_SIDE2', 'top': 'R4_SLAB'})
    for ya, yb in ((YF_S + 6, y0 - 14), (y0 + 20, y1 - 20), (y1 + 14, YF_N - 6)):
        box(XW, ya, 32 if ya != y0 + 20 else 24, XW + 6, yb, 72, {'e': ('R4_BARRIER', 'fit'), 'w': ('R4_BARRIER', 'fit'), 'top': 'R4_SLAB'})
    box(XW - 8, YF_S - 320, 0, XW, YF_N + 320, 1000, {'all': 'CLIP'})


def qt_street():
    """Quang Trung, construite dans son repère local (axe = y local) puis tournée de -11,5°."""
    box, prism = R.box, R.prism
    def local():
        box(-QW, QSo, 0, QW, QN, 24, {'top': 'PAVEMENT001'})
        for sgn in (1, -1):
            a, b = sgn * QW, sgn * QS
            lo, hi = sorted((a + sgn * 8, b)); li, lo8 = sorted((a, a + sgn * 8))
            # nord du carrefour (au-delà de la chaussée Est-Ouest, y monde 1984) et sud (y monde 1688)
            for (yw, ly0, ly1) in ((ROAD[1], None, QN), (ROAD[0], QSo, None)):
                p = lambda c: qly(c, yw)
                if ly0 is None:
                    prism([(lo, p(lo)), (hi, p(hi)), (hi, ly1), (lo, ly1)], 0, 32, 'OPT_CUGROUNDA', 'SILO2_WET1B')
                    prism([(li, p(li)), (lo8, p(lo8)), (lo8, ly1), (li, ly1)], 0, 32, 'SILO2_WET1B', 'SILO2_WET1B')
                else:
                    prism([(lo, ly0), (hi, ly0), (hi, p(hi)), (lo, p(lo))], 0, 32, 'OPT_CUGROUNDA', 'SILO2_WET1B')
                    prism([(li, ly0), (lo8, ly0), (lo8, p(lo8)), (li, p(li))], 0, 32, 'SILO2_WET1B', 'SILO2_WET1B')
        # bouts : barrière, fond de décor, mur invisible
        for ly, sgn in ((QN, 1), (QSo, -1)):
            for xa, xb in ((-QS + 6, -QW - 14), (-QW + 20, QW - 20), (QW + 14, QS - 6)):
                box(xa, min(ly, ly + sgn * 6), 32 if xa != -QW + 20 else 24, xb, max(ly, ly + sgn * 6), 72, {'n': ('R4_BARRIER', 'fit'), 's': ('R4_BARRIER', 'fit'), 'top': 'R4_SLAB'})
            box(-QS - 600, min(ly, ly + sgn * 8), 0, QS + 600, max(ly, ly + sgn * 8), 1000, {'all': 'CLIP'})
            yb0, yb1 = (ly + 300, ly + 320) if sgn > 0 else (ly - 320, ly - 300)
            box(-QS - 300, min(ly, ly + sgn * 300), 0, QS + 300, max(ly, ly + sgn * 300), 24, {'top': 'PAVEMENT001'})
            box(-QS - 300, yb0, 0, QS + 300, yb1, 420, {'n' if sgn < 0 else 's': ('R7_BACKDROP', 'fit'), 'top': 'R4_SLAB'})
            for xa, xb in ((-QS - 316, -QS - 300), (QS + 300, QS + 316)):
                box(xa, min(ly, yb1), 0, xb, max(ly, yb0), 300, {'all': 'R4_SIDE3', 'top': 'R4_SLAB'})
    frame(local, -11.5, (0, 0), (XQ, YA))


def envelope():
    """Sol, plafond et murs de ciel autour de l'extension ouest (le mur de ciel ouest d'origine est supprimé)."""
    S = {'all': 'SKY'}
    box = R.box
    box(X_W0, -896, -8, -3456, 3392, 0, {'top': 'R7_GRASS'})
    box(X_W0, -896, -128, -3462, 3392, -64, {'all': 'NULL'})
    box(X_W0, -896, 1024, -3462, 3392, 1088, S)
    box(X_W0 - 64, -960, -64, X_W0, 3456, 1088, S)
    box(X_W0 - 64, 3392, -64, -3526, 3456, 1088, S)
    box(X_W0 - 64, -960, -64, -3526, -896, 1088, S)
    box(X_W0, -896, -64, -3462, 3392, -8, {'all': 'NULL'})


# ------------------------------------------------------------------ maisons : générateur paramétré
def tube(f, p):
    """Maison-tube générique. p : dict (gf, sign, awn, flo, win, top, band, trim, plants, ac, text)."""
    W, Fa = f.W, f
    wall = f.wall
    gf = p.get('gf', ('shutter', (200, 196, 186)))
    k = gf[0]
    ins = p.get('ins', .35)
    if k == 'shutter':
        f.shutter(ins, .05, W - ins, 2.8, gf[1]); f.recess(ins, .05, W - ins, 2.8, .25)
    elif k == 'shop':
        f.shop(ins, .05, W - ins, 2.8, 3); f.recess(ins, .05, W - ins, 2.8, .3)
    elif k == 'glass':
        f.glass(ins, .1, W - ins, 2.8, gf[1], gf[2], 3); f.recess(ins, .1, W - ins, 2.8, .3)
    elif k == 'doors':
        n = 2 if W < 5.5 else 3; dw = (W - 2 * ins - (n - 1) * .3) / n
        for i in range(n):
            x = ins + i * (dw + .3)
            f.rect(x, .05, x + dw, 2.6, gf[1], T.dk(gf[1], .6), 2); f.rect(x + .05, .1, x + dw / 2 - .03, 2.55, T.lt(gf[1], 8), T.dk(gf[1], .7), 2)
            f.rect(x + dw / 2 + .03, .1, x + dw - .05, 2.55, T.lt(gf[1], 8), T.dk(gf[1], .7), 2)
            if gf[2:] and gf[2]: f.arch_mask(x, .05, x + dw, 2.9)
            f.recess(x, .05, x + dw, 2.6, .25)
    elif k == 'gate':
        f.steelgate(ins, .05, W - ins, 2.5, gf[1], 2); f.recess(ins, .05, W - ins, 2.5, .2)
    elif k == 'iron':
        f.iron(ins, .05, W - ins, 2.5, gf[1], gf[2] if gf[2:] else (70, 66, 60)); f.recess(ins, .05, W - ins, 2.5, .25)
    elif k == 'wallgate':
        f.rect(0, 0, W, 2.2, gf[1]); f.hline(0, W, 2.2, T.dk(gf[1], .8), .08)
        g0, g1 = W * .3, W * .7
        f.iron(g0, .05, g1, 2.3, gf[2], (80, 90, 84)); f.recess(g0, .05, g1, 2.3, .2)
    elif k == 'office':
        f.glass(ins, .1, W - ins, 2.6, gf[1], gf[2], 2); f.recess(ins, .1, W - ins, 2.6, .9, 'R6_WHITE')
    sg = p.get('sign')
    if sg:
        f.op('sign', .1, 2.85, W - .1, 3.6, sg[0], sg[1], sg[2], .15, None, sg[3] if len(sg) > 3 else None)
    aw = p.get('awn')
    if aw:
        f.op('awning', -.05, W + .05, 2.8 if not sg else 2.75, 1.0, .4, aw[0], aw[1] if len(aw) > 1 else False)
    band = p.get('band')
    win = p.get('win', 'glass')
    wc = p.get('wincol', ((236, 236, 232), (70, 94, 108)))
    for i, st in enumerate(p.get('flo', ['bal'])):
        z = G + i * U
        if band: f.rect(0, z - .25, W, z, band)
        if st == 'loggia':
            f.recess(.3, z, W - .3, z + U - .3, .9)
            f.glass(.6, z + .3, W - .6, z + 2.5, wc[0], wc[1], 3); f.op('rail', .3, W - .3, z, 0, 'iron', 0, 1.0)
            continue
        if st == 'glassf':
            f.glass(.2, z + .1, W - .2, z + U - .3, wc[0], wc[1], max(2, int(W / 1.2)), 2); continue
        if st == 'block':
            f.rect(.3, z + .4, W - .3, z + 2.6, (198, 216, 220), (170, 180, 184), 2)
            for x in np.arange(.3, W - .3, .3): f.rect(x, z + .4, x + .02, z + 2.6, (170, 190, 196))
            for zz in np.arange(z + .4, z + 2.6, .3): f.hline(.3, W - .3, zz, (170, 190, 196), .02)
            continue
        # fenêtre / porte-fenêtre
        x0, x1 = (.6, W - .6) if W < 6 else (W * .15, W * .85)
        if win == 'louv': f.louvres(x0, z + .3, x1, z + 2.5, p.get('louvcol', (126, 76, 42)), n=2 if W < 5 else 3)
        elif win == 'arch': f.louvres(x0, z + .3, x1, z + 2.6, p.get('louvcol', (120, 70, 40)), arch=True, n=2)
        elif win == 'two':
            f.glass(.5, z + .9, W * .42, z + 2.4, wc[0], wc[1], 2); f.glass(W * .58, z + .9, W - .5, z + 2.4, wc[0], wc[1], 2)
        else: f.glass(x0, z + .3, x1, z + 2.5, wc[0], wc[1], 3 if W > 4.5 else 2)
        if st in ('bal', 'iron', 'steel'):
            d = p.get('bd', .9)
            f.op('balcony', 0 if p.get('fullbal', True) else .3, W if p.get('fullbal', True) else W - .3, z, d, st, 0, .18)
            if p.get('plants'): f.plants(.2, W - .2, z + .9, .3)
        elif st == 'win':
            f.op('slab', .4, W - .4, z + .95, .12, .1, 0, T.solid(f.name + 'W2', T.lt(wall, 20)))
        elif st == 'rail':
            f.op('rail', .3, W - .3, z, .05, 'iron')
        if p.get('ac') and i == 0: f.ac(W - 1.2, z + 1.2)
    top = p.get('top', 'slab')
    if top == 'slab': f.op('slab', -.05, W + .05, f.H + .05, p.get('topd', .4), .18, 0, p.get('trim'))
    elif top == 'rail':
        f.op('slab', -.05, W + .05, f.H + .05, .4, .18, 0, p.get('trim')); f.op('rail', 0, W, f.H + .05, .4, 'bal')
    elif top == 'hip':
        f.op('slab', -.05, W + .05, f.H, .5, .15, 0, p.get('trim')); f.op('hip', .1, W - .1, f.H, .3, -4.5, 1.6, p.get('tile', 'R6_TILE'))
    elif top == 'gable':
        f.op('gable', .2, W - .2, f.H, 1.3, 0)
    elif top == 'pergola':
        f.op('slab', 0, W, f.H + .05, .5, .15, 0, p.get('trim')); f.op('rail', 0, W, f.H + .05, .5, 'steel')
        f.op('box', .2, W - .2, f.H + 2.6, f.H + 2.8, -3.6, .4, 'R6_DARK')
    for txt in p.get('text', []):
        f.text(*txt)


def fence_row(f, p):
    """Clôture (mur bas + grille) devant un bâtiment en retrait ; arbres."""
    W = f.W
    wall, fc = p.get('wallcol', (236, 234, 226)), p.get('fcol', (40, 40, 44))
    f.rect(0, 0, W, p.get('wh', 1.0), wall); f.hline(0, W, p.get('wh', 1.0), T.dk(wall, .8), .06)
    f.op('rail', 0, W, p.get('wh', 1.0), .05, p.get('kind', 'iron'), 0, p.get('fh', 1.2))
    if p.get('gate'):
        g0, g1 = p['gate']
        f.iron(g0, .05, g1, 2.3, fc, (90, 100, 90)); f.recess(g0, .05, g1, 2.3, .3)
    for mdl, x, d in p.get('trees', []):
        f.op('model', mdl, x, d, 0, int(x * 37) % 360)
    b = p.get('bldg')
    if b:
        bw, bh, d0, d1, col, draw = b
        x0 = (W - bw) / 2
        f.op('box', x0, x0 + bw, 0, bh, d1, d0, T.solid(f.name + 'B', col), T.front(f, bw, bh, draw))
        if p.get('roof') == 'hip': f.op('hip', x0, x0 + bw, bh, d0, d1, 1.8)
        elif p.get('roof') == 'slab': f.op('slab', x0 - .1, x0 + bw + .1, bh + .05, d0 + .3, .2, 0, T.solid(f.name + 'B2', T.lt(col, 16)), -d0)
    for cx, cz0, cz1, cd in p.get('cols', []):
        f.op('column', cx, cz0, cz1, cd, .4, T.solid(f.name + 'C', (240, 240, 236)))


def bldg_face(cols, rows, col, wfr=(244, 244, 240), gl=(60, 80, 96), band=None, arch=False, door=True):
    def dr(d, w, h):
        cw, rh = w / cols, h / rows
        for j in range(rows):
            if band: d.rectangle([0, int(j * rh), w, int(j * rh + rh * .1)], fill=band)
            for i in range(cols):
                x0 = int(i * cw + cw * .22); x1 = int((i + 1) * cw - cw * .22)
                y0 = int(j * rh + rh * .22); y1 = int(j * rh + rh * .85)
                if j == rows - 1 and door and i == cols // 2: y1 = h - 2
                d.rectangle([x0 - 3, y0 - 3, x1 + 3, y1 + 3], fill=wfr); d.rectangle([x0 + 2, y0 + 2, x1 - 2, y1 - 2], fill=gl)
                if arch: d.pieslice([x0 - 3, y0 - (x1 - x0) // 2 - 3, x1 + 3, y0 + (x1 - x0) // 2 + 3], 180, 360, fill=wfr)
                d.line([(x0 + x1) // 2, y0, (x0 + x1) // 2, y1], fill=wfr, width=3)
    return dr


# ------------------------------------------------------------------ maisons particulières
def corner_white(f):       # angle NE du carrefour : immeuble blanc, vitrine en verre sombre, fenêtres en bois
    W = f.W
    f.rect(.2, .05, W - .2, 3.0, (120, 110, 90))
    f.glass(.3, .1, W - .3, 2.9, (170, 140, 90), (40, 50, 56), 4); f.recess(.3, .1, W - .3, 2.9, .3)
    f.op('awning', -.05, W + .05, 3.1, 1.0, .35, (40, 90, 190), True)
    for i in range(2):
        z = G + i * U
        f.glass(.5, z + .5, W * .4, z + 2.4, (120, 70, 40), (60, 70, 78), 2); f.glass(W * .55, z + .5, W - .5, z + 2.4, (120, 70, 40), (60, 70, 78), 2)
        f.band(z + U - .3, z + U - .05, (200, 60, 50))
        f.op('rail', .3, W - .3, z + .3, .2, 'iron', 0, .9)
    f.op('slab', -.05, W + .05, f.H + .05, .4, .2)


def corner_green(f):       # angle SO : immeuble vert à vitrages verts (transformateur devant)
    W = f.W
    f.rect(0, 0, W, f.H, (150, 176, 146))
    f.steelgate(.4, .05, W * .55, 2.5, (150, 152, 150), 2); f.recess(.4, .05, W * .55, 2.5, .2)
    f.rect(W * .6, .05, W - .4, 2.5, (120, 130, 120), (90, 100, 90), 2); f.recess(W * .6, .05, W - .4, 2.5, .2)
    f.op('sign', .2, 2.7, W - .2, 3.5, 'KHU DÂN CƯ', (40, 40, 44), (250, 80, 60), .12, None, 'Văn hoá')
    for i in range(2):
        z = G + i * U
        f.glass(.3, z + .4, W - .3, z + 2.6, (186, 196, 180), (70, 120, 90), 4, 2)
        f.band(z + U - .3, z + U - .05, (120, 150, 118))
    f.op('slab', -.05, W + .05, f.H + .05, .5, .2, 0, 'R6_GREY')


def corner_nw(f):          # angle NO : petite maison blanche à bandeau rouge, soubassement en briques blanches
    W = f.W
    f.rect(0, 0, W, 1.2, (226, 226, 222))
    for zz in np.arange(0, 1.2, .2): f.hline(0, W, zz, (200, 200, 196), .03)
    f.glass(.5, .9, W - .5, 2.4, (110, 70, 40), (60, 74, 84), 2)
    f.band(3.1, 3.5, (190, 50, 44))
    z = G
    f.glass(.6, z + .4, W - .6, z + 2.4, (110, 70, 40), (60, 74, 84), 2); f.op('rail', .3, W - .3, z + .3, .15, 'iron', 0, .8)
    f.ac(.3, z + .2)
    f.op('slab', -.05, W + .05, f.H + .05, .5, .2, 0, 'R6_WHITE')


def gate_school(f):        # portail du collège : deux piliers, toit en tuiles, grille verte, murs de clôture en briques
    W = f.W; g0, g1 = W * .3, W * .7
    f.rect(0, 0, W, 1.3, (150, 56, 44)); f.rect(0, 1.3, W, 1.5, (226, 222, 210))
    f.op('rail', 0, g0 - .3, 1.5, .05, 'iron', 0, 1.0); f.op('rail', g1 + .3, W, 1.5, .05, 'iron', 0, 1.0)
    f.iron(g0, .05, g1, 2.6, (36, 80, 56), (110, 120, 110)); f.recess(g0, .05, g1, 2.6, .5)
    f.pil(g0 - .5, g0, 0, 3.6, (236, 226, 200)); f.pil(g1, g1 + .5, 0, 3.6, (236, 226, 200))
    f.rect(g0 - .5, 3.6, g1 + .5, 4.5, (236, 226, 200)); f.text(g0 - .3, 3.7, g1 + .3, 4.4, 'TRƯỜNG THCS', (178, 34, 40), None)
    f.op('tilecan', g0 - .7, g1 + .7, 5.0, .6, .5)
    f.op('model', 'bang_lang2', W * .15, -3, 0, 30); f.op('model', 'bang_lang2', W * .85, -3, 0, 200)


def school_fence(f):       # clôture du collège : muret de briques, grille, arbres, bâtiment jaune au fond
    W = f.W
    f.rect(0, 0, W, 1.3, (150, 56, 44)); f.rect(0, 1.3, W, 1.5, (226, 222, 210))
    f.op('rail', 0, W, 1.5, .05, 'iron', 0, 1.0)
    f.op('box', 0, W, 0, G + 2 * U, -18, -8, T.solid(f.name + 'B', (232, 206, 130)), T.front(f, W, G + 2 * U, bldg_face(max(2, int(W / 3.5)), 3, (232, 206, 130), band=(214, 180, 100))))
    f.op('slab', -.05, W + .05, G + 2 * U + .05, -7.7, .2, 0, 'R6_WHITE', 10)
    for x in np.arange(2.0, W - 1.5, 5.5): f.op('model', 'cay_bang', x, -3.5, 0, int(x * 40) % 360)


def school_end(f):         # pignon jaune d'un bâtiment du collège (tableau noir d'affichage)
    W = f.W
    f.rect(0, 0, W, f.H, (226, 196, 110))
    f.rect(.4, 1.0, W - .4, 2.2, (36, 40, 40), (120, 100, 60), 3)
    for i in range(3):
        z = G + i * U
        f.glass(W * .55, z + .5, W * .8, z + 2.3, (236, 236, 232), (60, 74, 84), 1)
        f.op('rail', W * .5, W * .85, z + .2, .35, 'iron', 0, .9)
    f.op('slab', -.1, W + .1, f.H + .05, .3, .3, 0, 'R6_RED')


def kinder_gate(f):        # maternelle : portail sous un arc arc-en-ciel, préau en tôle
    W = f.W
    f.rect(0, 0, W, 1.0, (236, 234, 226)); f.op('rail', 0, W * .3, 1.0, .05, 'fence', 0, 1.2); f.op('rail', W * .7, W, 1.0, .05, 'fence', 0, 1.2)
    f.iron(W * .3, .05, W * .7, 2.4, (60, 150, 90), (200, 210, 200)); f.recess(W * .3, .05, W * .7, 2.4, .4)
    f.pil(W * .3 - .4, W * .3, 0, 3.4, (240, 200, 40)); f.pil(W * .7, W * .7 + .4, 0, 3.4, (60, 150, 90))
    for k, col in enumerate(((220, 40, 40), (240, 160, 30), (240, 220, 40), (60, 160, 80), (40, 90, 190))):
        bb = f.B(W * .3 - .4 + k * .08, 2.6 + k * .08, W * .7 + .4 - k * .08, 4.4 - k * .08)
        f.d.arc([bb[0], bb[1], bb[2], bb[3] + (bb[3] - bb[1])], 180, 360, fill=col, width=5)
    f.op('box', 0, W, 3.6, 3.8, -8, -1.0, 'R6_GREY')
    f.op('box', 0, .25, 0, 3.6, -8, -7.7, 'R6_GREY'); f.op('box', W - .25, W, 0, 3.6, -8, -7.7, 'R6_GREY')


def kinder_bldg(f):        # maternelle : bâtiment jaune, étage vitré, en léger retrait
    W = f.W
    f.rect(0, 0, W, 1.0, (236, 234, 226)); f.op('rail', 0, W, 1.0, .05, 'fence', 0, 1.2)
    f.op('box', 0, W, 0, G + U + .6, -2.6, -2.0, T.solid(f.name + 'B', (236, 206, 120)),
         T.front(f, W, G + U + .6, bldg_face(max(2, int(W / 3)), 2, (236, 206, 120), (236, 236, 232), (90, 110, 120), (214, 184, 100))))
    f.op('slab', -.05, W + .05, G + U + .65, -1.7, .2, 0, 'R6_WHITE', 2.0)


def temple(f):             # pagode : mur blanc, portail à colonnes, panneau au lotus, bâtiment blanc au fond, pavillon à toit courbe
    W = f.W
    f.rect(0, 0, W, 2.2, (240, 238, 230)); f.hline(0, W, 2.2, (200, 196, 180), .08)
    g0, g1 = W * .4, W * .6
    f.iron(g0, .05, g1, 2.6, (120, 80, 40), (90, 100, 90)); f.recess(g0, .05, g1, 2.6, .3)
    f.pil(g0 - .5, g0, 0, 3.8, (236, 230, 210)); f.pil(g1, g1 + .5, 0, 3.8, (236, 230, 210))
    bb = f.B(1.0, 2.5, 3.0, 4.5); f.d.ellipse(bb, fill=(240, 120, 150), outline=(120, 60, 80), width=3)
    f.text(1.3, 3.0, 2.7, 4.0, 'CHÙA', (250, 250, 250), None)
    f.op('box', .5, W - .5, 0, G + U, -7, -4, T.solid(f.name + 'B', (240, 240, 236)), T.front(f, W - 1, G + U, bldg_face(3, 2, (240, 240, 236), (236, 236, 232), (70, 90, 100))))
    f.op('box', .6, W * .7, 2.9, 3.1, -4.0, -3.0, T.solid(f.name + 'A', (40, 90, 190)))
    f.op('box', W * .55, W - 1, G + U, G + 2 * U, -7, -5, T.solid(f.name + 'T', (170, 60, 44)))
    f.op('hip', W * .5, W - .8, G + 2 * U, -4.8, -7.2, 1.6)
    f.op('model', 'cay_bang', W * .2, -2.5, 0, 50)


def official(f):           # bâtiment administratif blanc à colonnes derrière une clôture blanche à grille noire
    W = f.W
    fence_row(f, dict(wallcol=(240, 240, 236), fcol=(30, 30, 34), wh=.8, fh=1.3, gate=(W * .42, W * .58),
                      bldg=(W - 2, G + 2 * U, -8, -14, (244, 244, 240), bldg_face(max(3, int(W / 2.8)), 3, (244, 244, 240), (230, 230, 226), (60, 80, 96), (220, 220, 214))),
                      roof='slab', trees=[('cay_bang', W * .2, -3), ('bang_lang', W * .8, -3)],
                      cols=[(W * .35, 0, G + 2 * U, -8.2), (W * .5, 0, G + 2 * U, -8.2), (W * .65, 0, G + 2 * U, -8.2)]))


def institution(f):        # bâtiment blanc à balcons et balustres, pins, derrière une grille en fer
    W = f.W
    fence_row(f, dict(wallcol=(226, 222, 210), fcol=(40, 40, 44), wh=.9, fh=1.3, gate=(W * .05, W * .14),
                      bldg=(W - 1.5, G + 2 * U + .5, -6, -14, (240, 240, 236), bldg_face(max(3, int(W / 3)), 3, (240, 240, 236), (236, 236, 232), (70, 90, 100), (210, 210, 204))),
                      trees=[('bang_lang', W * .3, -3), ('cay_bang', W * .5, -3), ('bang_lang', W * .7, -3), ('bang_lang', W * .85, -3)]))
    for z in (G, G + U): f.op('balcony', W * .2, W * .8, z, -5.0, 'bal', 0, .2)
    f.op('slab', .5, W - .5, G + 2 * U + .55, -5.5, .3, 0, 'R6_WHITE', 6)


def colonial(f):           # vieux bâtiment colonial jaune : hautes fenêtres en arc à volets verts, toit en tuiles
    W = f.W
    f.rect(0, 0, W, f.H, (226, 196, 110))
    n = max(2, int(W / 2.6)); cw = W / n
    for j, z in enumerate((.3, G + .4)):
        for i in range(n):
            x = i * cw + cw * .25
            f.louvres(x, z, x + cw * .5, z + 2.4, (60, 110, 70), arch=True, n=2)
    f.band(G - .3, G, (214, 180, 90)); f.band(f.H - .4, f.H, (214, 180, 90))
    f.rect(0, 0, W, .6, (190, 160, 90))
    f.op('slab', -.1, W + .1, f.H + .02, .5, .2, 0, 'R6_TILE')
    f.op('hip', .1, W - .1, f.H, .4, -8, 2.0)


def site_fence(f):         # chantier : palissade de tôle blanche et bâche rayée
    W = f.W
    f.rect(0, 0, W, 2.4, (230, 230, 226))
    for x in np.arange(0, W, .25): f.rect(x, 0, x + .03, 2.4, (190, 190, 186))
    f.rect(W * .5, 0, W, 2.0, (230, 120, 60))
    for zz in np.arange(0, 2.0, .3): f.hline(W * .5, W, zz, (240, 240, 236), .12)
    f.op('box', 0, W, 0, 5.0, -10, -9.6, 'R6_CONC')
    f.op('model', 'buisson', W * .3, -5, 0, 20, 'cycler_sprite')


def alley_gate(f):         # porte de ruelle : portail vert entre deux murs
    W = f.W
    f.iron(.1, .05, W - .1, 2.3, (36, 90, 60), (80, 86, 80)); f.recess(.1, .05, W - .1, 2.3, .3)
    f.rect(0, 2.3, W, 2.8, (220, 214, 196))


# ------------------------------------------------------------------ listes de maisons
Wh, Cr, Ye, Gr, Pk, Bl = (240, 240, 236), (238, 226, 196), (232, 206, 120), (176, 180, 176), (236, 200, 196), (190, 206, 220)
def tb(**p): return lambda f: tube(f, p)
RED, BLUE, GREEN, ORANGE, YEL, PINK = (200, 36, 40), (24, 80, 170), (24, 120, 70), (232, 110, 30), (240, 200, 40), (232, 92, 130)

# Canh Nông, côté nord, d'est (Hai Bà Trưng) en ouest (Quang Trung)
CN_N = [
    ('cn1', tb(gf=('shutter', (210, 200, 186)), flo=['bal', 'bal'], band=(240, 200, 60), top='rail', plants=True), 5.0, G + 2 * U, (236, 190, 190)),
    ('cn2', tb(gf=('shop',), awn=((200, 40, 40),), flo=[], top='hip', tile='R6_TILE'), 4.5, G, (238, 226, 196)),
    ('cn3', tb(gf=('shop',), sign=('ĐỒ GIA DỤNG', BLUE, (255, 255, 255), 'Nồi - Chảo - Bếp'), flo=['iron', 'iron'], top='slab'), 5.5, G + 2 * U, (236, 236, 230)),
    ('cn4', tb(gf=('doors', (110, 60, 36), True), flo=['iron', 'iron', 'win'], win='arch', top='slab', trim='R6_DARK'), 4.5, G + 3 * U, (170, 70, 50)),
    ('cn5', tb(gf=('iron', (60, 60, 64)), flo=['bal'], win='louv', top='rail'), 5.0, G + U, (196, 196, 190)),
    ('cn5b', tb(gf=('shutter', (214, 206, 190)), sign=('CÀ PHÊ', (60, 40, 30), (240, 220, 180)), flo=['iron', 'iron'], top='slab'), 4.5, G + 2 * U, (238, 226, 196)),
    ('cn6', tb(gf=('doors', (120, 70, 40)), sign=('NƯỚC GIẢI KHÁT', BLUE, (255, 255, 255), 'Xôi - Chè'), flo=['win'], win='louv', top='slab'), 4.5, G + U, (236, 224, 190)),
    ('cn7', alley_gate, 2.5, 2.8, (220, 214, 196)),
    ('cn8', tb(gf=('iron', (236, 236, 230), (90, 80, 70)), flo=['bal', 'bal'], win='arch', top='hip', trim='R6_WHITE'), 6.0, G + 2 * U, (244, 244, 240)),
    ('cn9', tb(gf=('doors', (110, 70, 40)), sign=('NAIL & MAKE UP', PINK, (255, 255, 255)), flo=['win'], win='louv', louvcol=(100, 60, 36), top='slab'), 5.0, G + U, (232, 200, 110)),
    ('cn9b', tb(gf=('shutter', (200, 206, 196)), sign=('TẠP HOÁ', GREEN, (255, 255, 255)), flo=['bal'], top='slab'), 4.5, G + U, (206, 224, 200)),
    ('cn10', tb(gf=('gate', (170, 172, 170)), flo=['win', 'win'], win='louv', louvcol=(236, 236, 232), top='slab'), 4.5, G + 2 * U, (240, 240, 238)),
    ('cn11', tb(gf=('glass', (60, 60, 62), (40, 50, 60)), sign=('KARAOKE', ORANGE, (255, 255, 255), 'Phòng VIP'), flo=['glassf', 'glassf'], wincol=((60, 60, 62), (50, 64, 80)), top='slab', trim='R6_DARK'), 5.0, G + 2 * U, (90, 88, 86)),
    ('cn12', tb(gf=('glass', (40, 110, 70), (30, 80, 60)), sign=('KARAOKE', GREEN, (255, 255, 255), 'Gia đình'), flo=['glassf', 'glassf', 'glassf'], wincol=((40, 110, 70), (40, 100, 80)), top='slab', trim='R6_GREY'), 5.0, G + 3 * U, (236, 236, 230)),
    ('cn13', corner_white, 6.0, G + 2 * U, (240, 240, 238)),
]
# Canh Nông, côté sud, d'est en ouest
CN_S = [
    ('cs1', tb(gf=('doors', (120, 80, 50)), awn=((40, 90, 190), True), flo=['bal'], top='slab', ins=.6), 10.2, G + U, (238, 232, 216)),
    ('cs2', tb(gf=('glass', (236, 236, 232), (60, 74, 84)), sign=('ẢNH VIỆN', PINK, (255, 255, 255), 'Thiệp cưới'), flo=['glassf', 'bal'], top='slab'), 4.5, G + 2 * U, (244, 244, 240)),
    ('cs3', tb(gf=('glass', (236, 236, 232), (70, 94, 108)), sign=('TAI MŨI HỌNG', GREEN, (255, 255, 255), 'Phòng khám'), flo=['iron', 'iron'], top='slab'), 4.5, G + 2 * U, (238, 226, 196)),
    ('cs4', tb(gf=('shop',), sign=('BÁNH ĐẬU XANH', YEL, (190, 30, 30), 'Đặc sản Hải Dương'), flo=['bal'], top='rail', band=(200, 40, 40)), 6.0, G + U, (240, 204, 90)),
    ('cs5', tb(gf=('gate', (120, 160, 120)), flo=['win'], win='louv', top='slab'), 4.5, G + U, (180, 206, 170)),
    ('cs6', tb(gf=('shutter', (190, 190, 186)), sign=('PHỤ TÙNG XE MÁY', BLUE, (255, 255, 255)), flo=['iron', 'win'], top='slab'), 4.5, G + 2 * U, (196, 196, 192)),
    ('cs7', tb(gf=('glass', (200, 40, 40), (50, 60, 70)), flo=['glassf'], wincol=((200, 40, 40), (60, 70, 80)), top='slab'), 4.5, G + U, (236, 236, 232)),
    ('cs8', colonial, 14.0, G + U + .6, (226, 196, 110)),
    ('cs9', official, 22.0, 2.1, (240, 240, 236)),
]
# Nguyễn Văn Tố, côté nord, d'est (Quang Trung) en ouest
NVT_N = [
    ('nn1', corner_nw, 4.0, G + U, (240, 240, 238)),
    ('nn2', tb(gf=('doors', (110, 60, 36)), sign=('PHÒNG VÉ', BLUE, (255, 255, 255), 'Máy bay - Tàu'), awn=((40, 90, 190),), flo=['bal', 'bal'], top='rail', ins=.5, plants=True), 8.0, G + 2 * U, (236, 222, 180)),
    ('nn3', tb(gf=('shutter', (200, 196, 186)), sign=('TẠP HOÁ', BLUE, (255, 255, 255)), flo=['block'], top='slab'), 4.5, G + U, (232, 206, 120)),
    ('nn4', tb(gf=('shop',), awn=((40, 90, 190),), flo=['bal', 'bal'], win='louv', louvcol=(180, 150, 90), top='rail'), 5.0, G + 2 * U, (206, 214, 190)),
    ('nn5', tb(gf=('shop',), sign=('BÁNH MÌ', RED, (255, 255, 255)), awn=((40, 90, 190),), flo=['win'], top='slab'), 4.0, G + U, (238, 226, 196)),
    ('nn6', tb(gf=('iron', (40, 40, 44)), flo=['iron', 'iron'], top='slab'), 4.0, G + 2 * U, (240, 240, 236)),
    ('nn7', kinder_gate, 8.0, 2.4, (236, 234, 226)),
    ('nn8', kinder_bldg, 10.0, 2.4, (236, 206, 120)),
    ('nn9', tb(gf=('iron', (60, 60, 64)), flo=['bal', 'win'], top='slab'), 5.0, G + 2 * U, (232, 206, 120)),
    ('nn10', tb(gf=('shop',), awn=((40, 90, 190),), flo=['win', 'win'], win='arch', band=(190, 60, 50), top='slab', trim='R6_RED'), 5.5, G + 2 * U, (232, 206, 120)),
    ('nn11', tb(gf=('iron', (40, 110, 70), (80, 90, 84)), flo=['win'], top='slab'), 3.5, G + U, (226, 222, 210)),
    ('nn12', tb(gf=('glass', (236, 236, 232), (70, 94, 108)), sign=('HÀNG XÁCH TAY', RED, (255, 255, 255), 'Mỹ phẩm - Sữa'), flo=['bal', 'win'], top='rail'), 4.5, G + 2 * U, (232, 206, 120)),
    ('nn13', site_fence, 8.0, 2.4, (230, 230, 226)),
    ('nn14a', school_fence, 12.0, 1.5, (232, 206, 130)),
    ('nn14b', gate_school, 7.0, 4.6, (226, 222, 210)),
    ('nn14c', school_fence, 12.0, 1.5, (232, 206, 130)),
    ('nn15', school_end, 6.0, G + 2 * U, (226, 196, 110)),
    ('nn16', school_fence, 12.0, 1.5, (232, 206, 130)),
    ('nn17', tb(gf=('shutter', (200, 200, 196)), flo=['bal', 'bal'], band=(40, 90, 170), top='slab'), 5.0, G + 2 * U, (240, 240, 238)),
    ('nn18', tb(gf=('wallgate', (236, 234, 226), (40, 110, 70)), flo=['bal'], win='arch', top='hip'), 7.0, G + U, (244, 244, 240)),
    ('nn19', tb(gf=('shop',), sign=('GAS - BẾP', RED, (255, 255, 255)), flo=['win'], top='slab'), 4.0, G + U, (232, 206, 120)),
    ('nn20', tb(gf=('shutter', (120, 140, 170)), flo=['glassf'], wincol=((60, 90, 150), (90, 120, 160)), top='slab'), 4.0, G + U, (110, 140, 190)),
    ('nn21', tb(gf=('glass', (236, 236, 232), (60, 74, 84)), sign=('ỐC BIỂN', BLUE, (255, 255, 255), 'Hải sản'), awn=((40, 90, 190),), flo=['glassf'], top='slab'), 5.0, G + U, (240, 240, 238)),
    ('nn22', tb(gf=('iron', (60, 60, 64)), flo=['bal', 'bal'], band=(40, 120, 70), top='slab'), 4.5, G + 2 * U, (232, 206, 120)),
    ('nn23', tb(gf=('gate', (150, 152, 150)), flo=['win'], top='slab'), 4.0, G + U, (196, 196, 192)),
    ('nn24', tb(gf=('shop',), sign=('RỬA XE', GREEN, (255, 255, 255), 'Thay dầu'), flo=['bal', 'bal'], top='slab'), 5.0, G + 2 * U, (232, 206, 120)),
]
# Nguyễn Văn Tố, côté sud, d'est en ouest
NVT_S = [
    ('sn1', corner_green, 6.0, G + 2 * U, (150, 176, 146)),
    ('sn2', tb(gf=('glass', (200, 40, 40), (60, 70, 80)), sign=('PHOTOCOPY', RED, (255, 255, 255), 'In màu - Đánh máy'), flo=['bal', 'win'], top='slab'), 4.5, G + 2 * U, (244, 244, 240)),
    ('sn3', tb(gf=('shop',), sign=('CƠM BÌNH DÂN', BLUE, (255, 255, 255)), awn=((40, 90, 190),), flo=['bal', 'bal'], top='slab'), 4.5, G + 2 * U, (190, 206, 220)),
    ('sn4', tb(gf=('gate', (170, 172, 170)), flo=['win'], win='louv', top='hip'), 4.5, G + U, (232, 206, 120)),
    ('sn5', tb(gf=('shutter', (200, 200, 196)), flo=['block'], top='slab'), 4.0, G + U, (240, 240, 238)),
    ('sn6', tb(gf=('shop',), sign=('BÁNH KẸO', ORANGE, (255, 255, 255), 'Sữa - Bỉm'), awn=((40, 90, 190),), flo=['glassf'], top='slab', ins=.5), 7.0, G + U, (190, 206, 220)),
    ('sn7', tb(gf=('wallgate', (200, 206, 196), (40, 110, 70)), flo=[], top='hip'), 6.0, 2.4, (232, 206, 120)),
    ('sn8', tb(gf=('shop',), sign=('HOA TƯƠI', GREEN, (255, 255, 255), 'Quà tặng'), flo=['win'], win='louv', top='hip'), 5.0, G + U, (232, 206, 120)),
    ('sn9', tb(gf=('glass', (236, 236, 232), (60, 74, 84)), sign=('GƯƠNG KÍNH', (60, 60, 62), (250, 250, 250)), flo=['bal', 'bal', 'bal'], top='rail', plants=True), 5.0, G + 3 * U, (240, 240, 238)),
    ('sn10', temple, 14.0, 2.6, (240, 238, 230)),
    ('sn11', tb(gf=('shop',), awn=((200, 40, 40),), flo=[], top='hip'), 4.0, G, (226, 222, 210)),
    ('sn12', tb(gf=('shop',), sign=('VĂN PHÒNG PHẨM', RED, (255, 255, 255)), flo=['bal'], top='rail'), 5.0, G + U, (232, 206, 120)),
    ('sn13', tb(gf=('shutter', (200, 200, 196)), awn=((40, 90, 190),), flo=['bal'], top='gable'), 4.5, G + U, (110, 140, 190)),
    ('sn14', tb(gf=('glass', (60, 50, 44), (70, 84, 90)), flo=['iron', 'iron'], wincol=((60, 60, 62), (60, 76, 90)), top='slab', trim='R6_DARK'), 5.0, G + 2 * U, (70, 66, 64)),
    ('sn15', tb(gf=('shop',), sign=('BÁNH KẸO', PINK, (255, 255, 255)), flo=['win'], top='slab'), 4.5, G + U, (240, 220, 220)),
    ('sn16', institution, 26.0, 2.2, (226, 222, 210)),
    ('sn17', tb(gf=('gate', (170, 172, 170)), flo=['bal', 'bal'], top='slab'), 5.0, G + 2 * U, (240, 240, 238)),
    ('sn17b', tb(gf=('shutter', (214, 206, 190)), flo=['iron', 'iron'], top='slab'), 4.5, G + 2 * U, (238, 226, 196)),
    ('sn17c', tb(gf=('doors', (110, 60, 36)), flo=['bal'], win='louv', top='hip'), 5.0, G + U, (232, 206, 120)),
    ('sn17d', tb(gf=('shop',), sign=('SỬA XE MÁY', ORANGE, (255, 255, 255)), flo=['win'], top='slab'), 4.5, G + U, (196, 196, 192)),
    ('sn17e', tb(gf=('iron', (60, 60, 64)), flo=['bal', 'bal'], top='rail'), 4.5, G + 2 * U, (206, 224, 200)),
    ('sn18', tb(gf=('shutter', (200, 200, 196)), flo=['iron', 'iron'], top='slab'), 5.0, G + 2 * U, (238, 226, 196)),
    ('sn19', tb(gf=('doors', (110, 60, 36)), flo=['bal', 'bal'], win='arch', louvcol=(170, 90, 50), top='slab', trim='R6_WHITE', bd=1.1), 6.0, G + 2 * U, (150, 170, 190)),
]
# Quang Trung : nord-est (du bout nord vers le carrefour), nord-ouest (du carrefour vers le nord),
# sud-est (du carrefour vers le sud), sud-ouest (du bout sud vers le carrefour)
QT_NE = [
    ('qa1', lambda f: fence_row(f, dict(wallcol=(236, 234, 226), wh=1.0, fh=1.2, kind='fence', trees=[('cay_bang', f.W * .25, -3), ('bang_lang', f.W * .6, -3)])), 12.0, 2.2, (236, 234, 226)),
    ('qa2', tb(gf=('iron', (60, 60, 64)), flo=['bal'], top='slab'), 5.0, G + U, (240, 240, 238)),
    ('qa3', tb(gf=('shop',), awn=((40, 90, 190),), flo=['win'], win='louv', top='hip'), 7.0, G + U, (232, 206, 120)),
    ('qa4', corner_white, 6.0, G + 2 * U, (240, 240, 238)),
]
QT_NW = [
    ('qb1', corner_nw, 5.0, G + U, (240, 240, 238)),
    ('qb2', tb(gf=('shutter', (200, 200, 196)), sign=('TRÀ SỮA', (120, 60, 140), (255, 255, 255)), flo=['iron', 'iron'], top='slab'), 4.5, G + 2 * U, (240, 240, 238)),
    ('qb3', tb(gf=('doors', (110, 60, 36)), flo=['bal'], win='louv', top='rail'), 5.0, G + U, (238, 226, 196)),
    ('qb4', tb(gf=('gate', (150, 152, 150)), flo=['bal', 'bal'], top='slab'), 4.5, G + 2 * U, (206, 224, 200)),
    ('qb5', tb(gf=('shop',), sign=('CẮT TÓC', BLUE, (255, 255, 255)), flo=['win'], top='slab'), 4.0, G + U, (232, 206, 120)),
    ('qb6', tb(gf=('iron', (60, 60, 64)), flo=['bal', 'win'], top='hip'), 5.5, G + 2 * U, (240, 240, 238)),
    ('qb7', tb(gf=('wallgate', (226, 222, 210), (40, 110, 70)), flo=['bal'], top='slab'), 6.0, G + U, (238, 226, 196)),
]
QT_SE = [
    ('qc1', official, 20.0, 2.1, (240, 240, 236)),
    ('qc2', lambda f: fence_row(f, dict(wallcol=(240, 240, 236), fcol=(30, 30, 34), wh=.8, fh=1.3, trees=[('cay_bang', f.W * .3, -3), ('cay_bang', f.W * .75, -3)])), 14.0, 2.1, (240, 240, 236)),
]
QT_SW = [
    ('qd1', tb(gf=('shutter', (200, 200, 196)), flo=['bal'], top='slab'), 5.0, G + U, (238, 226, 196)),
    ('qd2', tb(gf=('doors', (110, 60, 36)), flo=['win'], win='louv', top='hip'), 5.0, G + U, (232, 206, 120)),
    ('qd3', colonial, 11.0, G + U + .6, (226, 196, 110)),
    ('qd4', tb(gf=('shop',), sign=('ĐẬU PHỤ', YEL, (190, 30, 30)), flo=['win'], top='slab'), 4.0, G + U, (232, 206, 120)),
    ('qd5', corner_green, 6.0, G + 2 * U, (150, 176, 146)),
]


# ------------------------------------------------------------------ découpe par un demi-espace (angles du carrefour)
def clip_brushes(brushes, n, d):
    """Garde, dans chaque brosse convexe, la partie où n·p >= d (face de coupe en NULL). Les faces conservent leur
    projection de texture. Une brosse entièrement du mauvais côté est vidée."""
    dot = lambda a: a[0] * n[0] + a[1] * n[1] + a[2] * n[2]
    for b in brushes:
        keep = []; cap = []
        for f in b['faces']:
            vs = f['verts']; out = []
            for i in range(len(vs)):
                a, c = vs[i], vs[(i + 1) % len(vs)]
                da, dc = dot(a) - d, dot(c) - d
                if da >= -1e-6: out.append(a)
                if (da > 1e-6 and dc < -1e-6) or (da < -1e-6 and dc > 1e-6):
                    t = da / (da - dc); q = tuple(a[k] + (c[k] - a[k]) * t for k in range(3)); out.append(q); cap.append(q)
            if len(out) >= 3: f['verts'] = out; keep.append(f)
        if not keep: b['faces'] = []; continue
        if len(cap) >= 3:
            pts = []
            for q in cap:
                if not any(abs(q[0] - r[0]) + abs(q[1] - r[1]) + abs(q[2] - r[2]) < 1e-3 for r in pts): pts.append(q)
            if len(pts) >= 3:
                cx, cy, cz = (sum(q[k] for q in pts) / len(pts) for k in range(3))
                ax = np.cross(n, (0, 0, 1)) if abs(n[2]) < .9 else np.cross(n, (1, 0, 0)); ax = ax / np.linalg.norm(ax); ay = np.cross(n, ax)
                pts.sort(key=lambda q: math.atan2(np.dot(np.subtract(q, (cx, cy, cz)), ay), np.dot(np.subtract(q, (cx, cy, cz)), ax)))
                v0, v1, v2 = pts[0], pts[1], pts[2]
                if np.dot(np.cross(np.subtract(v1, v0), np.subtract(v2, v0)), n) > 0: pts.reverse()      # normale sortante = -n
                keep.append(dict(tex='NULL', ua=(1, 0, 0), us=0.0, va=(0, -1, 0), vs=0.0, usc=1.0, vsc=1.0, verts=pts))
        b['faces'] = keep


def lx_plane(c, greater):
    """Demi-espace « distance à l'axe de Quang Trung >= c » (greater) ou « <= c »."""
    n = (math.cos(TH), -math.sin(TH), 0.0); d = c + XQ * math.cos(TH) - YA * math.sin(TH)
    return (n, d) if greater else ((-n[0], -n[1], 0.0), -d)


def y_plane(y, greater):
    return ((0.0, 1.0, 0.0), y) if greater else ((0.0, -1.0, 0.0), -y)


def clip_house(f, plane):
    clip_brushes(R.BR[f.br0:f.br1], *plane)


# ------------------------------------------------------------------ rangées
KN = [120]


def row(houses, L, deep=None, flip=False):
    """Construit une rangée dans le repère local : façades sur x = R.XF, de y = 0 à y = L, largeurs au prorata.
    deep : dict nom -> profondeur (m) pour les maisons peu profondes."""
    Fa, build = T.Fa, T.build
    tot = sum(h[2] for h in houses); y = 0.0; facs = []
    for i, (nm, fn, w, H, wall) in enumerate(houses):
        ww = L * w / tot; a, b = round(y), (round(y + ww) if i < len(houses) - 1 else L); y += ww
        f = Fa(KN[0], a, b, H, wall); KN[0] += 1; f.nm = nm; fn(f); facs.append(f)
    tops = [T.Z0 + f.H * M for f in facs]
    for n, f in enumerate(facs):
        left = tops[n - 1] if n > 0 else 0
        right = tops[n + 1] if n + 1 < len(facs) else 0
        xb = R.XB if not deep or f.nm not in deep else R.XF - deep[f.nm] * M
        f.br0 = len(R.BR); build(f, xb, left, right, 'R4_SIDE%d' % (n % 4)); f.br1 = len(R.BR)
    return facs


def place_row(houses, ang, wp, L, deep=None):
    out = []
    frame(lambda: out.extend(row(houses, L, deep)), ang, (R.XF, 0), wp)
    return out


def trees_line(p0, p1, step, mdl=('cay_bang', 'bang_lang'), skip=(), poles=False):
    """Arbres (et poteaux) à intervalle régulier le long du segment monde p0 -> p1."""
    L = math.hypot(p1[0] - p0[0], p1[1] - p0[1]); ux, uy = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
    rng = T.RNG
    d = step * .5
    while d < L - step * .3:
        x, y = p0[0] + ux * d, p0[1] + uy * d
        if not any(a <= d <= b for a, b in skip):
            R.NEWENT.append(dict(classname='cycler', flags=0, kv={'model': 'models/rue/%s.mdl' % mdl[rng.randrange(len(mdl))], 'angles': '0 %d 0' % rng.randrange(360)}, origin=(x, y, 32)))
        d += step * rng.uniform(.8, 1.2)
    if poles:
        d = step * .9
        while d < L:
            x, y = p0[0] + ux * d + poles[0], p0[1] + uy * d + poles[1]
            R.NEWENT.append(dict(classname='cycler_sprite', flags=0, kv={'model': 'models/rue/cot_dien.mdl', 'angles': '0 0 0'}, origin=(x, y, 32)))
            d += step * 3


def houses_west():
    west_tex(); ew_streets(); qt_street(); envelope()
    T.RNG.seed(11)
    rows = {}
    # Canh Nông : nord (façades vers le sud ; local +y -> est : liste inversée pour partir de l'ouest)
    # Les angles du carrefour ne sont pas droits (Quang Trung est inclinée) : le corps de chaque maison d'angle est
    # découpé par le plan de façade de l'autre rue (2 u en retrait), sinon il dépasserait devant les façades voisines.
    x0 = qx(QS, YF_N); rows['cn_n'] = place_row(CN_N[::-1], -90, (x0, YF_N), -2877 - x0)
    x0 = qx(QS, YF_S); rows['cn_s'] = place_row(CN_S, 90, (X_HBT, YF_S), X_HBT - x0, deep={'cs1': (YF_S - 1519) / M})
    # Nguyễn Văn Tố
    x1 = qx(-QS, YF_N); rows['nvt_n'] = place_row(NVT_N[::-1], -90, (XW, YF_N), x1 - XW)
    x1 = qx(-QS, YF_S); rows['nvt_s'] = place_row(NVT_S, 90, (x1, YF_S), x1 - XW)
    # Quang Trung (repère local de la rue : façade est en lx = QS tournée vers -x local, etc.)
    a_e, a_w = 180 - 11.5, -11.5
    ly = qly(QS, YF_N); rows['qt_ne'] = place_row(QT_NE, a_e, Q(QS, QN), QN - ly)
    ly = qly(-QS, YF_N); rows['qt_nw'] = place_row(QT_NW, a_w, Q(-QS, ly), QN - ly)
    ly = qly(QS, YF_S); rows['qt_se'] = place_row(QT_SE, a_e, Q(QS, ly), ly - QSo)
    ly = qly(-QS, YF_S); rows['qt_sw'] = place_row(QT_SW, a_w, Q(-QS, QSo), ly - QSo)
    clip_house(rows['cn_n'][0], lx_plane(QS + 2, True)); clip_house(rows['qt_ne'][-1], y_plane(YF_N + 2, True))
    clip_house(rows['nvt_n'][-1], lx_plane(-QS - 2, False)); clip_house(rows['qt_nw'][0], y_plane(YF_N + 2, True))
    clip_house(rows['cn_s'][-1], lx_plane(QS + 2, True)); clip_house(rows['qt_se'][0], y_plane(YF_S - 2, False))
    clip_house(rows['nvt_s'][0], lx_plane(-QS - 2, False)); clip_house(rows['qt_sw'][-1], y_plane(YF_S - 2, False))
    R.BR[:] = [b for b in R.BR if b['faces']]
    # arbres et poteaux
    yn, ys = ROAD[1] + 56, ROAD[0] - 56
    trees_line((qx(-QS, yn) - 60, yn), (XW + 80, yn), 17 * M, poles=(0, 36))
    trees_line((qx(-QS, ys) - 300, ys), (XW + 80, ys), 17 * M)
    trees_line((-2900, yn), (qx(QS, yn) + 60, yn), 17 * M, poles=(0, 36))
    trees_line((X_HBT - 60, ys), (qx(QS, ys) + 60, ys), 18 * M)
    for lx in (QS - 50, -QS + 50):
        trees_line(Q(lx, qly(lx, YF_N) + 60), Q(lx, QN - 60), 15 * M)
        trees_line(Q(lx, qly(lx, YF_S) - 60), Q(lx, QSo + 60), 15 * M)
    print('v6 ouest : maisons', sum(len(v) for v in rows.values()), {k: round(sum(f.b - f.a for f in v) / M) for k, v in rows.items()})


DROP_W = ((-3526, -896, -64, -3456, 3392, 1088), (-3520, 1792, -64, -3456, 3392, 136), (-3440, 1808, -16, -3056, 1904, 16))


def drop_pred(mn, mx):
    """La maison d'angle « ta » (à l'ouest de Hai Bà Trưng) est dans l'axe de la Canh Nông prolongée : on l'enlève."""
    return mn[0] >= -3470 and mx[0] <= -3058 and mn[1] >= 1515 and mx[1] <= 1830
