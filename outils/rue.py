"""Version 4 : tronçon d'essai de la rue Thanh Niên (100 m au nord du carrefour Canh Nông, le long du lac Bạch Đằng).

La rue est ajoutée à la map comme des brosses Hammer ordinaires (mêmes règles que le reste) : build.py et bake.py
la traitent donc comme la map d'origine (collisions, lumière précalculée).

Usage :
  python3 -I outils/rue.py build <map.rmf> <sortie web1> <wad...> --cstrike <dir>
  python3 -I outils/rue.py bake  <map.rmf> <web1> <sortie v4> <wad...> --cstrike <dir> --width 4096 --hours 7

Plan : OpenStreetMap (© contributeurs OpenStreetMap, ODbL) : axe de Đường Thanh Niên, rive ouest du lac
(way 24427614), tourné de -2,43° pour que la rue suive l'axe Y de la map, calé sur le carrefour Canh Nông.
Les maisons ne sont pas dans OSM sur ce tronçon : largeurs et hauteurs typiques des maisons-tubes (4 à 6 m, 2 à 5 niveaux),
façades génériques dessinées ici (aucune image Street View)."""
import sys, os, math, random, colorsys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import rmf as rmf_mod
import wad as wad_mod

FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
RNG = random.Random(4)

# ---------------------------------------------------------------- coupe de la rue (unités Hammer, 1 u = 2,54 cm)
XF = 1096            # alignement des façades (comme la maison d'angle existante)
XB = XF - 556        # fond des maisons (14 m de profondeur)
X_CURB_W = 1192      # bordure ouest
X_ROAD_E = 1536      # bord est de la chaussée
Y_HOUSES = 2224      # première maison (juste après la maison d'angle)
Y_JOIN = 2624        # fin de la rue existante
Y_END = 6560         # fin du tronçon jouable (100 m)
Y_VIS = 7600         # la rue continue un peu au-delà de la barrière (décor)
ALLEY = (4620, 4740) # une ruelle (ngõ)
Z_WATER = -24


def shore_x(y):
    """Rive ouest du lac Bạch Đằng d'après OSM (points (2199,2827) et (2088,6796) une fois recalés)."""
    return 2199 + (y - 2827) * (2088 - 2199) / (6796 - 2827)


# ---------------------------------------------------------------- textures (palette 8 bits, comme un WAD)
TEX = {}            # nom -> image PIL (RGB, ou RGBA pour les noms en '{')


def to_wad(img, name):
    if name.startswith('{'):
        a = np.asarray(img.convert('RGBA'))
        rgb = Image.fromarray(a[..., :3].copy())
        q = rgb.quantize(255, method=Image.Quantize.MEDIANCUT)
        idx = np.asarray(q).copy(); idx[a[..., 3] < 128] = 255
        pal = (q.getpalette() + [0] * 768)[:765] + [0, 0, 255]
    else:
        q = img.convert('RGB').quantize(256, method=Image.Quantize.MEDIANCUT)
        idx = np.asarray(q); pal = (q.getpalette() + [0] * 768)[:768]
    return (img.width, img.height, idx.astype(np.uint8).tobytes(), bytes(pal))


