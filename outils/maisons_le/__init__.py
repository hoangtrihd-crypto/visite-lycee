"""Maisons dessinées d'après les images fournies par LE (dessin de façade redressé + texture de garde-corps).

Méthode du skill « façade maison-tube CS 1.6 » : une texture photo de la façade calée sur largeur × hauteur,
menuiseries sur un plan en retrait de 8 u, balcons et casquettes en 3D, pignon sur un panneau à ciel transparent.
Utilisé par rue.py avec --le : remplace la maison « x » (turquoise) de la rue Thanh Niên par la maison verte."""
import os
import numpy as np
from PIL import Image, ImageDraw

T = R = None
HERE = os.path.dirname(os.path.abspath(__file__))
PPM = 167.0                      # px par mètre dans le dessin verte_facade.png (étage 3,3 m)
X0, X1 = 60, 665                 # bords du mur dans le dessin (px) → mur de 3,62 m
H_IMG, W_IMG = 2170, 725
Z_ROOF = 11.0                    # haut de la façade rectangulaire ; au-dessus : pignon (panneau transparent)
WALL = (150, 225, 200)


def _alpha_white(im, lo=228, hi=250):
    """Fond blanc du dessin → transparent (ciel), avec un dégradé pour les bords."""
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    mn = a.min(axis=2)
    alpha = np.clip((hi - mn) * 255 / (hi - lo), 0, 255).astype(np.uint8)
    out = np.dstack([a.astype(np.uint8), alpha])
    return Image.fromarray(out, 'RGBA')


def h_verte(f):
    """Maison verte à 3 niveaux, balcons aux étages, casquette métal, pignon à tuiles roses."""
    M = T.M
    src = Image.open(os.path.join(HERE, 'verte_facade.png')).convert('RGB')
    wm = (X1 - X0) / PPM                                   # 3,62 m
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
        f.recess(X(1.23), z0, X(2.34), z0 + 2.96, .2)
        f.recess(X(.42), z0 + .72, X(1.05), z0 + 2.96, .1); f.recess(X(2.51), z0 + .72, X(3.14), z0 + 2.96, .1)
    f.recess(X(.75), .15, X(2.75), 3.08, .2)
    # garde-corps : texture de LE (grille blanche sur fond transparent)
    if '{R6_RAILLE' not in R.TEX:
        R.TEX['{R6_RAILLE'] = Image.open(os.path.join(HERE, 'verte_rail.png')).convert('RGBA')
    for z in (3.77, 7.07):
        f.op('balcony', X(.1), X(3.52), z, 1.0, '{R6_RAILLE', 0, .18)
    # casquette métal (dessus bleu-vert sombre, dessous sombre)
    T.solid(f.name + 'M', (46, 86, 92)); f.op('slab', X(-.1), X(3.72), 10.4, .6, .2, 0, f.name + 'M')
    # marche du seuil
    T.solid(f.name + 'K', (170, 168, 160)); f.op('box', X(.6), X(2.9), 0, .15, 0, .3, f.name + 'K')
    # pignon : panneau de 0,1 m avec le haut du dessin, blanc → transparent
    g = _alpha_white(src.crop((0, 0, W_IMG, round(zpx(Z_ROOF)))))
    R.TEX['{' + f.name + 'G'] = g
    xg0, xg1 = X(-X0 / PPM), X((W_IMG - X0) / PPM)
    zt = Z_ROOF + (zpx(Z_ROOF)) / PPM
    T.op_box(f, max(0, xg0), min(f.W, xg1), Z_ROOF, zt, -.1, 0, f.flat, '{' + f.name + 'G')
    print('maison verte : parcelle %.2f m, mur %.2f m, hauteur %.1f m, pignon jusqu à %.1f m (y %d..%d)' % (f.W, wm, f.H, zt, f.a, f.b))


def install(maisons_tn, rue):
    global T, R
    T, R = maisons_tn, rue
    for i, h in enumerate(T.HOUSES):
        if h[0] == 'x':
            T.HOUSES[i] = ('x', h_verte, h[2], Z_ROOF, WALL)
