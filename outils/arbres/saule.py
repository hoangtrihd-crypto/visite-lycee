#!/usr/bin/env python3
"""Saule pleureur (cây liễu) procédural -> GLB (mètres, Y vers le haut).
Usage : python3 saule.py sortie.glb [graine]
Deux matériaux : écorce (opaque) et rideaux de feuilles (texture alpha, double face).
"""
import sys, io, json, struct, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = args[0] if args else 'saule.glb'
seed = int(args[1]) if len(args) > 1 else 7
# --support=points.json : seulement les baguettes, accrochées aux points donnés
# (ex. sommets d'un tronc + charpente faits par Tripo, mis à l'échelle en mètres)
# --lac=-1 : arbre de berge, penché vers +X (le lac) ; côté lac, les baguettes
# descendent jusqu'à l'eau (niveau en m par rapport au sol) ; la berge est à x = BERGE
LAC = next((float(a.split('=', 1)[1]) for a in sys.argv[1:] if a.startswith('--lac=')), None)
BERGE = 2.5
# --ronde : grand saule isolé (photo de LE du 18/12) : tronc droit et haut, couronne
# large et arrondie, feuillage plus dense et plus clair, rideaux qui s'arrêtent haut au centre
RONDE = '--ronde' in sys.argv
# --vent : animation « vent léger » : baguettes réparties en 10 cụm (k-moyennes sur
# leur point d'accroche), un os par cụm, chaque cụm oscille différemment ; boucle de 12 s
VENT = '--vent' in sys.argv
# --leger : version légère (~10k triangles) : chaque ruban porte 3 baguettes côte à côte
# (texture 3 brins), segments plus longs, moins de rubans, écorce plus simple
LEGER = '--leger' in sys.argv
# --gros : autre version légère : chaque baguette reste seule (comme la version complète),
# feuilles 2× plus grandes et 2× plus espacées, moins de baguettes, segments plus longs
GROS = '--gros' in sys.argv
# --3k : version très légère (~3000 triangles) : comme --gros mais feuilles plus longues,
# un seul ruban par baguette (face vers l'extérieur), moins de baguettes, charpente réduite
T3K = '--3k' in sys.argv
PROBA_A = float(next((a.split('=',1)[1] for a in sys.argv if a.startswith('--proba=')), 0.34))
BUIS = int(next((a.split('=',1)[1] for a in sys.argv if a.startswith('--buis=')), 4))   # búi de 1 à BUIS-1 baguettes (--gros/--3k)
NB = next((list(map(int, a.split('=',1)[1].split(','))) for a in sys.argv if a.startswith('--nb=')), None)   # ramification par niveau
NPTE = int(next((a.split('=',1)[1] for a in sys.argv if a.startswith('--pointe=')), 3))   # baguettes par pointe (hors --ronde)
PATT = float(next((a.split('=',1)[1] for a in sys.argv if a.startswith('--att=')), -1))   # proba baguette par point d'accroche (défaut : 0,5 lac / 1 ronde / 0,7)
NCIME = int(next((a.split('=',1)[1] for a in sys.argv if a.startswith('--cime=')), 8))
if T3K: GROS = True
RV = np.random.default_rng(1234)   # décalages de texture (n'influence pas la forme)
NCUM, TBOUCLE = 10, 12.0
VA, VW = [], []      # par sommet des feuilles : point d'accroche, poids (0 = fixe)
SUPPORT = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--support=')), None)
R = np.random.default_rng(seed)

