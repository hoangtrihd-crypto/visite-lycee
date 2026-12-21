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
    """Fond blanc du dessin → transparent : seulement la zone blanche reliée au bord de l'image (le ciel),
    pas les blancs de la façade elle-même (panneaux, corniches)."""
    a = np.asarray(im.convert('RGB'))
    h, w = a.shape[:2]
    m = Image.fromarray(np.where(a.min(axis=2) >= thr, 255, 0).astype(np.uint8), 'L')
    for x in range(w):
        for y in (0, h - 1):
            if m.getpixel((x, y)) == 255: ImageDraw.floodfill(m, (x, y), 128)
    for y in range(h):
        for x in (0, w - 1):
            if m.getpixel((x, y)) == 255: ImageDraw.floodfill(m, (x, y), 128)
    sky = np.asarray(m) == 128
    alpha = np.where(sky, 0, 255).astype(np.uint8)
    return Image.fromarray(np.dstack([a, alpha]), 'RGBA')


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
    for i, h in enumerate(T.HOUSES):
        if h[0] == 'x':
            T.HOUSES[i] = ('x', h_verte, h[2], Z_ROOF, WALL)
