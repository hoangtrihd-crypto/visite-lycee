"""Version 5 : les maisons du tronçon de la rue Thanh Niên refaites une par une d'après une promenade dans
Google Street View (images de juin 2025, côté ouest de la rue, du carrefour Canh Nông vers le nord).

Les vues Street View ont servi uniquement de modèle à l'oeil : aucune image n'est copiée dans le jeu. Chaque façade est
redessinée ici (couleurs, nombre d'étages, ouvertures, balcons, enseignes, toits). Les enseignes gardent leurs
couleurs et leur place, avec un mot générique (NHA KHOA, MỸ PHẨM…) au lieu du nom exact du commerce.

Règles du skill « façade maison-tube CS 1.6 » appliquées : 1 m ≈ 40 u ; ouvertures du RDC (rideau, grille, portail,
vitrine) en plan en retrait de 8 u avec cadre de 10 u ; boutique ouverte / entrée sombre en retrait de 40 u avec murs
sombres ; balcons 3D de 40 u avec garde-corps prolongés jusqu'à la façade ; casquettes, auvents et enseignes en 3D ;
fronton vu au-dessus du toit en brosse ; mitoyens cachés en NULL.

Utilisé par rue.py avec l'option --v5 (R = le module rue, qui fournit box, face, TEX, BR, NEWENT…)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R = None                         # module rue (injecté par rue.py)
M = 39.37                        # unités Hammer par mètre
G_H, U_H, P_H = 152, 128, 40     # hauteur RDC, étage, acrotère
Z0 = 32                          # dessus du trottoir
ALLEY = (5450, 5590)             # ruelle (ngõ) vue entre le chantier et le portail noir
RNG = random.Random(5)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

CREAM, WHITE, IVORY = (236, 224, 196), (238, 236, 230), (244, 240, 228)

# ------------------------------------------------------------------ les maisons, du sud au nord (côté ouest)
# w : largeur en m (recalée ensuite pour remplir chaque segment) ; g : ouvertures du RDC (f0, f1 en fraction de la
# largeur, hauteur en u, genre, options) ; up : un dict par étage ; top : toit.
H = [
    dict(n='138', w=6, wall=CREAM, trim=(250, 248, 240),
         g=[(.06, .94, 118, 'glass', {})], gsign=('NHÀ HÀNG', (250, 250, 250), (200, 30, 36), 'red_band'),
         up=[dict(k='door', bal='white', round=True)] * 4, top='flat'),
    dict(n='coreen arcades', w=7, wall=(232, 220, 190), trim=(248, 244, 232),
         g=[(.05, .3, 120, 'glass', {'arch': True}), (.36, .64, 120, 'glass', {'arch': True}), (.7, .95, 120, 'glass', {'arch': True})],
         gsign=('NHÀ HÀNG', (252, 252, 250), (40, 40, 40), None),
         up=[dict(k='win3'), dict(k='win3')], top='flat'),
    dict(n='bureau enseigne rouge', w=4, wall=(230, 214, 180), trim=(250, 244, 230),
         g=[(.08, .55, 118, 'glass', {}), (.62, .92, 118, 'grille', {})], awning=((40, 90, 190), True),
         up=[dict(k='sign', sign=('CÔNG TY', (190, 30, 36), (255, 255, 240))), dict(k='arch2'), dict(k='arch2')], top='flat'),
    dict(n='portail en arc', w=5, wall=(232, 206, 196), trim=(246, 236, 230),
         g=[(.15, .85, 128, 'iron', {'arch': True})],
         up=[dict(k='door', bal='iron'), dict(k='win2')], top='flat'),
    dict(n='villa blanche', w=7, wall=(242, 240, 234), trim=(255, 255, 252), pil=True,
         g=[(.1, .9, 126, 'gold', {})], cornice=True,
         up=[dict(k='door3', bal='iron', round=True), dict(k='door3', bal='white'), dict(k='door3', bal='iron', round=True),
             dict(k='win3', bal='white')], top='gable'),
    dict(n='dentiste', w=5, wall=(244, 244, 242), trim=(230, 230, 230),
         g=[(.06, .94, 112, 'shutter', {'col': (214, 200, 170)})], gsign=('NHA KHOA', (250, 250, 250), (200, 30, 36), None),
         awning=((30, 80, 170), False),
         up=[dict(k='bigarch', sign=('NHA KHOA', (30, 80, 170), (255, 255, 255))), dict(k='win2'), dict(k='louvre')], top='flat'),
    dict(n='maison blanche rideau vert', w=5, wall=(240, 240, 236), trim=(220, 220, 216),
         g=[(.08, .92, 118, 'shutter', {'col': (70, 130, 90)})],
         up=[dict(k='win2', bal='white'), dict(k='win2', bal='white'), dict(k='door', bal='white')], top='flat', tree='bang_lang'),
    dict(n='superette', w=4.5, wall=(196, 206, 212), trim=(240, 240, 236),
         g=[(.06, .94, 120, 'shutter', {'col': (60, 120, 80)})], gsign=('SIÊU THỊ MINI', (250, 250, 250), (30, 60, 150), 'big'),
         up=[dict(k='arch2', bal='white', shut=(120, 72, 40))] * 3, top='gable'),
    dict(n='ao dai', w=4, wall=(244, 244, 240), trim=(230, 60, 60),
         g=[(.06, .6, 118, 'shutter', {'col': (160, 162, 164)}), (.64, .94, 70, 'lowgate', {'col': (240, 240, 240)})],
         up=[dict(k='showcase'), dict(k='sign', sign=('ÁO DÀI', (250, 250, 250), (200, 30, 36))), dict(k='win2')], top='flat'),
    dict(n='fenetres bois', w=4.5, wall=(242, 242, 238), trim=(110, 70, 44),
         g=[(.08, .92, 120, 'grille', {'col': (236, 236, 232), 'plants': True})],
         up=[dict(k='wood', bal='white'), dict(k='wood', bal='white'), dict(k='wood')], top='garden'),
    dict(n='maison basse en retrait', w=5, special='lowset', wall=(236, 222, 186), gate=(150, 154, 158)),
    dict(n='cour au manguier', w=8, special='courtyard', wall=(214, 206, 180)),
    dict(n='huile moto', w=4, wall=(226, 214, 190), trim=(240, 236, 226),
         g=[(.06, .94, 120, 'dark', {})], gsign=('DẦU NHỚT  SỬA XE', (236, 120, 30), (255, 255, 255), None),
         up=[dict(k='win2'), dict(k='win2')], top='tole', props='chairs'),
    dict(n='cosmetiques', w=5, wall=(246, 246, 244), trim=(150, 60, 50),
         g=[(.06, .94, 128, 'shutter', {'col': (214, 200, 170)})],
         up=[dict(k='sign', sign=('MỸ PHẨM', (250, 250, 250), (200, 30, 36))), dict(k='sign', sign=('SPA  MỸ PHẨM', (250, 250, 250), (200, 30, 36))),
             dict(k='blind', bal='iron'), dict(k='blind', bal='iron')], top='flat'),
    dict(n='boutique orange', w=4.5, wall=(226, 128, 50), trim=(40, 130, 70),
         g=[(.06, .62, 118, 'shutter', {'col': (214, 200, 170)}), (.68, .94, 118, 'door', {'col': (230, 120, 40)})],
         up=[dict(k='win2')], top='flat'),
    dict(n='chantier', w=13, special='site'),
    # ---- ruelle ----
    dict(n='portail noir', w=5, special='yard'),
    dict(n='maison 106', w=5, wall=(240, 236, 226), trim=(250, 250, 248),
         g=[(.3, .7, 120, 'iron', {'col': (40, 110, 70)})], tilecan=True,
         up=[dict(k='win2', tiles=True), dict(k='sign', sign=('106', (120, 50, 40), (120, 220, 120)))], top='flat'),
    dict(n='villa tour', w=7, wall=(232, 210, 158), trim=(250, 246, 236),
         g=[(.04, .5, 122, 'iron', {'col': (130, 124, 112), 'arch': True}), (.56, .96, 122, 'shutter', {'col': (236, 236, 232), 'arch': True})],
         up=[dict(k='door', bal='white', round=True), dict(k='door', bal='white', round=True), dict(k='door', bal='white', round=True)],
         top='tower'),
    dict(n='grill coreen', w=8, wall=(150, 152, 150), trim=(200, 150, 40), stone=True,
         g=[(.04, .3, 130, 'shutter', {'col': (60, 120, 80), 'low': (150, 152, 156)}), (.37, .63, 130, 'shutter', {'col': (60, 120, 80), 'low': (150, 152, 156)}),
            (.7, .96, 130, 'shutter', {'col': (60, 120, 80), 'low': (150, 152, 156)})],
         gsign=('WELCOME', (150, 152, 150), (236, 190, 40), 'letters'), up=[], top='frame'),
    # ---- au-delà de la barrière (décor) ----
    dict(n='terrain clos', w=5, special='plot'),
    dict(n='restaurant enseigne blanche', w=6, wall=(160, 90, 70), trim=(240, 240, 236),
         g=[(.08, .92, 116, 'shutter', {'col': (160, 162, 164)})], gsign=('NHÀ HÀNG HÀN QUỐC', (250, 250, 250), (40, 40, 40), 'big'),
         up=[dict(k='win2', setback=60)], top='flat'),
    dict(n='villa saumon', w=5, wall=(240, 236, 230), trim=(222, 146, 120), bands=True,
         g=[(.3, .7, 124, 'door', {'col': (120, 70, 40), 'arch': True})], fence=True,
         up=[dict(k='arch2', bal='white'), dict(k='arch2', bal='white'), dict(k='arch2')], top='gable'),
    dict(n='maison turquoise', w=5, wall=(110, 196, 176), trim=(240, 240, 236),
         g=[(.06, .94, 116, 'shutter', {'col': (90, 92, 96)})], gsign=('QUÁN ĂN', (250, 250, 250), (30, 30, 30), None),
         awning=((120, 180, 230), False), up=[dict(k='win3', bal='white'), dict(k='win3')], top='flat'),
    dict(n='immeuble blanc', w=6, wall=(246, 246, 246), trim=(200, 200, 200),
         g=[(.06, .94, 124, 'glass', {})], up=[dict(k='glass')] * 4, top='flat'),
]


# ------------------------------------------------------------------ dessin
def font(sz): return ImageFont.truetype(FONT, sz)


def dk(c, f=.75): return tuple(int(v * f) for v in c[:3])


def lt(c, f=40): return tuple(min(255, v + f) for v in c[:3])


def wall_img(w, h, col, stone=False):
    a = R.plaster(w, h, col, .8)
    im = R.img(a)
    if stone:
        d = ImageDraw.Draw(im)
        for y in range(0, h, 20):
            for x in range((y // 20) % 2 * 20, w, 40): d.rectangle([x, y, x + 39, y + 19], outline=dk(col, .8))
    return im


def text_fit(d, box, text, fg, maxsz=40):
    x0, y0, x1, y1 = box; sz = maxsz
    while sz > 7:
        f = font(sz); bb = d.textbbox((0, 0), text, font=f)
        if bb[2] - bb[0] <= (x1 - x0) - 8 and bb[3] - bb[1] <= (y1 - y0) - 6: break
        sz -= 1
    d.text(((x0 + x1 - (bb[2] - bb[0])) / 2 - bb[0], (y0 + y1 - (bb[3] - bb[1])) / 2 - bb[1]), text, font=f, fill=fg)


def p_shutter(d, b, col, low=None):
    x0, y0, x1, y1 = b
    d.rectangle(b, fill=col)
    for y in range(y0, y1, 5): d.line([x0, y, x1, y], fill=dk(col, .82))
    if low: d.rectangle([x0, y1 - (y1 - y0) // 3, x1, y1], fill=low); d.line([x0, y1 - (y1 - y0) // 3, x1, y1 - (y1 - y0) // 3], fill=dk(low), width=2)
    d.rectangle([x0, y0, x1, y0 + 6], fill=dk(col, .6))                # coffre
    d.rectangle([(x0 + x1) // 2 - 6, y1 - 8, (x0 + x1) // 2 + 6, y1 - 4], fill=dk(col, .5))


def p_glass(d, b, frame=(200, 200, 204), glass=(60, 82, 96), n=None):
    x0, y0, x1, y1 = b
    n = n or max(2, (x1 - x0) // 44)
    R.draw_frame_window(d, x0, y0, x1, y1, frame, glass, mull=n)


def p_iron(d, b, col=(36, 36, 38)):
    x0, y0, x1, y1 = b
    d.rectangle(b, fill=(58, 54, 50))
    for x in range(x0 + 3, x1, 7): d.line([x, y0, x, y1], fill=col, width=2)
    for y in (y0 + 4, (y0 + y1) // 2, y1 - 4): d.line([x0, y, x1, y], fill=col, width=3)
    for x in range(x0 + 8, x1 - 8, 16): d.ellipse([x, y0 + 10, x + 10, y0 + 20], outline=col, width=2)
    d.line([(x0 + x1) // 2, y0, (x0 + x1) // 2, y1], fill=col, width=4)


def p_gold(d, b):
    x0, y0, x1, y1 = b; g = (196, 160, 70)
    d.rectangle(b, fill=(150, 116, 50))
    n = 4; w = (x1 - x0) / n
    for i in range(n):
        a, c = int(x0 + i * w + 3), int(x0 + (i + 1) * w - 3)
        d.rectangle([a, y0 + 4, c, y1 - 4], fill=g, outline=(110, 80, 30), width=2)
        d.rectangle([a + 6, y0 + 12, c - 6, (y0 + y1) // 2 - 4], outline=(120, 90, 36), width=2)
        d.rectangle([a + 6, (y0 + y1) // 2 + 4, c - 6, y1 - 12], outline=(120, 90, 36), width=2)
        d.ellipse([(a + c) // 2 - 7, (y0 + y1) // 2 - 7, (a + c) // 2 + 7, (y0 + y1) // 2 + 7], outline=(250, 220, 120), width=2)


def p_grille(d, b, col=(96, 98, 102), plants=False):
    x0, y0, x1, y1 = b
    d.rectangle(b, fill=(46, 40, 36))
    for x in range(x0, x1, 8): d.line([x, y0, x + 4, y1], fill=col, width=2); d.line([x + 4, y0, x, y1], fill=col, width=2)
    if plants:
        for k in range(26):
            cx = RNG.randrange(x0, x1); cy = RNG.randrange(y0, y0 + (y1 - y0) // 2)
            d.ellipse([cx - 6, cy - 5, cx + 6, cy + 5], fill=RNG.choice([(60, 120, 50), (80, 140, 60), (50, 100, 40)]))


def p_dark(d, b):
    x0, y0, x1, y1 = b
    d.rectangle(b, fill=(44, 40, 36))
    d.rectangle([x0 + 10, y0 + 30, x1 - 10, y1 - 30], fill=(62, 56, 50))          # étagères au fond
    for y in range(y0 + 36, y1 - 30, 14):
        for x in range(x0 + 12, x1 - 12, 9): d.rectangle([x, y, x + 6, y + 9], fill=RNG.choice([(200, 60, 40), (220, 180, 40), (60, 90, 170), (230, 230, 230)]))


def p_arch(d, b, wall):
    """Arc en plein cintre : on repeint en mur les coins au-dessus de l'arc."""
    x0, y0, x1, y1 = b; r = (x1 - x0) // 2
    if y1 - y0 < r + 10: return
    m = Image.new('L', (x1 - x0 + 1, r + 1), 255); md = ImageDraw.Draw(m)
    md.pieslice([0, 0, x1 - x0, 2 * r], 180, 360, fill=0)
    d._image.paste(Image.new('RGB', m.size, wall), (x0, y0), m)
    d.arc([x0, y0, x1, y0 + 2 * r], 180, 360, fill=dk(wall, .8), width=3)