# ---------------- textures ----------------
def tex_feuilles(w=None, h=1024):
    if w is None: w = 384 if LEGER else (256 if GROS else 128)
    kf = 2.0 if GROS else 1.0
    kL = 1.6 if T3K else 1.0      # feuilles plus longues
    """Une baguette de saule (1 px ~ 2 mm, 1024 px = 2 m, se répète en hauteur) :
    brindille centrale fine + feuilles étroites espacées, tombantes."""
    rng = np.random.default_rng(3)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for x0 in ((64.0, 192.0, 320.0) if LEGER else (w / 2,)):
      d.line([(x0, 0), (x0, h)], fill=(110, 100, 60, 255), width=3 if GROS else 2)
      y = rng.uniform(0, 30)
      while y < h:
          side = 1 if int(y / 7) % 2 else -1
          side = side if rng.random() < 0.8 else -side
          L = rng.uniform(38, 58) * kf * kL
          ang = math.radians(rng.uniform(18, 35)) * side
          lw = rng.uniform(3.0, 4.5) * kf
          g = rng.uniform(0.85, 1.1)
          col = (int(rng.uniform(110, 145) * g), int(rng.uniform(150, 185) * g), int(rng.uniform(55, 85) * g), 255)
          if RONDE: col = (int(rng.uniform(115, 150) * g), int(rng.uniform(165, 200) * g), int(rng.uniform(55, 80) * g), 255)
          dx, dy = math.sin(ang), math.cos(ang)
          nx, ny = dy, -dx
          for off in (0, -h, h):            # dessin répété -> texture raccordable
              yy = y + off
              poly = []
              for k in list(range(9)) + list(range(8, -1, -1)):
                  t = k / 8
                  r = lw * math.sin(math.pi * t) ** 0.7
                  sg = 1 if len(poly) < 9 else -1
                  poly.append((x0 + dx * L * t + sg * nx * r, yy + dy * L * t + sg * ny * r))
              d.polygon(poly, fill=col)
          y += rng.uniform(9, 16) * kf
    a = np.array(im)
    m = a[..., 3] > 0
    a[~m, :3] = a[m][:, :3].mean(0)
    return Image.fromarray(a)

