"""Maisons dessinées d'après les images fournies par LE (dessin de façade redressé + texture de garde-corps).

Méthode du skill « façade maison-tube CS 1.6 » : une texture photo de la façade calée sur largeur × hauteur,
menuiseries sur un plan en retrait de 8 u, balcons et casquettes en 3D, pignon sur un panneau à ciel transparent.
Utilisé par rue.py avec --le : remplace la maison « x » (turquoise) de la rue Thanh Niên par la maison verte."""
import os
import numpy as np
from PIL import Image, ImageDraw

T = R = None
HERE = os.path.dirname(os.path.abspath(__file__))
PPM = 167.0                      # px par mètre en hauteur dans le dessin verte_facade.png (étage 3,3 m)
WM = 4.5                         # largeur réelle du mur (LE, 2026-12-21) ; le dessin est étiré en largeur pour y tenir
X0, X1 = 60, 665                 # bords du mur dans le dessin (px) → mur de 3,62 m
H_IMG, W_IMG = 2170, 725
Z_ROOF = 11.0                    # haut de la façade rectangulaire ; au-dessus : pignon (panneau transparent)
WALL = (150, 225, 200)


def _alpha_white(im, thr=240):
    """Fond du dessin → transparent : la zone claire et neutre (blanc, gris très clair) reliée au bord de l'image,
    y compris le halo gris autour du pignon ; les blancs de la façade elle-même restent. Les pixels transparents
    prennent la couleur moyenne du pignon pour éviter un liseré clair au filtrage."""
    a = np.asarray(im.convert('RGB'))
    h, w = a.shape[:2]
    mn, mx = a.min(axis=2).astype(int), a.max(axis=2).astype(int)
    light = (mn >= 200) & (mx - mn <= 16)                  # clair et presque gris
    m = Image.fromarray(np.where(light, 255, 0).astype(np.uint8), 'L').copy()   # .copy() : sinon floodfill n'écrit pas
    for x in range(w):                                     # graines : bord haut et côtés (jamais le bas = raccord façade)
        if m.getpixel((x, 0)) == 255: ImageDraw.floodfill(m, (x, 0), 128)
    for y in range(h):
        for x in (0, w - 1):
            if m.getpixel((x, y)) == 255: ImageDraw.floodfill(m, (x, y), 128)
    sky = np.asarray(m) == 128
    alpha = np.where(sky, 0, 255).astype(np.uint8)
    rgb = a.copy()
    if (~sky).any(): rgb[sky] = np.median(a[~sky], axis=0).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb, alpha]), 'RGBA')