def p_window(d, x0, y0, x1, y1, wall, frame=(230, 230, 230), glass=(70, 92, 106), arch=False, shut=None, grille=False):
    if shut:
        sw = max(8, (x1 - x0) // 4)
        for a in (x0 - sw - 2, x1 + 2):
            d.rectangle([a, y0, a + sw, y1], fill=shut)
            for y in range(y0 + 3, y1, 5): d.line([a + 1, y, a + sw - 1, y], fill=dk(shut, .7))
    d.rectangle([x0 - 4, y0 - 4, x1 + 4, y1 + 4], fill=dk(wall, .85))
    R.draw_frame_window(d, x0, y0, x1, y1, frame, glass, grille=grille, mull=2)
    if arch: p_arch(d, (x0 - 4, y0 - 4, x1 + 4, y1 + 4), wall)


def ground_tex(name, h, w):
    """RDC : mur + contenu des ouvertures (le même dessin sert au cadre et au plan en retrait)."""
    W = int(round(w)); im = wall_img(W, G_H, h['wall'], h.get('stone')); d = ImageDraw.Draw(im)
    d.rectangle([0, G_H - 6, W, G_H], fill=(150, 146, 140))
    ops = []
    for f0, f1, hh, kind, o in h['g']:
        b = (int(f0 * W), G_H - 6 - hh, int(f1 * W), G_H - 6)
        if kind == 'shutter': p_shutter(d, b, o.get('col', (160, 160, 160)), o.get('low'))
        elif kind == 'glass': p_glass(d, b)
        elif kind == 'iron': p_iron(d, b, o.get('col', (36, 36, 38)))
        elif kind == 'gold': p_gold(d, b)
        elif kind == 'grille': p_grille(d, b, o.get('col', (96, 98, 102)), o.get('plants'))
        elif kind == 'dark': p_dark(d, b)
        elif kind == 'lowgate':
            p_glass(d, (b[0], G_H - 6 - 118, b[2], G_H - 6), glass=(50, 54, 58)); d.rectangle([b[0], b[1], b[2], b[3]], fill=o['col'])
            for x in range(b[0] + 4, b[2], 8): d.line([x, b[1] + 4, x, b[3] - 2], fill=(200, 200, 200), width=2)
            b = (b[0], G_H - 6 - 118, b[2], G_H - 6)
        elif kind == 'door':
            d.rectangle(b, fill=o['col'])
            for k in range(2):
                a = b[0] + k * (b[2] - b[0]) // 2
                d.rectangle([a + 4, b[1] + 8, a + (b[2] - b[0]) // 2 - 4, b[3] - 8], outline=dk(o['col'], .7), width=2)
        if o.get('arch'): p_arch(d, b, h['wall'])
        ops.append((b, 40 if kind == 'dark' else 8, o.get('arch')))
    if h.get('pil'):
        for x in (2, W - 14): d.rectangle([x, 0, x + 12, G_H], fill=lt(h['wall'], 8), outline=dk(h['wall'], .9))
    R.TEX[name] = im
    return ops


def upper_tex(name, h, u, w, top_band=False):
    W = int(round(w)); im = wall_img(W, U_H, h['wall'], h.get('stone')); d = ImageDraw.Draw(im)
    wall = h['wall']; k = u['k']
    if h.get('bands'):
        for y in (0, U_H - 22): d.rectangle([0, y, W, y + 10], fill=h['trim'])
    d.rectangle([0, U_H - 8, W, U_H], fill=dk(wall, .85))               # nez de dalle
    if h.get('pil'):
        for x in (2, W - 14): d.rectangle([x, 0, x + 12, U_H], fill=lt(wall, 8), outline=dk(wall, .9))
    if k in ('door', 'door3'):
        n = 3 if k == 'door3' else 1
        if n == 1:
            dw = min(W - 40, 110); x0 = (W - dw) // 2
            R.draw_frame_window(d, x0, 18, x0 + dw, U_H - 10, (236, 236, 232), (66, 88, 100), mull=3 if dw > 90 else 2)
        else:
            cw = (W - 40) // 3
            for i in range(3):
                x0 = 20 + i * cw + 6
                p_window(d, x0, 22 if i != 1 else 16, x0 + cw - 12, U_H - 10, wall, arch=(i == 1))
    elif k in ('win2', 'win3', 'arch2', 'wood'):
        n = 3 if k == 'win3' else 2
        cw = (W - 24) // n
        for i in range(n):
            x0 = 12 + i * cw + 10; x1 = x0 + cw - 20
            if k == 'wood':
                d.rectangle([x0, 20, x1, U_H - 14], fill=(120, 72, 40))
                for y in range(24, U_H - 16, 6): d.line([x0 + 3, y, x1 - 3, y], fill=(90, 52, 28))
                d.line([(x0 + x1) // 2, 20, (x0 + x1) // 2, U_H - 14], fill=(70, 40, 20), width=2)
            else:
                p_window(d, x0, 28, x1, U_H - 26 if not u.get('bal') else U_H - 12, wall, arch=(k == 'arch2'),
                         shut=u.get('shut'), grille=(k == 'win2' and not u.get('bal')))
            if u.get('tiles'): pass
    elif k == 'glass':
        p_glass(d, (8, 10, W - 8, U_H - 12), frame=(170, 176, 180), glass=(80, 110, 130), n=max(2, W // 48))
    elif k == 'bigarch':
        b = (14, 14, W - 14, U_H - 12)
        d.rectangle(b, fill=(30, 38, 46)); p_arch(d, b, wall)
        s = u['sign']; d.rectangle([24, U_H - 46, W - 24, U_H - 18], fill=s[1]); text_fit(d, (24, U_H - 46, W - 24, U_H - 18), s[0], s[2], 22)
    elif k == 'louvre':
        d.rectangle([0, 0, W, U_H - 8], fill=(150, 154, 158))
        for y in range(4, U_H - 10, 7): d.line([0, y, W, y], fill=(112, 116, 120), width=2)
        d.rectangle([W // 2 - 20, 40, W // 2 + 20, 76], fill=(60, 70, 80))
    elif k == 'sign':
        s = u['sign']; b = (6, 10, W - 6, U_H - 14)
        d.rectangle(b, fill=s[1], outline=dk(s[1], .8), width=2); text_fit(d, b, s[0], s[2], 46)
    elif k == 'showcase':
        p_glass(d, (8, 10, W - 8, U_H - 12), frame=(230, 230, 230), glass=(200, 196, 190), n=2)
        for i, c in enumerate([(200, 40, 60), (240, 240, 240), (60, 90, 170)]):
            cx = 30 + i * (W - 60) // 2
            d.ellipse([cx - 5, 26, cx + 5, 36], fill=(220, 190, 160)); d.polygon([(cx - 6, 38), (cx + 6, 38), (cx + 12, U_H - 16), (cx - 12, U_H - 16)], fill=c)
    elif k == 'blind':
        d.rectangle([14, 14, W - 14, U_H - 10], fill=(40, 40, 42))
        d.rectangle([20, 18, W - 20, U_H - 40], fill=(150, 150, 146))
        for y in range(20, U_H - 40, 4): d.line([20, y, W - 20, y], fill=(130, 130, 126))
    R.TEX[name] = im


def parapet_tex(name, h, w):
    W = int(round(w)); im = wall_img(W, P_H, h['wall']); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 6], fill=h.get('trim', dk(h['wall'], .8)))
    if h.get('top') in ('gable', 'flat') and h.get('trim'):
        for x in range(10, W - 10, 14): d.ellipse([x, 12, x + 8, P_H - 6], fill=h['trim'] if sum(h['trim']) > 600 else dk(h['wall'], .88))
    R.TEX[name] = im


def sign_tex(name, w, hgt, text, bg, fg, style=None):
    W, Hh = int(round(w)), int(round(hgt))
    im = Image.new('RGB', (W, Hh), bg); d = ImageDraw.Draw(im)
    if style == 'red_band':
        d.rectangle([0, Hh * 2 // 3, W, Hh], fill=(200, 30, 36)); text_fit(d, (0, 2, W, Hh * 2 // 3), text, fg, 28)
    else:
        d.rectangle([1, 1, W - 2, Hh - 2], outline=dk(bg, .8), width=2); text_fit(d, (0, 0, W, Hh), text, fg, 40)
    R.TEX[name] = im


def simple_tex():
    T = R.TEX
    a = np.zeros((64, 128, 3), np.float32) + (176, 70, 46)              # tuiles rouges
    im = R.img(a + R.noise(128, 64, 8)[..., None]); d = ImageDraw.Draw(im)
    for y in range(0, 64, 8):
        d.line([0, y + 7, 128, y + 7], fill=(120, 44, 30), width=2)
        for x in range((y // 8) % 2 * 8, 128, 16): d.line([x, y, x, y + 7], fill=(140, 52, 36))
    T['R5_TILE'] = im
    T['R5_CONC'] = R.img(R.plaster(64, 64, (176, 174, 168), 1.2))
    T['R5_DARK'] = R.img(R.plaster(64, 64, (58, 54, 50), .5))
    a = np.zeros((128, 128, 3), np.float32) + (54, 120, 78)              # tôle verte de chantier
    a *= (0.84 + 0.16 * np.cos(np.arange(128) / 128 * 2 * math.pi * 16))[None, :, None]
    T['R5_HOARD'] = R.img(a + R.noise(128, 128, 5)[..., None])
    # immeuble en construction : poteaux, dalles, filet bleu
    im = Image.new('RGB', (256, 128), (120, 118, 112)); d = ImageDraw.Draw(im)
    for x in range(0, 256, 64):
        d.rectangle([x + 6, 8, x + 58, 120], fill=(40, 90, 170) if (x // 64) % 3 != 2 else (70, 66, 60))
        for y in range(10, 120, 6): d.line([x + 6, y, x + 58, y], fill=(30, 74, 150) if (x // 64) % 3 != 2 else (60, 56, 52))
    d.rectangle([0, 120, 256, 128], fill=(160, 158, 150))
    T['R5_SITE'] = im
    im = Image.new('RGBA', (128, 128), (0, 0, 0, 0)); d = ImageDraw.Draw(im)  # échafaudage
    for x in range(0, 128, 32): d.rectangle([x, 0, x + 2, 127], fill=(150, 150, 150, 255))
    for y in range(0, 128, 32): d.rectangle([0, y, 127, y + 2], fill=(150, 150, 150, 255)); d.rectangle([0, y + 26, 127, y + 29], fill=(160, 120, 70, 255))
    d.line([0, 127, 127, 0], fill=(140, 140, 140, 255), width=2)
    T['{R5_SCAF'] = im
    im = Image.new('RGBA', (128, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)  # balustres blancs
    c = (240, 238, 230, 255)
    d.rectangle([0, 0, 127, 7], fill=c); d.rectangle([0, 56, 127, 63], fill=c)
    for x in range(3, 128, 13): d.ellipse([x, 10, x + 8, 30], fill=c); d.ellipse([x + 1, 26, x + 7, 54], fill=c); d.rectangle([x + 2, 8, x + 6, 56], fill=c)
    T['{R5_BAL'] = im
    im = Image.new('RGBA', (128, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)  # fer forgé noir
    c = (30, 30, 32, 255)
    d.rectangle([0, 0, 127, 4], fill=c); d.rectangle([0, 58, 127, 63], fill=c); d.rectangle([0, 46, 127, 48], fill=c)
    for x in range(4, 128, 10): d.line([x, 4, x, 58], fill=c, width=2)
    for x in range(0, 128, 20): d.arc([x, 12, x + 20, 42], 0, 360, fill=c, width=2)
    T['{R5_IRON'] = im
    im = Image.new('RGBA', (128, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)  # clôture verte
    c = (40, 110, 70, 255)
    d.rectangle([0, 0, 127, 4], fill=c)
    for x in range(2, 128, 8): d.rectangle([x, 0, x + 2, 63], fill=c)
    T['{R5_FENCE'] = im
    for nm, col in (('R5_ROOFG', (96, 120, 70)),):
        a = R.plaster(128, 128, col, 1.5); T[nm] = R.img(a + R.noise(128, 128, 18, 4)[..., None])
    im = R.img(R.plaster(64, 32, (232, 232, 230), .3)); d = ImageDraw.Draw(im)   # climatiseur
    d.rectangle([4, 4, 40, 28], fill=(170, 172, 170)); d.ellipse([10, 6, 34, 27], fill=(120, 122, 120))
    T['R5_AC'] = im


# ------------------------------------------------------------------ brosses
def fit_face(verts, name, o, ua, lu, lv):
    im = R.TEX[name]
    return R.face(verts, name.upper(), 'fit', (o, ua, (0, 0, -1), lu, lv), im.width, im.height)


def ebox(x0, y0, z0, x1, y1, z1, tex, ref):
    """Pavé dont la face est porte un morceau d'une texture calée sur un rectangle de référence (ya, yb, za, zb)."""
    name, ya, yb, za, zb = ref
    b = R.box(x0, y0, z0, x1, y1, z1, tex)
    vs = [(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)]
    b['faces'][2] = fit_face(vs, name, (x1, ya, zb), (0, 1, 0), yb - ya, zb - za)
    return b


def prism_fit(poly, z0, z1, top, sides, bottom='NULL'):
    """Prisme convexe (sens trigo) ; sides(i, a, b) -> None (NULL), nom (monde) ou (nom, 'fit')."""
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


def slope(x0, x1, y0, y1, zb0, zb1, zt0, zt1, top, other, front=None):
    """Brosse dont le dessous et le dessus sont inclinés selon x (z en x0 et x1) : auvent, toit, casquette."""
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


def gable(XF, a, b, z, hgt, name):
    """Fronton triangulaire posé sur l'acrotère, face avant dessinée."""
    m = (a + b) / 2; x0 = XF - 12
    tri = [(a, z), (b, z), (m, z + hgt)]
    fs = []
    fs.append(fit_face([(XF, a, z), (XF, b, z), (XF, m, z + hgt)], name, (XF, a, z + hgt), (0, 1, 0), b - a, hgt))
    fs.append(R.face([(x0, a, z), (x0, m, z + hgt), (x0, b, z)], 'R4_SLAB'))
    fs.append(R.face([(x0, a, z), (x0, b, z), (XF, b, z), (XF, a, z)], 'NULL'))
    fs.append(R.face([(x0, a, z), (XF, a, z), (XF, m, z + hgt), (x0, m, z + hgt)], 'R4_SLAB'))
    fs.append(R.face([(XF, b, z), (x0, b, z), (x0, m, z + hgt), (XF, m, z + hgt)], 'R4_SLAB'))
    R.BR.append(dict(ent=None, faces=fs))


def balcony(XF, a, b, z, kind, rnd):
    rail = {'white': '{R5_BAL', 'iron': '{R5_IRON'}[kind]
    D = 40; c = 16 if rnd else 0
    y0, y1 = a + 6, b - 6
    poly = [(XF, y0), (XF + D - c, y0), (XF + D, y0 + c), (XF + D, y1 - c), (XF + D - c, y1), (XF, y1)]
    poly = [p for i, p in enumerate(poly) if i == 0 or p != poly[i - 1]]
    prism_fit(poly, z - 8, z, 'R4_SLAB', lambda i, p, q: 'R4_SLAB' if p[0] > XF or q[0] > XF else None, 'R4_SLAB')
    # garde-corps : un panneau mince par côté (avant, pans coupés, retours jusqu'à la façade)
    for i in range(len(poly) - 1):
        p, q = poly[i], poly[i + 1]
        if p[0] == XF and q[0] == XF: continue
        L = math.hypot(q[0] - p[0], q[1] - p[1]); nx, ny = (q[1] - p[1]) / L, -(q[0] - p[0]) / L   # normale extérieure
        p2, q2 = (p[0] - nx * 3, p[1] - ny * 3), (q[0] - nx * 3, q[1] - ny * 3)
        prism_fit([p, q, q2, p2], z, z + 40, 'NULL', lambda j, s, t: (rail, 'fit') if j in (0, 2) else None)
    return z + 40


def house(h, a, b, xb, left_top, right_top):
    XF = R.XF; w = b - a; k = h['_k']
    side = 'R4_SIDE%d' % (k % 4)
    if h.get('special'): return SPECIAL[h['special']](h, a, b, xb)
    levels = [(Z0, Z0 + G_H, 'G')] + [(Z0 + G_H + U_H * j, Z0 + G_H + U_H * (j + 1), 'U') for j in range(len(h['up']))]
    levels.append((levels[-1][1], levels[-1][1] + P_H, 'P'))
    sd = lambda z1, nb: side if z1 > nb else 'NULL'
    R.box(xb, a, 0, XF, b, Z0, {'e': 'R4_SLAB'})                                    # dalle
    # --- RDC : cadre (10 u) + ouvertures en retrait
    gname = 'R5_H%02d_G' % k
    ops = ground_tex(gname, h, w)
    za, zb = Z0, Z0 + G_H
    ref = (gname, a, b, za, zb)
    W = int(round(w)); sc = w / W
    deep = max([r for _, r, _ in ops] + [10])
    R.box(xb, a, za, XF - deep, b, zb, {'s': sd(zb, left_top), 'n': sd(zb, right_top)})
    cuts = sorted(((a + o[0] * sc, a + o[2] * sc, zb - o[1], r) for o, r, _ in ops))
    rev = lambda r: 'R5_CONC' if r == 8 else 'R5_DARK'
    y = a; prev = None
    for idx in range(len(cuts) + 1):
        nxt = cuts[idx] if idx < len(cuts) else None
        y1 = nxt[0] if nxt else b
        if y1 > y + 0.5:          # piédroit plein entre deux ouvertures
            ebox(XF - deep, y, za, XF, y1, zb, {'s': rev(prev[3]) if prev else sd(zb, left_top),
                                               'n': rev(nxt[3]) if nxt else sd(zb, right_top)}, ref)
        if nxt:
            y0, yE, zt, r = nxt
            ebox(XF - deep, y0, zt, XF, yE, zb, {'bottom': rev(r), 's': sd(zb, left_top) if y0 <= a + .5 else 'NULL',
                                                 'n': sd(zb, right_top) if yE >= b - .5 else 'NULL'}, ref)     # linteau
            ebox(XF - deep, y0, za, XF - r, yE, zt, {}, ref)                                                   # plan en retrait
            y = yE; prev = nxt
    # --- étages
    z = zb
    for j, u in enumerate(h['up']):
        nm = 'R5_H%02d_U%d' % (k, j); upper_tex(nm, h, u, w)
        z1 = z + U_H; sb = u.get('setback', 0)
        R.box(xb, a, z, XF - sb, b, z1, {'e': (nm, 'fit'), 's': sd(z1, left_top), 'n': sd(z1, right_top)})
        if sb: R.box(XF - sb, a, z - 8, XF, b, z, {'top': 'R4_SLAB', 'e': 'R4_SLAB'});
        if u.get('bal'): balcony(XF, a, b, z, u['bal'], u.get('round'))
        if u.get('tiles'):
            cw = (W - 24) // 2
            for i in range(2):
                ya = a + (12 + i * cw + 4) * sc; yb = a + (12 + i * cw + cw - 4) * sc
                slope(XF, XF + 22, ya, yb, z + 92, z + 84, z + 104, z + 90, 'R5_TILE', 'R5_TILE')
        z = z1
    # --- couronnement
    pn = 'R5_H%02d_P' % k; parapet_tex(pn, h, w)
    R.box(xb, a, z, XF, b, z + P_H, {'e': (pn, 'fit'), 'top': 'R4_ROOF', 's': sd(z + P_H, left_top), 'n': sd(z + P_H, right_top)})
    roof = z + P_H
    top = h.get('top')
    if top == 'gable':
        gn = 'R5_H%02d_F' % k; im = wall_img(int(W), 60, h['wall']); d = ImageDraw.Draw(im)
        d.polygon([(W // 2, 8), (W // 2 - 36, 54), (W // 2 + 36, 54)], outline=dk(h['wall'], .8), width=3)
        d.ellipse([W // 2 - 9, 28, W // 2 + 9, 46], fill=dk(h['wall'], .8)); R.TEX[gn] = im
        gable(XF, a + 4, b - 4, roof, 60, gn)
    elif top == 'tower':     # tour carrée et toit en pyramide de tuiles sur la moitié sud
        ty1 = a + w * .48
        R.box(XF - 160, a + 4, roof, XF - 4, ty1, roof + 96, {'e': 'R4_SIDE1', 'n': 'R4_SIDE1', 's': 'R4_SIDE1', 'w': 'R4_SIDE1'})
        cx, cy = XF - 82, (a + 4 + ty1) / 2
        z2 = roof + 96; ap = (cx, cy, z2 + 64); e = 10
        c = [(XF - 160 - e, a + 4 - e), (XF - 4 + e, a + 4 - e), (XF - 4 + e, ty1 + e), (XF - 160 - e, ty1 + e)]
        fs = [R.face([(x, y, z2) for x, y in c[::-1]], 'R5_TILE')]
        for i in range(4):
            p, q = c[i], c[(i + 1) % 4]; fs.append(R.face([(p[0], p[1], z2), (q[0], q[1], z2), ap], 'R5_TILE'))
        R.BR.append(dict(ent=None, faces=fs))
    elif top == 'garden':
        for i in range(5):
            R.NEWENT.append(dict(classname='cycler_sprite', flags=0, kv={'model': 'models/rue/buisson.mdl', 'angles': '0 %d 0' % RNG.randrange(360)},
                                 origin=(XF - 30 - RNG.randrange(80), a + 20 + i * (w - 40) / 4, roof - P_H + 2)))
    elif top == 'tole':
        R.wedge(xb + 8, XF - 60, a + 4, b - 4, roof, roof + 80, roof + 24, 'R4_TON2')
    elif top == 'frame':      # structure métallique sur le toit-terrasse
        for yy in (a + 20, b - 24):
            for xx in (XF - 140, XF - 8):
                R.box(xx - 4, yy, roof, xx, yy + 4, roof + 90, {'all': 'R4_SIDE3'})
        R.box(XF - 144, a + 20, roof + 86, XF - 4, b - 20, roof + 90, {'all': 'R4_SIDE3'})
    else:
        tx = XF - RNG.randrange(160, 300)
        R.box(tx, a + 30, roof - P_H, tx + 36, a + 66, roof - P_H + 40, {'all': 'R4_TANK'})
    # --- enseigne au-dessus du RDC, auvent
    gs = h.get('gsign')
    if gs:
        sn = 'R5_H%02d_S' % k
        if gs[3] == 'letters':          # lettres jaunes posées sur le bandeau
            im = Image.new('RGBA', (int(W * .5), 22), (0, 0, 0, 0)); d = ImageDraw.Draw(im); text_fit(d, (0, 0, im.width, 22), gs[0], gs[2] + (255,), 22)
            sn = '{' + sn; R.TEX[sn] = im
            R.box(XF, a + w * .25, zb - 30, XF + 2, a + w * .75, zb - 8, {'e': (sn, 'fit')})
        else:
            hh = {'big': 60, 'red_band': 56}.get(gs[3], 44)
            sign_tex(sn, w - 8, hh, gs[0], gs[1], gs[2], gs[3])
            R.box(XF, a + 4, zb - hh - 2, XF + 6, b - 4, zb - 2, {'e': (sn, 'fit'), 'top': 'R4_SLAB', 'bottom': 'R4_SLAB', 'n': 'R4_SLAB', 's': 'R4_SLAB'})
    aw = h.get('awning')
    if aw:
        an = 'R5_H%02d_A' % k; col, stripes = aw
        im = Image.new('RGB', (64, 64), col); d = ImageDraw.Draw(im)
        if stripes:
            for x in range(0, 64, 16): d.rectangle([x, 0, x + 7, 63], fill=(240, 240, 240))
        R.TEX[an] = im
        zt = zb - (48 if gs else 2)
        slope(XF, XF + 60, a + 2, b - 2, zt - 4, zt - 30, zt, zt - 26, an, an)
    if h.get('tilecan'):
        slope(XF, XF + 30, a + w * .26, a + w * .74, zb - 6, zb - 18, zb + 8, zb - 6, 'R5_TILE', 'R5_TILE')
    if h.get('props') == 'chairs':
        R.NEWENT.append(dict(classname='cycler_sprite', flags=0, kv={'model': 'models/rue/ban_ghe_nhua.mdl', 'angles': '0 0 0'}, origin=(XF + 50, (a + b) / 2, Z0)))
    if h.get('fence'):    # muret + piliers + clôture devant la villa
        for yy in (a + 4, b - 16):
            R.box(XF + 60, yy, Z0, XF + 72, yy + 12, Z0 + 70, {'all': 'R4_SIDE0'})
        R.box(XF + 64, a + 16, Z0, XF + 68, a + w * .3, Z0 + 24, {'all': 'R4_SIDE0'})
        R.box(XF + 64, a + w * .7, Z0, XF + 68, b - 16, Z0 + 24, {'all': 'R4_SIDE0'})
        R.box(XF + 65, a + 16, Z0 + 24, XF + 67, b - 16, Z0 + 60, {'e': ('{R5_FENCE', 'fit'), 'w': ('{R5_FENCE', 'fit')})
    if h.get('tree'):
        R.NEWENT.append(dict(classname='cycler', flags=0, kv={'model': 'models/rue/%s.mdl' % h['tree'], 'angles': '0 40 0'}, origin=(1160, (a + b) / 2, 32)))
    return roof


# ------------------------------------------------------------------ cas particuliers
def sp_lowset(h, a, b, xb):
    XF = R.XF; w = b - a; k = h['_k']
    R.box(xb, a, 0, XF, b, Z0, {'top': 'OPT_CUGROUNDA', 'e': 'R4_SLAB'})
    gname = 'R5_H%02d_G' % k; W = int(round(w))
    im = wall_img(W, 100, h['wall']); d = ImageDraw.Draw(im)
    gc = h['gate']; d.rectangle([10, 8, W - 10, 100], fill=gc)
    for x in range(10, W - 10, 6): d.line([x, 8, x, 100], fill=dk(gc, .85))
    d.line([W // 2, 8, W // 2, 100], fill=dk(gc, .6), width=3)
    R.TEX[gname] = im
    # portail coulissant (2 vantaux) entre deux piliers, maison basse en retrait de 3 m
    R.box(XF - 10, a, Z0, XF, a + 10, Z0 + 100, {'e': 'R4_SIDE0', 'n': 'R4_SIDE0', 's': 'R4_SIDE0', 'top': 'R4_SLAB'})
    R.box(XF - 10, b - 10, Z0, XF, b, Z0 + 100, {'e': 'R4_SIDE0', 'n': 'R4_SIDE0', 's': 'R4_SIDE0', 'top': 'R4_SLAB'})
    ebox(XF - 10, a + 10, Z0, XF - 8, b - 10, Z0 + 100, {'w': 'R4_SIDE0', 'top': 'R4_SLAB'}, (gname, a, b, Z0, Z0 + 100))
    x2 = XF - 120
    un = 'R5_H%02d_U0' % k; upper_tex(un, dict(h, up=None), dict(k='win2'), w)
    g2 = 'R5_H%02d_G2' % k; ground_tex(g2, dict(wall=h['wall'], g=[(.1, .5, 110, 'glass', {}), (.6, .9, 110, 'door', {'col': (120, 80, 50)})]), w)
    R.box(xb, a, Z0, x2, b, Z0 + G_H, {'e': (g2, 'fit')})
    R.box(xb, a, Z0 + G_H, x2, b, Z0 + G_H + U_H, {'e': (un, 'fit'), 'n': 'R4_SIDE2', 's': 'R4_SIDE2'})
    slope(x2, XF - 12, a + 10, b - 10, Z0 + G_H - 8, Z0 + G_H - 30, Z0 + G_H, Z0 + G_H - 22, 'R4_TON2', 'R4_TON2')   # terrasse couverte
    R.wedge(xb + 8, x2, a + 4, b - 4, Z0 + G_H + U_H, Z0 + G_H + U_H + 70, Z0 + G_H + U_H + 10, 'R5_TILE')
    R.box(x2, a, Z0, XF - 10, a + 6, Z0 + 140, {'n': 'R4_SIDE0', 'top': 'R4_SLAB'})
    R.box(x2, b - 6, Z0, XF - 10, b, Z0 + 140, {'s': 'R4_SIDE0', 'top': 'R4_SLAB'})
    return Z0 + G_H + U_H + 70


def sp_courtyard(h, a, b, xb):
    XF = R.XF; w = b - a; k = h['_k']
    R.box(xb, a, 0, XF, b, Z0 - 2, {'top': 'MILGROUND005', 'e': 'R4_SLAB'})
    gname = 'R5_H%02d_G' % k; W = int(round(w))
    im = wall_img(W, 64, (176, 174, 166)); d = ImageDraw.Draw(im)
    d.rectangle([int(W * .08), 6, int(W * .25), 64], fill=(140, 144, 148))          # porte métallique grise
    p_iron(d, (int(W * .55), 4, int(W * .92), 64), (40, 110, 70))                   # portail vert
    R.TEX[gname] = im
    ys = [a, a + w * .55, a + w * .92, b]
    ebox(XF - 10, a, Z0 - 2, XF, ys[1], Z0 + 62, {'top': 'R5_CONC', 'w': 'R5_CONC', 'n': 'R5_CONC', 's': 'R4_SIDE0'}, (gname, a, b, Z0 - 2, Z0 + 62))
    ebox(XF - 10, ys[1], Z0 - 2, XF - 8, ys[2], Z0 + 62, {'w': ('{R5_IRON', 'fit')}, (gname, a, b, Z0 - 2, Z0 + 62))
    ebox(XF - 10, ys[2], Z0 - 2, XF, b, Z0 + 62, {'top': 'R5_CONC', 'w': 'R5_CONC', 's': 'R5_CONC', 'n': 'R4_SIDE0'}, (gname, a, b, Z0 - 2, Z0 + 62))
    # vieille maison à 2 niveaux au fond de la cour
    x2 = XF - 360
    hh = dict(wall=h['wall'], g=[(.3, .7, 116, 'door', {'col': (110, 74, 44)})])
    g2 = 'R5_H%02d_G2' % k; ground_tex(g2, hh, w)
    un = 'R5_H%02d_U0' % k; upper_tex(un, dict(wall=h['wall']), dict(k='win2', shut=(70, 110, 80)), w)
    R.box(xb, a, Z0, x2, b, Z0 + G_H, {'e': (g2, 'fit')})
    R.box(xb, a, Z0 + G_H, x2, b, Z0 + G_H + U_H, {'e': (un, 'fit'), 'n': 'R4_SIDE1', 's': 'R4_SIDE1', 'top': 'R4_ROOF'})
    R.wedge(xb + 8, x2, a + 4, b - 4, Z0 + G_H + U_H, Z0 + G_H + U_H + 80, Z0 + G_H + U_H + 12, 'R5_TILE')
    for yy in (a, b - 8):          # murs de clôture latéraux
        R.box(x2, yy, Z0 - 2, XF - 10, yy + 8, Z0 + 110, {'top': 'R5_CONC', 'n': 'R5_CONC', 's': 'R5_CONC'})
    R.NEWENT.append(dict(classname='cycler', flags=0, kv={'model': 'models/rue/cay_bang.mdl', 'angles': '0 120 0'}, origin=(XF - 180, a + w * .4, Z0)))
    return Z0 + G_H + U_H + 80


def sp_site(h, a, b, xb):
    XF = R.XF; w = b - a; k = h['_k']
    R.box(xb, a, 0, XF, b, Z0 - 4, {'top': 'MILGROUND005', 'e': 'R4_SLAB'})
    gname = 'R5_H%02d_G' % k; W = int(round(w))
    im = Image.new('RGB', (W, 96), (54, 120, 78)); d = ImageDraw.Draw(im)
    for x in range(0, W, 8): d.line([x, 0, x, 96], fill=(44, 100, 64), width=3)
    d.rectangle([int(W * .06), 22, int(W * .2), 62], fill=(200, 40, 40));
    for y in range(28, 58, 7): d.line([int(W * .07), y, int(W * .19), y], fill=(250, 220, 120), width=2)
    gx0, gx1 = int(W * .62), int(W * .86)
    d.rectangle([gx0, 4, gx1, 96], fill=(36, 70, 50))
    for x in range(gx0, gx1, 10): d.line([x, 4, x, 96], fill=(28, 56, 40), width=2)
    for k2 in range(60):            # bougainvillier rose qui dépasse
        cx = RNG.randrange(int(W * .25), int(W * .55)); cy = RNG.randrange(0, 30)
        d.ellipse([cx - 6, cy - 5, cx + 6, cy + 5], fill=RNG.choice([(220, 60, 140), (200, 40, 120), (70, 130, 60)]))
    R.TEX[gname] = im
    ebox(XF - 6, a, Z0 - 4, XF, b, Z0 + 92, {'top': 'R5_HOARD', 'w': 'R5_HOARD', 's': 'R5_HOARD', 'n': 'R5_HOARD'}, (gname, a, b, Z0 - 4, Z0 + 92))
    # bâtiment en construction (5 niveaux) en retrait de 5 m, échafaudage devant
    x2 = XF - 200; zt = Z0 + G_H + U_H * 4
    R.box(xb, a + 40, Z0 - 4, x2, b - 40, zt, {'e': 'R5_SITE', 'n': 'R5_SITE', 's': 'R5_SITE', 'top': 'R5_CONC'})
    for j in range(4):
        z = Z0 + G_H + U_H * j
        R.box(x2 - 6, a + 40, z - 8, x2, b - 40, z, {'all': 'R5_CONC'})
    R.box(x2 + 24, a + 40, Z0 - 4, x2 + 26, b - 40, zt, {'e': ('{R5_SCAF', 1.0), 'w': ('{R5_SCAF', 1.0)})
    # grand mur pignon gris du voisin nord (au-dessus de la ruelle)
    return zt


def sp_yard(h, a, b, xb):
    """Portail noir en fer forgé et muret (cour d'une entreprise), panneau rouge, bâtiment au fond."""
    XF = R.XF; w = b - a; k = h['_k']
    R.box(xb, a, 0, XF, b, Z0 - 2, {'top': 'OPT_CUGROUNDA', 'e': 'R4_SLAB'})
    gname = 'R5_H%02d_G' % k; W = int(round(w))
    im = wall_img(W, 100, (236, 230, 216)); d = ImageDraw.Draw(im)
    d.rectangle([int(W * .04), 6, int(W * .28), 50], fill=(200, 30, 36))
    for y in range(12, 46, 8): d.line([int(W * .06), y, int(W * .26), y], fill=(250, 230, 120), width=2)
    R.TEX[gname] = im
    R.box(XF - 12, a, Z0 - 2, XF, a + 12, Z0 + 110, {'all': 'R4_SIDE0'})
    R.box(XF - 12, b - 12, Z0 - 2, XF, b, Z0 + 110, {'all': 'R4_SIDE0'})
    R.box(XF - 8, a + 12, Z0 - 2, XF - 6, b - 12, Z0 + 92, {'e': ('{R5_IRON', 'fit'), 'w': ('{R5_IRON', 'fit')})
    x2 = XF - 420
    un = 'R5_H%02d_U0' % k; upper_tex(un, dict(wall=(238, 232, 220)), dict(k='win3'), w)
    g2 = 'R5_H%02d_G2' % k; ground_tex(g2, dict(wall=(238, 232, 220), g=[(.2, .8, 110, 'glass', {})]), w)
    R.box(xb, a, Z0, x2, b, Z0 + G_H, {'e': (g2, 'fit')})
    R.box(xb, a, Z0 + G_H, x2, b, Z0 + G_H + U_H, {'e': (un, 'fit'), 'top': 'R4_ROOF', 'n': 'R4_SIDE1', 's': 'R4_SIDE1'})
    for yy in (a, b - 8):
        R.box(x2, yy, Z0 - 2, XF - 12, yy + 8, Z0 + 100, {'top': 'R5_CONC', 'n': 'R5_CONC', 's': 'R5_CONC'})
    return Z0 + G_H + U_H


def sp_plot(h, a, b, xb):
    """Terrain clos : muret, clôture verte, végétation, grand lagerstroemia."""
    XF = R.XF; w = b - a
    R.box(xb, a, 0, XF, b, Z0 - 2, {'top': 'R5_ROOFG', 'e': 'R4_SLAB'})
    R.box(XF - 10, a, Z0 - 2, XF, b, Z0 + 30, {'all': 'R5_CONC'})
    R.box(XF - 6, a, Z0 + 30, XF - 4, b, Z0 + 94, {'e': ('{R5_FENCE', 1.0), 'w': ('{R5_FENCE', 1.0)})
    for i in range(4):
        R.NEWENT.append(dict(classname='cycler_sprite', flags=0, kv={'model': 'models/rue/buisson.mdl', 'angles': '0 %d 0' % (i * 70)},
                             origin=(XF - 60 - i * 30, a + 30 + i * (w - 60) / 3, Z0)))
    R.NEWENT.append(dict(classname='cycler', flags=0, kv={'model': 'models/rue/bang_lang.mdl', 'angles': '0 10 0'}, origin=(XF - 90, a + w / 2, Z0)))
    for yy in (a, b - 8):
        R.box(XF - 400, yy, Z0 - 2, XF - 10, yy + 8, Z0 + 100, {'top': 'R5_CONC', 'n': 'R5_CONC', 's': 'R5_CONC'})
    return 0


SPECIAL = dict(lowset=sp_lowset, courtyard=sp_courtyard, site=sp_site, yard=sp_yard, plot=sp_plot)


# ------------------------------------------------------------------ placement
def layout():
    """Largeurs recalées pour remplir : carrefour → ruelle, ruelle → barrière, barrière → fin du décor."""
    segs = [(R.Y_HOUSES, ALLEY[0], 0, 16), (ALLEY[1], R.Y_END, 16, 20), (R.Y_END, R.Y_VIS, 20, len(H))]
    out = []
    for y0, y1, i0, i1 in segs:
        tot = sum(H[i]['w'] for i in range(i0, i1)); y = y0
        for i in range(i0, i1):
            ww = (y1 - y0) * H[i]['w'] / tot
            out.append((i, round(y), round(y + ww))); y += ww
        out[-1] = (out[-1][0], out[-1][1], y1)
    return out


def houses():
    RNG.seed(5)
    simple_tex()
    lay = layout()
    for i, (k, a, b) in enumerate(lay):
        H[k]['_k'] = k
    # hauteur de chaque maison (pour savoir quelles faces latérales sont vues)
    def tall(h):
        if h.get('special'): return {'lowset': 330, 'courtyard': 0, 'site': 700, 'yard': 0, 'plot': 0}[h['special']]
        return Z0 + G_H + U_H * len(h['up']) + P_H
    tops = [tall(H[k]) for k, _, _ in lay]
    for i, (k, a, b) in enumerate(lay):
        xb = R.XF - 300 if a < 2330 else R.XB
        left = tops[i - 1] if i > 0 and lay[i - 1][2] == a else (10000 if i == 0 else 0)
        right = tops[i + 1] if i + 1 < len(lay) and lay[i + 1][1] == b else 0
        house(H[k], a, b, xb, left, right)
    # ruelle : sol, mur au fond, grand pignon gris du chantier côté sud
    R.box(R.XB, ALLEY[0], 0, R.XF, ALLEY[1], 34, {'top': 'OPT_CUGROUNDA', 'e': 'R4_SLAB'})
    R.box(R.XF - 420, ALLEY[0], 0, R.XF - 404, ALLEY[1], 200, {'e': 'R4_SIDE1', 'top': 'R4_SLAB'})
    print('v5 : maisons', len(lay), [(H[k]['n'], round((b - a) / M, 1)) for k, a, b in lay])