def tex_ecorce(w=256, h=512):
    rng = np.random.default_rng(5)
    base = rng.normal(0, 1, (h // 4, w // 8))
    im = Image.fromarray(((base - base.min()) / np.ptp(base) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    a = np.asarray(im, dtype=np.float32) / 255
    # sillons verticaux
    x = np.arange(w)[None, :]
    sil = 0.5 + 0.5 * np.sin(x / w * 2 * math.pi * 9 + 3 * a)
    v = 0.55 * a + 0.45 * sil
    c0 = np.array([58, 48, 38], np.float32); c1 = np.array([118, 104, 86], np.float32)
    rgb = c0 + (c1 - c0) * v[..., None]
    return Image.fromarray(rgb.clip(0, 255).astype(np.uint8), 'RGB')

# ---------------- géométrie ----------------
class Mesh:
    def __init__(s): s.p = []; s.n = []; s.uv = []; s.i = []
    def add(s, P, N, UV, I):
        b = sum(len(x) for x in s.p)
        s.p.append(np.asarray(P, np.float32)); s.n.append(np.asarray(N, np.float32))
        s.uv.append(np.asarray(UV, np.float32)); s.i.append(np.asarray(I, np.uint32) + b)
    def arrays(s):
        return (np.concatenate(s.p), np.concatenate(s.n), np.concatenate(s.uv), np.concatenate(s.i))

bark, leaves = Mesh(), Mesh()

def frame(t):
    t = t / np.linalg.norm(t)
    a = np.array([0, 0, 1.]) if abs(t[2]) < 0.9 else np.array([1., 0, 0])
    u = np.cross(t, a); u /= np.linalg.norm(u); v = np.cross(t, u)
    return u, v

def tube(pts, radii, sides):
    pts = np.asarray(pts, float); P, N, UV, I = [], [], [], []
    vlen = 0
    for k, (c, r) in enumerate(zip(pts, radii)):
        t = pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]
        u, v = frame(t)
        if k: vlen += np.linalg.norm(pts[k] - pts[k - 1]) / (2 * math.pi * max(radii[0], 0.05))
        for j in range(sides + 1):
            a = 2 * math.pi * j / sides
            nn = math.cos(a) * u + math.sin(a) * v
            P.append(c + r * nn); N.append(nn); UV.append((j / sides, vlen * 0.5))
    for k in range(len(pts) - 1):
        for j in range(sides):
            a = k * (sides + 1) + j; b = a + sides + 1
            I += [a, b, a + 1, a + 1, b, b + 1]
    bark.add(P, N, UV, I)

tips = []       # (point, direction) pour accrocher les rideaux
attach = []     # points le long des branches fines

def branche(p0, d, L, r0, lvl):
    """Branche courbée : monte puis s'arque vers l'extérieur et le bas."""
    nseg = ((3 if lvl < 2 else 2) if T3K else (5 if lvl < 2 else 3)) if (LEGER or GROS) else (7 if lvl < 2 else 5)
    pts, rad = [p0.copy()], [r0]
    p = p0.copy(); dd = d / np.linalg.norm(d)
    droop = [0.0, 0.0, 0.04, 0.10][lvl]
    for k in range(1, nseg + 1):
        dd = dd + np.array([0, -droop, 0]) + R.normal(0, 0.08, 3)
        dd /= np.linalg.norm(dd)
        p = p + dd * L / nseg
        pts.append(p.copy()); rad.append(r0 * (1 - 0.9 * k / nseg))
    tube(pts, rad, ([5, 4, 3, 3] if T3K else [6, 5, 3, 3] if (LEGER or GROS) else [10, 7, 5, 4])[lvl])
    if lvl >= 2:
        for q in pts[2:]: attach.append(q)
    elif lvl == 1:
        for q in pts[(2 if RONDE else 4):]: attach.append(q)
    if lvl == 3:
        tips.append((p, dd)); return
    nb = (NB or ([5, 3, 2] if T3K else [5, 4, 4]))[lvl]
    for b in range(nb):
        k = int(R.integers(2 if lvl == 0 else 1, nseg + 1))
        q = pts[k]
        hor = np.array([q[0] - 0, 0, q[2] - 0]);
        if np.linalg.norm(hor) < 0.1: hor = R.normal(0, 1, 3); hor[1] = 0
        hor /= np.linalg.norm(hor)
        az = R.uniform(-0.9, 0.9)
        c, s = math.cos(az), math.sin(az)
        hor = np.array([hor[0] * c - hor[2] * s, 0, hor[0] * s + hor[2] * c])
        up = [0.9, 0.9, 0.6][lvl]
        nd = hor + np.array([0, up, 0]) + R.normal(0, 0.15, 3)
        branche(q, nd, L * R.uniform(0.55, 0.75), rad[k] * 0.7, lvl + 1)

if SUPPORT:
  pts_s = np.array(json.load(open(SUPPORT)), float)
  rr = np.hypot(pts_s[:, 0], pts_s[:, 2])
  cand = pts_s[(pts_s[:, 1] > 0.5 * pts_s[:, 1].max()) & (rr > 1.0)]
  attach.extend(cand[R.choice(len(cand), min(450, len(cand)), replace=False)])
else:
 # tronc : court, épais, un peu penché vers le lac (+X)
 trunk_pts, trunk_r = [], []
 lean = np.array([0.55 if LAC is not None else (0.03 if RONDE else 0.18), 1, 0.05]); lean /= np.linalg.norm(lean)
 H_TR = 4.2 if RONDE else 3.0
 for k in range(9):
     t = k / 8
     trunk_pts.append(np.array([0, 0, 0.]) + lean * H_TR * t + np.array([(0.04 if RONDE else 0.12) * math.sin(t * 3), 0, 0]))
     trunk_r.append((0.24 if RONDE else 0.30) * (1 - 0.35 * t) + (0.12 if k == 0 else 0))
 trunk_pts.insert(0, np.array([0, -0.4, 0.])); trunk_r.insert(0, 0.42)
 tube(trunk_pts, trunk_r, 6 if T3K else 8 if (LEGER or GROS) else 12)
 top = trunk_pts[-1]
 for m in range(6 if RONDE else 5):
     az = 2 * math.pi * m / 5 + R.uniform(-0.3, 0.3)
     if LAC is not None: az = R.uniform(-1.3, 1.3) if m < 4 else R.uniform(2.2, 4.0)   # surtout vers le lac
     if RONDE: az = 2 * math.pi * m / 6 + R.uniform(-0.4, 0.4)
     ouv = R.uniform(0.3, 0.6) if RONDE else 0.42
     d = np.array([math.cos(az) * ouv, 1.0, math.sin(az) * ouv])
     Lb = R.uniform(4.6, 5.6) if RONDE else R.uniform(4.2, 5.4) * (0.85 if LAC is not None else 1)
     branche(top - lean * R.uniform(0, 1.2 if RONDE else 0.6), d, Lb, 0.16 if RONDE else 0.19, 1)

# ---------------- baguettes retombantes ----------------
# Chaque rameau fin monte d'abord (60-80°), s'arque, puis pend presque verticalement.
GROUND_MIN = 0.9      # bas des baguettes au-dessus du sol (m)
REP = 2.0             # mètres de baguette par répétition de la texture
def baguette(p, out, width, bas=None, th0=None):
    th = math.radians(th0 if th0 is not None else R.uniform(50, 82))   # angle de départ au-dessus de l'horizontale
    kappa = R.uniform(0.9, 1.6)                   # courbure (rad/m) jusqu'à la verticale
    ds = 0.6 if T3K else 0.45 if (LEGER or GROS) else 0.22
    side = np.array([-out[2], 0, out[0]])
    q = p.copy(); pts = [q.copy()]; tang = []
    total = 0
    bottom = GROUND_MIN + R.uniform(0, 2.2)
    if RONDE:   # ourlet haut au centre (~5 m), plus bas au bord (~1,5 m)
        rr = math.hypot(p[0], p[2])
        bottom = max(2.0, 6.8 - 0.75 * rr) + R.uniform(-0.6, 1.0)
    if LAC is not None and p[0] > BERGE - 0.5 and out[0] > 0.2:
        bottom = LAC + R.uniform(0.0, 0.8)          # rideau qui touche presque l'eau
    if bas is not None: bottom = bas
    sway = R.normal(0, 0.05, 2)
    v0 = RV.uniform(0, 1) if GROS else 0.0      # chaque baguette commence ailleurs dans la texture
    # --3k : ruban face à l'extérieur, chaque section tournée au hasard de -30° à +30° (demande de LE)
    rot = RV.uniform(-math.pi / 6, math.pi / 6, 64)
    while total < (10 if RONDE else 14):
        d = math.cos(th) * out + np.array([0, math.sin(th), 0])
        q = q + d * ds + np.array([sway[0], 0, sway[1]]) * ds * (th < -1.2)
        pts.append(q.copy()); total += ds
        th = max(th - kappa * ds, -math.pi / 2 + 0.06)
        if th < -1.2 and q[1] < bottom: break
        if th < -1.0: ds = 1.5 if T3K else 1.1 if (LEGER or GROS) else 0.45
    if len(pts) < 4: return
    pts = np.array(pts)
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    Ltot = seg[-1]
    for mode in ((0,) if T3K else (0, 1)):
        P, N, UV, I = [], [], [], []
        for k, c in enumerate(pts):
            t = pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]; t /= np.linalg.norm(t)
            ax = side if mode == 0 else np.cross(t, side)
            ax = ax / max(np.linalg.norm(ax), 1e-6)
            if T3K:   # un seul ruban : on le tord le long de la baguette (jamais vu entièrement de chant)
                a0 = ax - t * np.dot(ax, t); a0 /= max(np.linalg.norm(a0), 1e-6)
                ang = rot[k]
                ax = math.cos(ang) * a0 + math.sin(ang) * np.cross(t, a0)
            f = seg[k] / Ltot
            w = width * (0.35 + 0.65 * min(1, f * 3)) * (1 - 0.3 * f)
            nn = np.cross(t, ax); nn /= max(np.linalg.norm(nn), 1e-6)
            o = np.array([c[0], 1.5, c[2]]); o /= np.linalg.norm(o)
            if np.dot(nn, o) < 0: nn = -nn
            nn = 0.5 * nn + 0.5 * o; nn /= np.linalg.norm(nn)
            wv = min(1.0, max(0.0, (p[1] - c[1]) / 3.0)) ** 1.1   # suit le vent sous l'accroche
            for sg in (-1, 1):
                VA.append(p); VW.append(wv)
                P.append(c + ax * w * 0.5 * sg); N.append(nn)
                UV.append(((sg + 1) / 2, v0 + seg[k] / REP))
        for k in range(len(pts) - 1):
            q2 = 2 * k
            I += [q2, q2 + 2, q2 + 1, q2 + 1, q2 + 2, q2 + 3]
        leaves.add(P, N, UV, I)

def dehors(q):
    o = np.array([q[0], 0, q[2]]) + R.normal(0, 0.6, 3) * [1, 0, 1]
    n = np.linalg.norm(o)
    if n < 1e-3: o = np.array([1., 0, 0]); n = 1
    return o / n

def buisson(q, n):
    """Búi : n baguettes du même point, longueurs voisines ; d'un búi à l'autre,
    l'ourlet varie beaucoup (búi courts qui s'arrêtent haut, búi longs qui descendent)."""
    rr = math.hypot(q[0], q[2])
    base = max(2.0, 6.8 - 0.75 * rr)
    bas = float(np.clip(base + R.uniform(-1.2, 3.2), 1.4, q[1] - 0.8))
    o = dehors(q); th0 = R.uniform(50, 82)
    for _ in range(n):
        baguette(q + R.normal(0, 0.10, 3), o + R.normal(0, 0.18, 3) * [1, 0, 1], R.uniform(0.22, 0.30) * (2.8 if LEGER else (2.0 if GROS else 1)),
                 bas + R.uniform(-0.35, 0.35), th0 + R.uniform(-10, 10))

if RONDE:
    for p, d in tips: buisson(p, 1 if LEGER else (int(R.integers(1, 3)) if GROS else int(R.integers(2, 5))))
    for q in attach:
        if R.random() < (0.27 if LEGER else PROBA_A): buisson(q, 1 if LEGER else (int(R.integers(1, BUIS)) if GROS else int(R.integers(3, 7))))
    # cime : búi autour du sommet du tronc et des départs de charpentières
    ytop = max(q[1] for q in attach)
    for _ in range(10 if LEGER else (NCIME if T3K else 14 if GROS else 22)):
        c = top + np.array([R.normal(0, 1.2), R.uniform(0.5, 3.0), R.normal(0, 1.2)])
        buisson(c, int(R.integers(2, 5)))
    tips, attach = [], []
for p, d in tips:
    for _ in range(NPTE):
        baguette(p + R.normal(0, 0.1, 3), dehors(p), R.uniform(0.22, 0.30))
for q in attach:
    if R.random() < (PATT if PATT >= 0 else 0.5 if LAC is not None else (1.0 if RONDE else 0.7)):
        baguette(q + R.normal(0, 0.1, 3), dehors(q), R.uniform(0.22, 0.30))

# ---------------- écriture GLB ----------------
def png(im):
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()
def jpg(im):
    b = io.BytesIO(); im.save(b, 'JPEG', quality=88); return b.getvalue()

bin_ = bytearray(); views = []; accs = []
def view(data, target=None):
    while len(bin_) % 4: bin_.append(0)
    off = len(bin_); bin_.extend(data)
    v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
    if target: v['target'] = target
    views.append(v); return len(views) - 1
def acc(arr, typ, ctype, target):
    v = view(arr.tobytes(), target)
    a = {'bufferView': v, 'componentType': ctype, 'count': len(arr), 'type': typ}
    if typ == 'VEC3': a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    accs.append(a); return len(accs) - 1

meshes = []; nodes = [{'name': 'saule', 'children': []}]; stats = {}
skins, anims = [], []
def cumuls(A, k, it=25):
    """k-moyennes simples sur les points d'accroche (hauteur moins pondérée)."""
    X = A * [1, 0.5, 1]
    C = X[R.choice(len(X), k, replace=False)]
    for _ in range(it):
        lab = np.argmin(((X[:, None, :] - C[None]) ** 2).sum(-1), 1)
        C = np.array([X[lab == j].mean(0) if np.any(lab == j) else C[j] for j in range(k)])
    return lab
for name, m, mat in (('ecorce', bark, 0), ('feuilles', leaves, 1)):
    if not m.p: continue
    P, N, UV, I = m.arrays()
    N = N / np.linalg.norm(N, axis=1, keepdims=True)
    attr = {'POSITION': acc(P, 'VEC3', 5126, 34962), 'NORMAL': acc(N.astype(np.float32), 'VEC3', 5126, 34962),
            'TEXCOORD_0': acc(UV, 'VEC2', 5126, 34962)}
    node = {'name': name, 'mesh': len(meshes)}
    if VENT and name == 'feuilles':
        A = np.array(VA); W = np.array(VW, np.float32)
        # un cụm par baguette : étiquettes sur les accroches uniques
        uniq, inv = np.unique(A.round(4), axis=0, return_inverse=True)
        lab = cumuls(uniq, NCUM)[inv.ravel()]
        J = np.zeros((len(P), 4), np.uint8); J[:, 1] = lab + 1
        w8 = np.round(W * 255).astype(np.uint8)
        WT = np.zeros((len(P), 4), np.uint8); WT[:, 0] = 255 - w8; WT[:, 1] = w8   # somme = 255
        attr['JOINTS_0'] = acc(J, 'VEC4', 5121, 34962); attr['WEIGHTS_0'] = acc(WT, 'VEC4', 5121, 34962)
        accs[attr['WEIGHTS_0']]['normalized'] = True
        # os : racine + 1 par cụm, pivot = centre des accroches du cụm
        jroot = len(nodes) + 1
        piv = [A[lab == j].mean(0) for j in range(NCUM)]
        node['skin'] = 0
        joints = [jroot] + [jroot + 1 + j for j in range(NCUM)]
        ibm = [np.eye(4, dtype=np.float32)]
        for pv in piv:
            M = np.eye(4, dtype=np.float32); M[:3, 3] = -pv; ibm.append(M)
        ibm = np.array([M.T.ravel() for M in ibm], np.float32)   # colonne d'abord
        skins.append({'joints': joints, 'skeleton': jroot, 'inverseBindMatrices': acc(ibm, 'MAT4', 5126, None)})
        nodes[0]['children'].append(len(nodes)); nodes.append(node)
        nodes[0]['children'].append(jroot)
        nodes.append({'name': 'os_racine', 'children': joints[1:]})
        # animation : vent dominant vers +X, rafale commune lente, chaque cụm sa phase/fréquence
        wd = np.array([1.0, 0, 0.3]); wd /= np.linalg.norm(wd)
        ax1 = np.cross([0, 1.0, 0], wd); ax1 /= np.linalg.norm(ax1)    # penche vers wd
        ax2 = wd.copy()                                                 # balancement latéral
        times = np.arange(0, TBOUCLE + 1e-6, 0.2, dtype=np.float32)
        ta = acc(times, 'SCALAR', 5126, None); accs[ta]['min'] = [0.0]; accs[ta]['max'] = [float(TBOUCLE)]
        def quat(ax, a):
            return np.concatenate([ax * math.sin(a / 2), [math.cos(a / 2)]])
        def qmul(a, b):
            x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
            return np.array([w1*x2 + x1*w2 + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2 + z1*x2,
                             w1*z2 + x1*y2 - y1*x2 + z1*w2, w1*w2 - x1*x2 - y1*y2 - z1*z2])
        par = []
        for j, pv in enumerate(piv):
            nodes.append({'name': f'cum_{j+1:02d}', 'translation': [float(v) for v in pv]})
            par.append(dict(A1=math.radians(R.uniform(2.0, 3.5)), A2=math.radians(R.uniform(0.8, 1.8)),
                            A3=math.radians(R.uniform(0.8, 1.6)), A4=math.radians(R.uniform(0.6, 1.0)),
                            n=(int(R.integers(2, 4)), int(R.integers(3, 6)), int(R.integers(2, 5)), int(R.integers(9, 14))),
                            f=R.uniform(0, 2 * math.pi, 4)))
        # deux clips sur le même squelette : « gio_nhe » (vent léger, à jouer en continu)
        # et « gio_manh » (coup de vent plus fort mais pas une tempête : ~2× l'amplitude)
        for nom, k, flutter in (('gio_nhe', 1.0, 0.0), ('gio_manh', 4.2, 2.0)):
            chans, samps = [], []
            for j, P_ in enumerate(par):
                n1, n2, n3, n4 = P_['n']; f1, f2, f3, f4 = P_['f']
                Q = []
                for t in times:
                    u = 2 * math.pi * t / TBOUCLE
                    raf = 0.75 + 0.25 * math.sin(u + 0.6 * j / NCUM)
                    a1 = k * raf * (P_['A1'] * (0.5 + 0.5 * math.sin(n1 * u + f1)) + P_['A2'] * math.sin(n2 * u + f2))
                    a2 = k * 0.8 * P_['A3'] * math.sin(n3 * u + f3) + flutter * P_['A4'] * math.sin(n4 * u + f4)
                    Q.append(qmul(quat(ax1, a1), quat(ax2, a2)))
                qa = acc(np.array(Q, np.float32), 'VEC4', 5126, None)
                samps.append({'input': ta, 'output': qa, 'interpolation': 'LINEAR'})
                chans.append({'sampler': j, 'target': {'node': jroot + 1 + j, 'path': 'rotation'}})
            anims.append({'name': nom, 'channels': chans, 'samplers': samps})
    else:
        nodes[0]['children'].append(len(nodes)); nodes.append(node)
    meshes.append({'name': name, 'primitives': [{'attributes': attr, 'indices': acc(I, 'SCALAR', 5125, 34963), 'material': mat}]})
    stats[name] = len(I) // 3
img_b = view(jpg(tex_ecorce())); img_f = view(png(tex_feuilles()))
P_all = np.concatenate([m.arrays()[0] for m in (bark, leaves) if m.p])
gl = {
    'asset': {'version': '2.0', 'generator': 'saule.py (visite-lycee)'},
    'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': nodes, 'meshes': meshes,
    'materials': [
        {'name': 'ecorce', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 1}},
        {'name': 'feuilles_saule', 'alphaMode': 'MASK', 'alphaCutoff': 0.45, 'doubleSided': True,
         'pbrMetallicRoughness': {'baseColorTexture': {'index': 1}, 'metallicFactor': 0, 'roughnessFactor': 0.85}}],
    'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497},
                 {'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 10497}],
    'images': [{'bufferView': img_b, 'mimeType': 'image/jpeg'}, {'bufferView': img_f, 'mimeType': 'image/png'}],
    'textures': [{'sampler': 0, 'source': 0}, {'sampler': 1, 'source': 1}],
    'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': 0}],
}
if skins: gl['skins'] = skins
if anims: gl['animations'] = anims
while len(bin_) % 4: bin_.append(0)
gl['buffers'][0]['byteLength'] = len(bin_)
js = json.dumps(gl, separators=(',', ':')).encode()
js += b' ' * ((4 - len(js) % 4) % 4)
with open(out, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bin_)))
    f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bin_)
ext = P_all.max(0) - P_all.min(0)
print(f'{out}: {stats} triangles, taille {ext.round(1)} m, {len(tips)} pointes, {len(attach)} points, {(12+8+len(js)+8+len(bin_))//1024} Ko')