def noise(w, h, amp, scale=1, seed=None):
    r = np.random.default_rng(seed if seed is not None else RNG.randrange(1 << 30))
    n = r.normal(0, 1, (max(1, h // scale), max(1, w // scale))).astype(np.float32)
    im = Image.fromarray(((n * 40) + 128).clip(0, 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    return (np.asarray(im).astype(np.float32) - 128) / 40 * amp


def plaster(w, h, col, dirt=1.0, seed=None):
    """Enduit peint vieilli : bruit fin + taches + coulures sombres."""
    base = np.zeros((h, w, 3), np.float32) + np.array(col, np.float32)
    base += noise(w, h, 5, 1, seed)[..., None] + noise(w, h, 9, 8)[..., None] * dirt
    streak = noise(w, 1, 1, 2)[0]
    yy = np.linspace(0, 1, h)[:, None]
    base *= (1 - 0.10 * dirt * np.clip(streak, 0, None)[None, :] * (1 - yy))[..., None]
    base *= (1 - 0.12 * dirt * yy ** 6)[..., None]          # salissure en pied de mur
    return base


def img(a): return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


WALLS = [(222, 196, 120), (236, 222, 180), (196, 214, 186), (176, 204, 222), (226, 186, 178), (232, 232, 224),
         (214, 204, 190), (240, 206, 140), (190, 196, 200), (226, 212, 160), (200, 222, 214), (236, 200, 160)]
SIGNS = ['TẠP HOÁ', 'CÀ PHÊ', 'PHỞ BÒ', 'SỬA XE MÁY', 'NHÀ THUỐC', 'BÁNH MÌ', 'TRÀ CHANH', 'GẠO NGON',
         'CƠM BÌNH DÂN', 'HOA TƯƠI', 'VĂN PHÒNG PHẨM', 'BÚN CHẢ', 'KÍNH MẮT', 'CẮT TÓC', 'SỮA CHUA', 'ĐIỆN NƯỚC']
SIGNCOL = [(190, 30, 36), (24, 80, 160), (240, 190, 20), (20, 120, 60), (230, 100, 20), (120, 30, 110)]


def draw_frame_window(d, x0, y0, x1, y1, frame, glass, grille=False, mull=2):
    d.rectangle([x0 - 3, y0 - 3, x1 + 3, y1 + 3], fill=tuple(int(c * .75) for c in frame))
    d.rectangle([x0, y0, x1, y1], fill=frame)
    n = mull; w = (x1 - x0) / n
    for i in range(n):
        a = int(x0 + i * w + 3); b = int(x0 + (i + 1) * w - 3)
        d.rectangle([a, y0 + 3, b, y1 - 3], fill=glass)
        d.line([a + 2, y0 + 5, b - 4, y0 + (y1 - y0) // 2], fill=tuple(min(255, c + 40) for c in glass), width=2)
    if grille:
        g = (40, 40, 44)
        for x in range(x0, x1 + 1, 9): d.line([x, y0, x, y1], fill=g, width=2)
        d.line([x0, (y0 + y1) // 2, x1, (y0 + y1) // 2], fill=g, width=2)


def tex_ground(name, w, h, wall, kind):
    a = plaster(w, h, wall); im = img(a); d = ImageDraw.Draw(im)
    pil = 12; top = 46                      # piliers latéraux, bandeau supérieur (derrière l'enseigne)
    d.rectangle([0, h - 10, w, h], fill=(150, 146, 140))             # marche en carrelage
    for x in range(0, w, 16): d.line([x, h - 10, x, h], fill=(120, 116, 110))
    x0, x1, y0, y1 = pil, w - pil, top, h - 10
    if kind == 'rideau':        # rideau métallique, à moitié ouvert sur une boutique
        dark = np.array(im); op = y0 + (y1 - y0) // 2
        im2 = Image.new('RGB', (x1 - x0, y1 - op), (38, 34, 30)); dd = ImageDraw.Draw(im2)
        for k in range(6):
            yy = 6 + k * 14; dd.rectangle([4, yy, im2.width - 4, yy + 3], fill=(90, 80, 70))
            for j in range(4, im2.width - 8, 10):
                dd.rectangle([j, yy - 9, j + 6, yy], fill=tuple(RNG.randrange(60, 230) for _ in range(3)))
        im.paste(im2, (x0, op))
        for y in range(y0, op, 4): d.line([x0, y, x1, y], fill=(150, 154, 158) if y % 8 else (120, 124, 128))
        d.rectangle([x0, op - 4, x1, op], fill=(90, 92, 96))
    elif kind == 'vitre':       # portes vitrées en aluminium
        draw_frame_window(d, x0, y0, x1, y1, (200, 200, 205), (70, 96, 110), mull=max(2, (x1 - x0) // 48))
    elif kind == 'grille':      # porte accordéon en fer
        d.rectangle([x0, y0, x1, y1], fill=(46, 40, 36))
        for x in range(x0, x1, 8): d.line([x, y0, x + 4, y1], fill=(96, 98, 102), width=2); d.line([x + 4, y0, x, y1], fill=(96, 98, 102), width=2)
    else:                       # 'ouvert' : boutique ouverte, intérieur sombre, tabourets en plastique
        d.rectangle([x0, y0, x1, y1], fill=(52, 46, 40))
        d.rectangle([x0, y0, x1, y0 + 6], fill=(220, 220, 210))       # néon
        for k in range(RNG.randrange(3, 7)):
            cx = RNG.randrange(x0 + 8, x1 - 8); c = RNG.choice([(220, 40, 40), (40, 90, 200), (240, 200, 40), (40, 160, 80)])
            d.rectangle([cx - 6, y1 - 18, cx + 6, y1 - 14], fill=c); d.line([cx - 5, y1 - 14, cx - 6, y1], fill=c, width=2); d.line([cx + 5, y1 - 14, cx + 6, y1], fill=c, width=2)
    TEX[name] = im


def tex_upper(name, w, h, wall, kind, frame):
    a = plaster(w, h, wall); im = img(a); d = ImageDraw.Draw(im)
    d.rectangle([0, h - 9, w, h], fill=tuple(int(c * .82) for c in wall))      # nez de dalle
    glass = RNG.choice([(60, 84, 100), (82, 110, 120), (50, 60, 70)])
    if kind == 'porte':         # porte-fenêtre donnant sur le balcon
        dw = min(w - 30, RNG.choice([96, 112, 128])); x0 = (w - dw) // 2
        draw_frame_window(d, x0, 22, x0 + dw, h - 12, frame, glass, mull=3 if dw > 100 else 2)
        d.rectangle([x0 - 4, 12, x0 + dw + 4, 18], fill=tuple(int(c * .7) for c in wall))
    else:                       # deux fenêtres à grilles, un climatiseur
        ww = (w - 48) // 2
        for x0 in (16, 32 + ww):
            draw_frame_window(d, x0, 30, x0 + ww, 92, frame, glass, grille=True)
            d.rectangle([x0 - 6, 22, x0 + ww + 6, 27], fill=tuple(int(c * .75) for c in wall))
        if RNG.random() < .7:
            ax = RNG.choice([16, w - 60]); d.rectangle([ax, 96, ax + 44, 114], fill=(226, 228, 226)); d.rectangle([ax + 24, 99, ax + 40, 111], fill=(170, 172, 170))
    TEX[name] = im


def tex_parapet(name, w, h, wall):
    a = plaster(w, h, wall); im = img(a); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, 5], fill=tuple(int(c * .8) for c in wall))
    if RNG.random() < .5:
        for x in range(10, w - 10, 14): d.ellipse([x, 12, x + 8, h - 6], fill=tuple(int(c * .88) for c in wall))
    TEX[name] = im


def tex_sign(name, w, h, text, col):
    im = Image.new('RGB', (w, h), col); d = ImageDraw.Draw(im)
    d.rectangle([1, 1, w - 2, h - 2], outline=(250, 250, 250), width=2)
    sz = 30
    while sz > 8:
        f = ImageFont.truetype(FONT, sz); bb = d.textbbox((0, 0), text, font=f)
        if bb[2] - bb[0] < w - 14 and bb[3] - bb[1] < h - 10: break
        sz -= 1
    tc = (30, 30, 30) if col == (240, 190, 20) else (255, 255, 240)
    d.text(((w - (bb[2] - bb[0])) / 2 - bb[0], (h - (bb[3] - bb[1])) / 2 - bb[1]), text, font=f, fill=tc)
    TEX[name] = im


def tex_simple():
    for i, c in enumerate([(200, 196, 186), (186, 180, 170), (214, 204, 186), (176, 176, 172)]):
        TEX['R4_SIDE%d' % i] = img(plaster(128, 128, c, 1.4))
    TEX['R4_ROOF'] = img(plaster(128, 128, (150, 146, 140), 1.6))
    TEX['R4_SLAB'] = img(plaster(64, 64, (200, 198, 192), .6))
    for i, c in enumerate([(178, 70, 52), (60, 100, 150), (200, 200, 204)]):
        a = np.zeros((128, 128, 3), np.float32) + c
        a *= (0.82 + 0.18 * np.cos(np.arange(128) / 128 * 2 * math.pi * 16))[None, :, None]
        a += noise(128, 128, 6)[..., None]
        TEX['R4_TON%d' % i] = img(a)
    a = np.zeros((64, 64, 3), np.float32) + (200, 204, 208); a *= (0.8 + 0.2 * np.cos(np.arange(64) / 64 * 2 * math.pi * 3))[None, :, None]
    TEX['R4_TANK'] = img(a)
    # eau du lac : couleur prise dans le ciel bachdang (côté est)
    a = np.zeros((256, 256, 3), np.float32) + (112, 122, 126)
    rip = noise(256, 256, 1, 1)
    a += noise(256, 256, 6, 8)[..., None] + np.clip(rip - 1.2, 0, None)[..., None] * np.array([30, 34, 36])
    a[::1] += (np.sin(np.arange(256) / 256 * 2 * np.pi * 24)[:, None, None] * 3)
    TEX['R4_WATER'] = img(a)
    a = np.zeros((64, 128, 3), np.float32) + (150, 146, 136)
    im = img(a + noise(128, 64, 14, 2)[..., None]); d = ImageDraw.Draw(im)
    for y in range(0, 64, 16):
        off = 0 if (y // 16) % 2 else 16
        for x in range(-16 + off, 128, 32): d.rectangle([x, y, x + 31, y + 15], outline=(110, 106, 98))
    TEX['R4_STONE'] = im
    # garde-corps (transparents)
    for i in range(3):
        im = Image.new('RGBA', (128, 40), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        c = [(40, 40, 44, 255), (236, 236, 230, 255), (120, 90, 50, 255)][i]
        d.rectangle([0, 0, 127, 4], fill=c); d.rectangle([0, 34, 127, 39], fill=c)
        if i == 0:
            for x in range(4, 128, 12): d.line([x, 4, x, 34], fill=c, width=2); d.ellipse([x - 4, 14, x + 4, 24], outline=c, width=2)
        elif i == 1:
            for x in range(4, 128, 16): d.ellipse([x, 6, x + 9, 33], fill=c)
        else:
            for x in range(4, 128, 10): d.rectangle([x, 4, x + 2, 34], fill=c)
        TEX['{R4_RAIL%d' % i] = im
    im = Image.new('RGBA', (128, 48), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for x in (0, 64): d.rectangle([x, 0, x + 6, 47], fill=(206, 204, 196, 255))
    d.rectangle([0, 0, 127, 5], fill=(206, 204, 196, 255))
    for x in range(10, 128, 8):
        if x % 64 > 8: d.rectangle([x, 6, x + 2, 47], fill=(60, 70, 66, 255))
    d.rectangle([0, 26, 127, 28], fill=(60, 70, 66, 255))
    TEX['{R4_LRAIL'] = im
    im = Image.new('RGB', (128, 48), (240, 240, 236)); d = ImageDraw.Draw(im)
    for x in range(-48, 128, 32): d.polygon([(x, 0), (x + 16, 0), (x + 64, 48), (x + 48, 48)], fill=(230, 90, 20))
    d.rectangle([0, 0, 127, 47], outline=(60, 60, 60), width=2)
    TEX['R4_BARRIER'] = im


# ---------------------------------------------------------------- brosses
BR = []      # brosses ajoutées : dict(ent=None, faces=[...])
NEWENT = []  # entités ajoutées (arbres, poteaux)


def face(verts, tex, mode='world', box=None, tw=None, th=None, scale=1.0):
    """verts : polygone (ordre quelconque, plan). mode 'world' : projection sur l'axe dominant, taille réelle de texture
    × scale ; mode 'fit' : texture étirée une fois sur le rectangle (box = origine, axe u, axe v, longueur u, longueur v)."""
    vs = [tuple(float(c) for c in v) for v in verts]
    if mode == 'fit':
        o, ua, va, lu, lv = box
        w, h = tw, th
        usc = lu / w; vsc = lv / h
        us = -(o[0] * ua[0] + o[1] * ua[1] + o[2] * ua[2]) / usc
        vs_ = -(o[0] * va[0] + o[1] * va[1] + o[2] * va[2]) / vsc
        return dict(tex=tex, ua=ua, us=us, va=va, vs=vs_, usc=usc, vsc=vsc, verts=vs)
    n = np.cross(np.subtract(vs[1], vs[0]), np.subtract(vs[2], vs[0])); k = int(np.argmax(np.abs(n)))
    if k == 2: ua, va = (1, 0, 0), (0, -1, 0)
    elif k == 0: ua, va = (0, 1, 0), (0, 0, -1)
    else: ua, va = (1, 0, 0), (0, 0, -1)
    return dict(tex=tex, ua=ua, us=0.0, va=va, vs=0.0, usc=scale, vsc=scale, verts=vs)


def box(x0, y0, z0, x1, y1, z1, tex, out=None):
    """Brosse pavé. tex : dict par face ('top','bottom','n','s','e','w') -> nom ou (nom, mode, …) ; défaut NULL."""
    def t(k):
        v = tex.get(k, tex.get('all', 'NULL'))
        return v if isinstance(v, tuple) else (v,)
    P = {'top': [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)],
         'bottom': [(x0, y0, z0), (x0, y1, z0), (x1, y1, z0), (x1, y0, z0)],
         'e': [(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)],
         'w': [(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)],
         'n': [(x0, y1, z0), (x0, y1, z1), (x1, y1, z1), (x1, y1, z0)],
         's': [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)]}
    fit = {  # (origine, axe u, axe v, longueur u, longueur v) : u horizontal, v vers le bas
        'e': ((x1, y0, z1), (0, 1, 0), (0, 0, -1), y1 - y0, z1 - z0),
        'w': ((x0, y1, z1), (0, -1, 0), (0, 0, -1), y1 - y0, z1 - z0),
        'n': ((x1, y1, z1), (-1, 0, 0), (0, 0, -1), x1 - x0, z1 - z0),
        's': ((x0, y0, z1), (1, 0, 0), (0, 0, -1), x1 - x0, z1 - z0),
        'top': ((x0, y1, z1), (1, 0, 0), (0, -1, 0), x1 - x0, y1 - y0)}
    fs = []
    for k, vs in P.items():
        spec = t(k); name = spec[0]
        if len(spec) > 1 and spec[1] == 'fit':
            im = TEX[name]; fs.append(face(vs, name.upper(), 'fit', fit[k], im.width, im.height))
        else:
            fs.append(face(vs, name.upper(), scale=spec[1] if len(spec) > 1 else 1.0))
    b = dict(ent=None, faces=fs); (out if out is not None else BR).append(b); return b


def prism(poly, z0, z1, top, side, bottom='NULL', top_scale=1.0):
    """Prisme vertical à base polygonale convexe (sens trigonométrique), textures en projection monde."""
    fs = [face([(x, y, z1) for x, y in poly], top, scale=top_scale), face([(x, y, z0) for x, y in poly[::-1]], bottom)]
    for i in range(len(poly)):
        (ax, ay), (bx, by) = poly[i], poly[(i + 1) % len(poly)]
        sd = side(i) if callable(side) else side
        fs.append(face([(ax, ay, z0), (bx, by, z0), (bx, by, z1), (ax, ay, z1)], sd))
    BR.append(dict(ent=None, faces=fs))


def wedge(x0, x1, y0, y1, zb, zback, zfront, tex):
    """Toit en appentis : pente du fond (x0, haut) vers la rue (x1, bas)."""
    fs = [face([(x0, y0, zback), (x1, y0, zfront), (x1, y1, zfront), (x0, y1, zback)], tex),
          face([(x0, y0, zb), (x0, y1, zb), (x1, y1, zb), (x1, y0, zb)], 'NULL'),
          face([(x0, y0, zb), (x1, y0, zb), (x1, y0, zfront), (x0, y0, zback)], tex),
          face([(x0, y1, zb), (x0, y1, zback), (x1, y1, zfront), (x1, y1, zb)], tex),
          face([(x1, y0, zb), (x1, y1, zb), (x1, y1, zfront), (x1, y0, zfront)], tex),
          face([(x0, y0, zb), (x0, y0, zback), (x0, y1, zback), (x0, y1, zb)], 'NULL')]
    BR.append(dict(ent=None, faces=fs))


# ---------------------------------------------------------------- la rue
def street():
    y0, y1 = Y_JOIN, Y_VIS
    # chaussée et bordures dans le prolongement exact de l'existant (mêmes textures)
    box(X_CURB_W, y0, 0, X_ROAD_E, y1, 24, {'top': 'PAVEMENT001'})
    box(X_CURB_W, y0, 0, X_CURB_W + 8, y1, 32, {'top': 'SILO2_WET1B', 'e': 'SILO2_WET1B'})
    box(X_ROAD_E, y0, 0, X_ROAD_E + 8, y1, 32, {'top': 'PAVEMENT001', 'w': 'PAVEMENT001'})
    box(1544, y0, 0, 1632, y1, 32, {'top': 'OPT_CUGROUNDA'})
    box(1632, y0, 0, 1696, y1, 32, {'top': 'MILGROUND005'})
    # trottoir ouest (carrelage) devant les maisons, y compris le bout entre la maison d'angle et l'ancienne fin
    box(XF, Y_HOUSES, 0, X_CURB_W, y1, 32, {'top': 'OPT_CUGROUNDA'})
    # parc jusqu'à la rive (tracé OSM), en tranches pour suivre la rive légèrement oblique
    ys = list(range(y0, y1, 400)) + [y1]
    for a, b in zip(ys, ys[1:]):
        sa, sb = shore_x(a), shore_x(b)
        prism([(1696, a), (sa - 16, a), (sb - 16, b), (1696, b)], 0, 32, 'MILGROUND002', 'MILGROUND002')
        # quai en pierre et garde-corps
        prism([(sa - 16, a), (sa, a), (sb, b), (sb - 16, b)], Z_WATER - 40, 40, 'R4_STONE', 'R4_STONE')
        prism([(sa, a), (sa + 2, a), (sb + 2, b), (sb, b)], 40, 88, 'NULL', lambda i: '{R4_LRAIL' if i in (1, 3) else 'NULL')
        # eau du lac (jusqu'à 60 m de la rive ; au-delà, le ciel montre déjà le lac)
        prism([(sa, a), (sa + 2400, a), (sb + 2400, b), (sb, b)], Z_WATER - 32, Z_WATER, 'R4_WATER', 'NULL', top_scale=4.0)
    # barrière de fin de tronçon (rouge et blanche) + mur invisible
    for xa, xb in ((XF + 8, X_CURB_W - 8), (1210, 1520), (1552, 1690)):
        box(xa, Y_END, 32 if xa != 1210 else 24, xb, Y_END + 6, 72, {'s': ('R4_BARRIER', 'fit'), 'n': ('R4_BARRIER', 'fit'), 'top': 'R4_SLAB'})
    box(XF, Y_END, 0, 2400, Y_END + 8, 1000, {'all': 'CLIP'})
    # quai : mur invisible le long de l'eau
    for a, b in zip(ys, ys[1:]):
        prism([(shore_x(a), a), (shore_x(a) + 32, a), (shore_x(b) + 32, b), (shore_x(b), b)], 0, 1000, 'CLIP', 'CLIP')


def houses():
    y = Y_HOUSES; specs = []
    while y < Y_VIS:
        if y == ALLEY[0]:
            # ruelle : sol, mur de clôture au fond
            box(XB, ALLEY[0], 0, XF, ALLEY[1], 34, {'top': 'OPT_CUGROUNDA'})
            box(XF - 420, ALLEY[0], 0, XF - 404, ALLEY[1], 200, {'e': 'R4_SIDE1', 'top': 'R4_SLAB'})
            y = ALLEY[1]; continue
        w = RNG.choice([152, 160, 168, 176, 184, 192, 200, 216, 232])
        lim = ALLEY[0] if y < ALLEY[0] else Y_VIS
        if lim - (y + w) < 120: w = lim - y          # la dernière maison avant la ruelle / la fin prend le reste
        specs.append((y, y + w)); y += w
    tops = []
    plan = []
    for k, (a, b) in enumerate(specs):
        nf = RNG.choices([2, 3, 4, 5], [2, 4, 3, 1])[0]
        plan.append(nf); tops.append(32 + 152 + 128 * (nf - 1) + 40)
    for k, (a, b) in enumerate(specs):
        nf = plan[k]; w = b - a; wall = RNG.choice(WALLS)
        xb = XF - 300 if a < 2330 else XB      # les maisons de la rue Canh Nông occupent l'arrière au début
        frame = RNG.choice([(120, 78, 44), (210, 210, 214), (150, 110, 70), (96, 60, 36)])
        side = 'R4_SIDE%d' % RNG.randrange(4)
        left = tops[k - 1] if k > 0 else 10000      # voisin sud (maison d'angle existante au début)
        right = tops[k + 1] if k + 1 < len(specs) else 0
        if k + 1 < len(specs) and specs[k + 1][0] != b: right = 0
        if k > 0 and specs[k - 1][1] != a: left = 0
        z = 32
        levels = [(z, z + 152, 'G')] + [(32 + 152 + 128 * j, 32 + 152 + 128 * (j + 1), 'U') for j in range(nf - 1)]
        levels.append((levels[-1][1], levels[-1][1] + 40, 'P'))
        bal = RNG.random() < .75
        gkind = RNG.choice(['rideau', 'vitre', 'grille', 'ouvert', 'rideau', 'ouvert'])
        for li, (z0, z1, kind) in enumerate(levels):
            name = 'R4_H%02d_%d' % (k, li)
            if kind == 'G': tex_ground(name, w, z1 - z0, wall, gkind)
            elif kind == 'U': tex_upper(name, w, z1 - z0, wall, 'porte' if bal else RNG.choice(['porte', 'fenetres']), frame)
            else: tex_parapet(name, w, z1 - z0, wall)
            t = {'e': (name, 'fit'),
                 's': side if z1 > left else 'NULL', 'n': side if z1 > right else 'NULL'}
            if kind == 'P': t['top'] = 'R4_ROOF'
            if li == 0: box(xb, a, 0, XF, b, z0, {'e': 'R4_SLAB', 'top': 'NULL'})      # dalle du RDC (marche)
            box(xb, a, z0, XF, b, z1, t)
        roof = levels[-1][1]
        # enseigne au-dessus du RDC, auvent ou balcons
        g1 = levels[0][1]
        sname = 'R4_SIGN%02d' % k; tex_sign(sname, w - 8, 40, RNG.choice(SIGNS), RNG.choice(SIGNCOL))
        box(XF, a + 4, g1 - 46, XF + 6, b - 4, g1 - 6, {'e': (sname, 'fit'), 'top': 'R4_SLAB', 'bottom': 'R4_SLAB', 'n': 'R4_SLAB', 's': 'R4_SLAB'})
        if RNG.random() < .5:
            ton = 'R4_TON%d' % RNG.randrange(3)
            box(XF + 6, a + 2, g1 - 4, XF + 70, b - 2, g1, {'top': ton, 'bottom': ton, 'e': ton, 'n': ton, 's': ton})
        if bal:
            rail = '{R4_RAIL%d' % RNG.randrange(3)
            for z0, z1, kind in levels[1:-1]:
                box(XF, a + 6, z0 - 8, XF + 44, b - 6, z0, {'top': 'R4_SLAB', 'bottom': 'R4_SLAB', 'e': 'R4_SLAB', 'n': 'R4_SLAB', 's': 'R4_SLAB'})
                box(XF + 40, a + 6, z0, XF + 44, b - 6, z0 + 40, {'e': (rail, 'fit'), 'w': (rail, 'fit')})
                for yy in (a + 6, b - 10):
                    box(XF, yy, z0, XF + 40, yy + 4, z0 + 40, {'n': (rail, 'fit'), 's': (rail, 'fit')})
        # toit : appentis en tôle ou réservoir d'eau
        if RNG.random() < .4:
            wedge(xb + 8, XF - 120, a + 4, b - 4, roof, roof + 86, roof + 26, 'R4_TON%d' % RNG.randrange(3))
        else:
            tx = XF - RNG.randrange(160, 300)
            box(tx, a + 30, roof, tx + 36, a + 66, roof + 40, {'all': 'R4_TANK'})


def trees_and_poles(ents):
    """Arbres et herbes du parc : on reprend le motif de l'existant (y de -100 à 2300) décalé vers le nord."""
    src = [e for e in ents if e['kv'].get('model', '').endswith('.mdl') and e['origin'][0] > 1650 and -100 <= e['origin'][1] < 2300]
    for shift in (2500, 5000):
        for e in src:
            x, y, z = e['origin']
            if Y_JOIN + 40 < y + shift < Y_VIS - 40 and x < shore_x(y + shift) - 60:
                NEWENT.append(dict(classname=e['classname'], flags=0, kv=dict(e['kv']), origin=(x, y + shift, z)))
    for y in range(Y_JOIN + 300, Y_VIS, 1100):   # poteaux électriques sur le trottoir ouest
        if not (ALLEY[0] - 40 < y < ALLEY[1] + 40):
            NEWENT.append(dict(classname='cycler_sprite', flags=0, kv={'model': 'models/rue/cot_dien.mdl', 'angles': '0 0 0'}, origin=(1176, y, 32)))
    for y in range(Y_JOIN + 800, Y_VIS, 1100):   # badamiers (bàng) devant les maisons
        NEWENT.append(dict(classname='cycler', flags=0, kv={'model': 'models/rue/cay_bang.mdl', 'angles': '0 %d 0' % RNG.randrange(360)}, origin=(1150, y, 32)))


def sky_envelope():
    """Remplace le mur de ciel nord et le mur de ciel est par une enveloppe qui englobe le nouveau tronçon."""
    S = {'all': 'SKY'}
    X0, X1, Y1 = 240, 3700, Y_VIS + 64
    box(-3526, 3392, -64, X0, 3456, 1088, S)               # reste du mur nord d'origine, à l'ouest
    box(2176, -896, -64, 2240, Y_JOIN, 1088, S)            # reste du mur est d'origine, au sud
    box(X0 - 64, 2340, -192, X0, Y1, 1088, S)               # ouest (derrière les maisons)
    box(X0, Y1, -192, X1, Y1 + 64, 1088, S)                # nord
    box(X1, Y_JOIN, -192, X1 + 64, Y1, 1088, S)            # est (sur le lac)
    box(X0, Y_HOUSES, -256, X1, Y1, -192, S)               # sol
    box(X0, Y_HOUSES, 1024, X1, Y1, 1088, S)               # plafond
    box(2240, Y_JOIN - 64, -192, X1, Y_JOIN, 1088, S)      # sud, au-dessus du lac devant l'existant
    # fonds sous l'eau et derrière les maisons (pour les rayons de lumière)
    box(X0, Y_HOUSES, -192, X1, Y1, Z_WATER - 32, {'all': 'NULL'})


DROP = ((1024, 2624, -64, 2048, 2688, 136), (2176, -896, -64, 2240, 3392, 1088), (-3526, 3392, -64, 2240, 3456, 1088))
DROP_PRED = None     # v6 : prédicat (mn, mx) -> True pour d'autres brosses à enlever
ENT_PRED = None      # v14 : prédicat (entité d'origine) -> True pour l'enlever
BIG_EXTRA = ()       # v14 : autres textures à grands luxels
EXTRA = []           # v14 : fonctions appelées après sky_envelope()
STATE = dict(T={}, wads=[], old_sizes=None)


def patched_parse(path):
    """Remplace rmf.parse dans build.py / bake.py : map d'origine + rue."""
    from build import NODRAW
    m = rmf_mod.parse(path)
    RNG.seed(4); TEX.clear(); BR.clear(); NEWENT.clear()
    tex_simple(); street(); houses(); trees_and_poles(m['entities']); sky_envelope()
    for f in EXTRA: f()
    STATE['T'] = {k: to_wad(v, k) for k, v in TEX.items()}
    drop = []; hit = 0
    for i, b in enumerate(m['brushes']):
        vs = [v for f in b['faces'] for v in f['verts']]
        mn = [min(v[k] for v in vs) for k in range(3)]; mx = [max(v[k] for v in vs) for k in range(3)]
        if tuple(round(x) for x in mn + mx) in DROP: drop.append(i); hit += 1
        elif DROP_PRED and DROP_PRED(mn, mx): drop.append(i)
    assert hit == len(DROP), (hit, len(DROP))
    drop = set(drop)
    if STATE['old_sizes'] is not None:
        # tailles de luxel : celles de la v2 pour les faces d'origine, 6 pour la rue, 12 pour toits, eau, parc
        T0 = {}
        for w in STATE['wads']: T0.update(orig_read_wad(w))
        Tall = dict(T0); Tall.update(STATE['T'])
        cnt = lambda b, T: sum(1 for f in b['faces'] if len(f['verts']) >= 3 and f['tex'].upper() not in NODRAW and f['tex'].upper() in T)
        old = STATE['old_sizes']; sizes = []; p = 0
        for i, b in enumerate(m['brushes']):
            n = cnt(b, T0)
            if i not in drop: sizes.extend(old[p:p + n])
            p += n
        assert p == len(old), (p, len(old))
        for b in BR:
            for f in b['faces']:
                t = f['tex'].upper()
                if len(f['verts']) < 3 or t in NODRAW or t not in Tall: continue
                big = t in BIG_EXTRA or t in ('R4_ROOF', 'R4_WATER', 'R4_SLAB', 'MILGROUND002', 'R4_TANK', 'R6_TILE', 'R6_SITE', 'R6_CONC', 'R6_GREY', 'R6_GTILE', 'R6_BACKDROP', 'R7_GRASS', 'R7_BACKDROP', 'R7_BRICK') or t.startswith(('R4_TON', 'R4_SIDE'))
                sizes.append(12.0 if big else 6.0)
        import bake
        bake.SIZES = np.array(sizes)
        print('tailles de luxel', len(sizes))
    m['brushes'] = [b for i, b in enumerate(m['brushes']) if i not in drop] + BR
    m['entities'] = [e for e in m['entities'] if not (ENT_PRED and ENT_PRED(e))] + NEWENT
    print('rue : brosses ajoutées', len(BR), 'entités', len(NEWENT), 'textures', len(TEX))
    return m


orig_read_wad = wad_mod.read_wad


def read_wad(p):
    t = orig_read_wad(p); t.update(STATE['T']); return t


if __name__ == '__main__':
    mode, *a = sys.argv[1:]
    V14 = '--v14' in a
    if V14:              # v14 : v6 + bờ hồ trước trường vẽ lại (outils/bo_ho.py)
        a.remove('--v14'); a.append('--v6')
    if '--v6' in a:      # v6 : v5 + les rues à l'ouest du lycée (outils/rues_ouest.py)
        a.remove('--v6')
        import maisons_tn, rues_ouest
        maisons_tn.R = rues_ouest.R = sys.modules[__name__]; rues_ouest.T = maisons_tn
        def houses(): maisons_tn.houses(); rues_ouest.houses_west()
        trees_and_poles = maisons_tn.trees_and_poles
        ALLEY = maisons_tn.ALLEY
        DROP = DROP + maisons_tn.DROP_S + rues_ouest.DROP_W
        DROP_PRED = rues_ouest.drop_pred
    if '--v5' in a:      # v5 : maisons refaites d'après Street View (outils/maisons_tn.py)
        a.remove('--v5')
        import maisons_tn
        maisons_tn.R = sys.modules[__name__]
        houses = maisons_tn.houses
        trees_and_poles = maisons_tn.trees_and_poles
        ALLEY = maisons_tn.ALLEY
        DROP = DROP + maisons_tn.DROP_S      # tronçon sud : on ouvre le mur sud de la rue et le mur de ciel sud
    if V14:
        import bo_ho
        bo_ho.R = sys.modules[__name__]
        EXTRA.append(bo_ho.build)
        DROP = DROP + bo_ho.DROP
        ENT_PRED = bo_ho.ent_pred
        BIG_EXTRA = ('R14_GACH', 'R14_PAVE', 'R14_KE')
        import build as _b; _b.LOD = True
    if '--le' in a:      # maisons d'après les images de LE (outils/maisons_le/) : remplace la maison « x » de Thanh Niên
        a.remove('--le')
        import maisons_le
        maisons_le.install(maisons_tn, sys.modules[__name__])
    import build, bake
    build.parse = bake.parse = patched_parse
    build.read_wad = bake.read_wad = read_wad
    opt = lambda k: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else None
    cs = opt('--cstrike')
    if mode == 'build':
        build.main(a[0], a[1], a[2:], cs)
    else:
        h = opt('--hours')
        if h: bake.HOURS = [float(x) for x in h.split(',')]
        w = opt('--width')
        if w: bake.ATLAS_W = int(w)
        nr = int(opt('--rays') or 64)
        sz = opt('--sizes')
        bake.SCORE = None
        bake.DUMP = None
        STATE['wads'] = a[3:]
        if sz: STATE['old_sizes'] = np.load(sz)
        bake.main(a[0], a[1], a[2], a[3:], cs, 8.0, nr)
    if V14:
        bo_ho.ecrire_lieu(os.path.join(a[1] if mode == 'build' else a[2], 'lieu.json'))