def h_verte(f):
    """Maison verte à 3 niveaux, balcons aux étages, casquette métal, pignon à tuiles roses."""
    M = T.M
    src = Image.open(os.path.join(HERE, 'verte_facade.png')).convert('RGB')
    wm = WM; sx = (X1 - X0) / wm                           # px par mètre en largeur
    xm = lambda px_: (px_ - X0) / sx                       # px du dessin -> m depuis le bord gauche du mur
    xo = max(0.0, (f.W - wm) / 2)                          # mur centré dans la parcelle
    f.H = Z_ROOF
    p = 150                                                # px par mètre de la texture de façade
    base = R.img(R.plaster(round(f.W * p), round(f.H * p), f.wall, .5))
    zpx = lambda z: H_IMG - z * PPM
    crop = src.crop((X0, round(zpx(Z_ROOF)), X1, H_IMG)).resize((round(wm * p), round(f.H * p)), Image.LANCZOS)
    base.paste(crop, (round(xo * p), 0))
    f.im = base; f.d = ImageDraw.Draw(base); f.px = p
    X = lambda x: xo + x
    # retraits : menuiseries des étages (0,2 m portes-fenêtres, 0,1 m fenêtres), porte du RDC (8 u)
    for z0 in (3.77, 7.07):
        f.recess(X(xm(265)), z0, X(xm(450)), z0 + 2.96, .2)
        f.recess(X(xm(130)), z0 + .72, X(xm(235)), z0 + 2.96, .1); f.recess(X(xm(480)), z0 + .72, X(xm(585)), z0 + 2.96, .1)
    f.recess(X(xm(185)), .15, X(xm(520)), 3.08, .2)
    # garde-corps : texture de LE (grille blanche sur fond transparent)
    if '{R6_RAILLE' not in R.TEX:
        R.TEX['{R6_RAILLE'] = Image.open(os.path.join(HERE, 'verte_rail.png')).convert('RGBA')
    for z in (3.77, 7.07):
        f.op('balcony', X(xm(75)), X(xm(650)), z, 1.0, '{R6_RAILLE', 0, .18)
    # casquette métal (dessus bleu-vert sombre, dessous sombre)
    T.solid(f.name + 'M', (46, 86, 92)); f.op('slab', X(xm(45)), X(xm(680)), 10.4, .6, .2, 0, f.name + 'M')
    # marche du seuil
    T.solid(f.name + 'K', (170, 168, 160)); f.op('box', X(xm(160)), X(xm(545)), 0, .15, 0, .3, f.name + 'K')
    # pignon : panneau de 0,1 m avec le haut du dessin, blanc → transparent
    g = _alpha_white(src.crop((0, 0, W_IMG, round(zpx(Z_ROOF)))))
    R.TEX['{' + f.name + 'G'] = g
    xg0, xg1 = X(xm(0)), X(xm(W_IMG))
    zt = Z_ROOF + (zpx(Z_ROOF)) / PPM
    T.op_box(f, max(0, xg0), min(f.W, xg1), Z_ROOF, zt, -.1, 0, f.flat, '{' + f.name + 'G')
    print('maison verte : parcelle %.2f m, mur %.2f m, hauteur %.1f m, pignon jusqu à %.1f m (y %d..%d)' % (f.W, wm, f.H, zt, f.a, f.b))


def install(maisons_tn, rue):
    global T, R
    T, R = maisons_tn, rue
    T.TREES[:] = [(m, ('e' if hn == 'd' else hn), (.2 if hn == 'd' else t)) for m, hn, t in T.TREES]   # l'arbre devant la maison rose va devant la villa e
    for i, h in enumerate(T.HOUSES):
        if h[0] == 'x':
            T.HOUSES[i] = ('x', h_verte, h[2], Z_ROOF, WALL)
        if h[0] == 'd':                                   # maison rose (position supposée : après le restaurant coréen)
            T.HOUSES[i] = ('d', h_hong, 4.1, 10.8, (232, 198, 184))      # parcelle élargie (prise sur d2)
        if h[0] == 'd2':
            T.HOUSES[i] = (h[0], h[1], 3.7, h[3], h[4])
        if h[0] == 'w':                                   # n° 94 : parcelle élargie à 5,7 m (prise sur la maison y)
            T.HOUSES[i] = ('w', h_94, 5.7, 11.5, (206, 204, 198))
        if h[0] == 'y':
            T.HOUSES[i] = (h[0], h[1], 4.9, h[3], h[4])


# ------------------------------------------------------------------ maison n° 94 (grise, colonnes, balcons cintrés, cour clôturée)
N94 = dict(X0=40, X1=810, Y0=205, YG=1770, PPM=136.0)     # mur 40..810 px = 5,66 m ; sol du dessin à y 1770 ; corniche à y 205
D94 = 2.0                                                 # profondeur de la cour devant la maison (m)


def _gate_tex(name):
    """Portail : barreaux gris verticaux sur fond transparent."""
    if name in R.TEX: return name
    im = Image.new('RGBA', (128, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = (146, 148, 152, 255)
    for x in range(2, 128, 9): d.rectangle([x, 0, x + 2, 63], fill=c)
    d.rectangle([0, 4, 127, 7], fill=c); d.rectangle([0, 56, 127, 59], fill=c)
    R.TEX[name] = im; return name


def h_94(f):
    """Maison n° 94 : grise à bandeaux de brique, deux colonnes sur toute la hauteur, balcons cintrés à balustres,
    fronton au-dessus du RDC, pignon à ornement ; en retrait de 2 m derrière une cour à portail."""
    M = T.M; p = 120
    src = Image.open(os.path.join(HERE, 'n94_facade.png')).convert('RGB')
    X0, X1, Y0, YG, PPM = (N94[k] for k in ('X0', 'X1', 'Y0', 'YG', 'PPM'))
    xm = lambda px_: (px_ - X0) / PPM
    zm = lambda py_: (YG - py_) / PPM
    f.H = zm(Y0)                                            # 11,5 m jusqu'au-dessus de la corniche
    W = f.W; D = D94; XF = R.XF
    base = R.img(R.plaster(round(W * p), round(f.H * p), f.wall, .5))
    base.paste(src.crop((X0, Y0, X1, YG)).resize((round(xm(X1) * p), round(f.H * p)), Image.LANCZOS), (0, 0))
    f.im = base; f.d = ImageDraw.Draw(base); f.px = p
    # toute la façade en retrait de la cour ; menuiseries en retrait en plus
    f.recess(0, 0, W, f.H, D)
    for py0, py1 in ((640, 410), (1100, 880)): f.recess(xm(90), zm(py0), xm(225), zm(py1), D + .1)      # fenêtres de gauche
    f.recess(xm(90), 0, xm(225), zm(1380), D + .2)                                                      # porte de gauche
    for py0, py1 in ((690, 480), (1115, 880)):                                                          # fenêtres entre les colonnes
        for a_, b_ in ((435, 580), (355, 395), (650, 690)): f.recess(xm(a_), zm(py0), xm(b_), zm(py1), D + .15)
    f.recess(xm(360), 0, xm(670), zm(1320), D + .25)                                                    # grande porte en arc
    # colonnes sur toute la hauteur, au nu des balcons
    col = T.solid(f.name + 'C', (226, 224, 218))
    for px_ in (335, 697): f.op('column', xm(px_), 0, f.H - .05, -D + .5, .3, col)
    # balcons cintrés (dalle + balustres) aux étages 1 et 2
    for py in (1280, 800):
        z = zm(py)
        f.op('slab', xm(300), xm(725), z, .7 - D, .18, .45, None, D)
        f.op('rail', xm(300), xm(725), z, .7 - D, 'bal', .45, .9, D)
    f.op('slab', xm(250), xm(810), zm(1262), .25 - D, .18, 0, None, D)                                 # entablement du fronton
    f.op('slab', 0, W, zm(205), .3 - D, zm(205) - zm(265), 0, None, D)                                 # corniche
    # auvents de tuiles au-dessus des fenêtres de gauche
    for py in (810, 1290):
        T.slope(XF - D * M, XF - D * M + .5 * M, T.Y(f, xm(60)), T.Y(f, xm(240)), T.Zm(zm(py)) - 4, T.Zm(zm(py) - .35) - 2, T.Zm(zm(py)) + 2, T.Zm(zm(py) - .35) + 4, 'R6_TILE', 'R6_TILE')
    # pignon : panneau transparent au-dessus de la corniche
    g = _alpha_white(src.crop((X0, 0, X1, Y0)), 236)
    R.TEX['{' + f.name + 'G'] = g
    T.op_box(f, 0, W, f.H, zm(0), -D - .1, -D, f.flat, '{' + f.name + 'G')
    # cour : sol carrelé, murs latéraux, 3 piliers et portails
    tile = T.solid(f.name + 'T', (186, 96, 70)); wall = T.solid(f.name + 'W2', (214, 212, 206))
    T.op_box(f, 0, W, 0, .04, -D, 0, tile)
    T.op_box(f, 0, .08, 0, f.H, -D, 0, wall); T.op_box(f, W - .08, W, 0, f.H, -D, 0, wall)
    pil = T.solid(f.name + 'P', (222, 220, 214))
    for x in (.25, W / 2, W - .25):
        T.op_box(f, x - .2, x + .2, 0, 2.0, -.4, 0, pil)
        T.op_box(f, x - .26, x + .26, 2.0, 2.2, -.46, .06, 'R6_TILE')
    gate = _gate_tex('{R6_GATE94')
    for x0, x1 in ((.45, W / 2 - .2), (W / 2 + .2, W - .45)):
        R.box(XF - 6, T.Y(f, x0), T.Zm(0), XF - 2, T.Y(f, x1), T.Zm(1.7), {'all': 'NULL', 'e': (gate, 'fit'), 'w': (gate, 'fit')})
    for x in (.9, W - .9): f.op('model', 'buisson', x, -1.0)
    print('maison 94 : parcelle %.2f m, mur %.2f m, hauteur %.1f m, pignon jusqu à %.1f m (y %d..%d)' % (W, xm(X1), f.H, zm(0), f.a, f.b))


# ------------------------------------------------------------------ maison rose (fronton sculpté, loggia à colonnes, frise ornée)
HONG = dict(X0=55, X1=670, PPM=182.0, W_IMG=725, H_IMG=2170)   # mur 55..670 px = 3,38 m ; étage 3,3 m = 600 px


def h_hong(f):
    """Maison rose : RDC boutique à grille accordéon sous une frise ornée, étage à deux portes-fenêtres et balconnets
    en fer, dernier niveau en loggia derrière deux colonnes, corniche et fronton sculpté."""
    M = T.M; p = 150
    src = Image.open(os.path.join(HERE, 'hong_facade.png')).convert('RGB')
    X0, X1, PPM, W_IMG, H_IMG = (HONG[k] for k in ('X0', 'X1', 'PPM', 'W_IMG', 'H_IMG'))
    xm = lambda px_: (px_ - X0) / PPM
    zm = lambda py_: (H_IMG - py_) / PPM
    W = f.W; wm = xm(X1); xo = max(0.0, (W - wm) / 2); X = lambda x: xo + x
    f.H = zm(210)                                           # haut de la corniche (10,8 m) ; au-dessus : fronton
    base = R.img(R.plaster(round(W * p), round(f.H * p), f.wall, .5))
    base.paste(src.crop((X0, 210, X1, H_IMG)).resize((round(wm * p), round(f.H * p)), Image.LANCZOS), (round(xo * p), 0))
    f.im = base; f.d = ImageDraw.Draw(base); f.px = p
    # loggia du dernier niveau (1,5 m) ; dessous de la loggia et fond : enduit rose clair
    T.solid(f.name + 'L', (236, 206, 196))
    f.recess(X(xm(135)), zm(700), X(xm(595)), f.H, 1.5, f.name + 'L')
    col = T.solid(f.name + 'C', (238, 200, 188))
    for px_ in (105, 625): f.op('column', X(xm(px_)), zm(700), f.H - .02, .0, .3, col)
    f.op('slab', X(xm(X0)), X(xm(X1)), zm(700), .3, zm(700) - zm(760), 0, None)            # dalle de la terrasse
    f.op('rail', X(xm(135)), X(xm(595)), zm(700), .3, 'bal', 0, .9)                          # balustres
    f.op('slab', X(xm(X0)), X(xm(X1)), f.H, .3, f.H - zm(280), 0, None)                      # corniche
    # étage : portes-fenêtres en retrait, balconnets en fer
    for a_, b_ in ((160, 365), (440, 595)):
        f.recess(X(xm(a_)), zm(1290), X(xm(b_)), zm(850), .2)
        f.op('slab', X(xm(a_)) - .05, X(xm(b_)) + .05, zm(1290), .3, .12, 0, None)
        f.op('rail', X(xm(a_)) - .05, X(xm(b_)) + .05, zm(1290), .3, 'iron', 0, .9)
    # RDC : imposte verte puis grille accordéon en retrait
    f.recess(X(xm(160)), zm(1700), X(xm(570)), zm(1640), .1)
    f.recess(X(xm(160)), 0, X(xm(570)), zm(1700), .3)
    # fronton : panneau transparent au-dessus de la corniche
    g = _alpha_white(src.crop((X0, 0, X1, 210)), 238)
    R.TEX['{' + f.name + 'G'] = g
    T.op_box(f, X(0), X(wm), f.H, zm(0), -.1, 0, f.flat, '{' + f.name + 'G')
    print('maison rose : parcelle %.2f m, mur %.2f m, hauteur %.1f m, fronton jusqu à %.1f m (y %d..%d)' % (W, wm, f.H, zm(0), f.a, f.b))
