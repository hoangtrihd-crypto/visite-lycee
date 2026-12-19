#!/usr/bin/env python3
"""Cây bằng lăng tím (Lagerstroemia speciosa) : lá + chùm hoa sur un tronc fait ailleurs (Tripo) -> GLB.
Usage : python3 banglang.py sortie.glb [graine] --support=points.json [--vent] [--hoa=0.5] [--lato=1] [--pas=0.4]

Photos de LE (rues de Hà Nội, cổng trường) : grandes feuilles elliptiques-oblongues 15-25 cm,
opposées-décussées, vert foncé brillant, pendantes en étages ; chùm hoa = panicules dressées
(25-40 cm) au bout des rameaux, fleurs violet-mauve à 6 pétales froissés, cœur jaune ;
fleurs surtout au sommet et sur le pourtour de la couronne.
--support=points.json : sommets du tronc Tripo (outil.js), en mètres, pied en (0,0,0).
--hoa=0.5 : densité de fleurs (0 = pas de fleurs, 1 = couronne couverte).
--vent : clips « gio_nhe » et « gio_manh » (12 os de cụm, frémissement par morphing).
Feuille = 1 quad (2 triangles) ; chùm hoa = 2 quads croisés (4 triangles).
"""
import sys, io, json, struct, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = args[0] if args else 'bang_lang.glb'
seed = int(args[1]) if len(args) > 1 else 3
VENT = '--vent' in sys.argv
opt = lambda n, d: next((float(a.split('=', 1)[1]) for a in sys.argv[1:] if a.startswith('--' + n + '=')), d)
LATO = opt('lato', 1.3); PAS = opt('pas', 0.30); HOA = opt('hoa', 0.6); ROUL = 20.0
SUPPORT = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--support=')), None)
assert SUPPORT, '--support=points.json obligatoire (tronc Tripo)'
R = np.random.default_rng(seed)
TBOUCLE = 12.0

# ---------------- texture : atlas 1024×512 ----------------
# gauche 512×512 : 8 feuilles (4×2 cellules 128×256) ; droite : 2 chùm hoa (256×512)
W_AT, H_AT = 1024, 512
CW, CH = 128, 256
TEINTES = [((52, 112, 40), (110, 150, 76)), ((60, 124, 44), (120, 160, 82)), ((46, 100, 38), (100, 140, 70)),
           ((72, 136, 50), (134, 172, 90)), ((82, 148, 56), (146, 184, 98)), ((56, 116, 46), (112, 154, 80)),
           ((150, 120, 40), (180, 160, 80)),   # vieille feuille jaunissante
           ((160, 56, 36), (196, 110, 70))]    # feuille rouge (bằng lăng rougit avant de tomber)
PROBA = np.array([0.17, 0.17, 0.16, 0.15, 0.12, 0.15, 0.03, 0.012])
PROBA /= PROBA.sum()

def demi_largeur(t):
    """Elliptique-oblong : base arrondie, plus large vers 45 %, sommet acuminé."""
    t = np.clip(t, 0, 1)
    return np.clip(np.sin(math.pi * t ** 0.8), 0, 1) ** 0.8 * (1 - 0.35 * np.clip((t - 0.7) / 0.3, 0, 1) ** 1.5)

def cellules_feuilles(img):
    rng = np.random.default_rng(11)
    yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32)
    PET, TIP, B0 = CH - 4, 4, CH - 18
    WMAX = CW * 0.44
    t = (B0 - yy) / (B0 - TIP)
    cx = CW / 2 + 2.5 * np.sin(t * 2.0)
    dx = xx - cx
    hw = WMAX * demi_largeur(t)
    s = np.clip(np.abs(dx) / np.maximum(hw, 1e-3), 0, 1)
    alpha = np.clip((hw - np.abs(dx)) * 0.9 + 0.5, 0, 1) * ((t >= 0) & (t <= 1))
    pet = (yy > B0 - 2) & (yy < PET) & (np.abs(xx - CW / 2) < 2.2)
    alpha = np.maximum(alpha, pet.astype(np.float32))
    nerv = np.clip(1.6 - np.abs(dx) / (1.0 + 1.2 * (1 - t)), 0, 1)
    for k in range(11):
        tk = 0.05 + k * 0.085
        lig = tk + 0.13 * s ** 0.8
        d = np.abs(t - lig) * (B0 - TIP)
        nerv += np.clip(1.0 - d, 0, 1) * 0.5 * (s < 0.9) * (1 - 0.6 * s)
    nerv = np.clip(nerv, 0, 1)
    bruit = np.asarray(Image.fromarray((rng.random((CH // 8, CW // 8)) * 255).astype(np.uint8)).resize((CW, CH), Image.BICUBIC), np.float32) / 255
    for i, (lim, ner) in enumerate(TEINTES):
        c, r = i % 4, i // 4
        lim = np.array(lim, np.float32); ner = np.array(ner, np.float32)
        # brillant : reflet clair d'un côté de la nervure
        ombre = 0.80 + 0.30 * (1 - s) ** 0.5 + 0.10 * (bruit - 0.5) + 0.12 * (dx < 0) * (1 - s)
        if i >= 6: ombre += 0.2 * (bruit - 0.5) - 0.15 * s ** 3
        col = lim[None, None] * ombre[..., None]
        col = col * (1 - nerv[..., None]) + ner[None, None] * nerv[..., None]
        col[pet] = ner * 0.8
        img[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] = np.concatenate([col, alpha[..., None] * 255], -1)

def cellule_chum(seed_, w=256, h=512):
    """Panicule dressée vue de côté : silhouette en cône, ~90 fleurs à 6 pétales froissés."""
    rng = np.random.default_rng(seed_)
    S = 2   # supersampling
    im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, yb, yt = w * S / 2, h * S * 0.97, h * S * 0.03
    # axe et ramifications (vert-brun)
    d.line([(cx, yb), (cx, yt + 20 * S)], fill=(92, 96, 52, 255), width=3 * S)
    fleurs = []
    for k in range(13):
        f = k / 12; y = yb - (yb - yt) * (0.08 + 0.86 * f)
        L = (w * S * 0.36) * (1 - f) ** 0.7 + 10 * S
        for sg in (-1, 1):
            ex = cx + sg * L * rng.uniform(0.7, 1.0); ey = y - L * rng.uniform(0.25, 0.5)
            d.line([(cx, y), (ex, ey)], fill=(98, 92, 60, 255), width=2 * S)
            for q in np.linspace(0.3, 1, 4):
                fleurs.append((cx + (ex - cx) * q + rng.normal(0, 6 * S), y + (ey - y) * q + rng.normal(0, 6 * S), f))
    for _ in range(70):   # remplissage du cône
        f = rng.uniform(0.02, 0.9); y = yb - (yb - yt) * (0.08 + 0.86 * f)
        L = (w * S * 0.36) * (1 - f) ** 0.7 + 10 * S
        fleurs.append((cx + rng.uniform(-1, 1) * L * 0.9, y - rng.uniform(0, 0.3) * L, f))
    for _ in range(14):   # boutons ronds au sommet
        f = rng.uniform(0.85, 1.0)
        fleurs.append((cx + rng.normal(0, 10 * S) * (1.2 - f), yb - (yb - yt) * f, 2.0))
    rng.shuffle(fleurs)
    fleurs.sort(key=lambda q: q[1] * 0 + rng.random())
    for (x, y, f) in fleurs:
        if f >= 2:   # bouton
            r = rng.uniform(5, 8) * S
            d.ellipse([x - r, y - r, x + r, y + r], fill=(120, 96, 120, 255)); continue
        base = np.array([rng.uniform(185, 225), rng.uniform(92, 132), rng.uniform(180, 220)])
        if rng.random() < 0.25: base = base * [0.82, 0.78, 0.9]     # fleurs plus sombres, en arrière
        r = rng.uniform(20, 30) * S * (1 - 0.35 * f)
        a0 = rng.uniform(0, math.pi)
        for p in range(6):
            a = a0 + p * math.pi / 3
            px, py = x + math.cos(a) * r * 0.55, y + math.sin(a) * r * 0.45
            col = tuple(int(c) for c in np.clip(base * rng.uniform(0.85, 1.12), 0, 255)) + (255,)
            pr = r * rng.uniform(0.42, 0.55)
            # pétale froissé : polygone irrégulier
            pts = [(px + math.cos(b) * pr * rng.uniform(0.75, 1.1), py + math.sin(b) * pr * rng.uniform(0.6, 1.0))
                   for b in np.linspace(0, 2 * math.pi, 9)[:-1]]
            d.polygon(pts, fill=col)
            d.line([(x, y), (px, py)], fill=tuple(int(c * 0.78) for c in col[:3]) + (255,), width=S)
        d.ellipse([x - 3 * S, y - 3 * S, x + 3 * S, y + 3 * S], fill=(230, 200, 70, 255))
    return im.resize((w, h), Image.LANCZOS)

def atlas():
    img = np.zeros((H_AT, W_AT, 4), np.float32)
    cellules_feuilles(img)
    for k in range(2):
        img[:, 512 + 256 * k:512 + 256 * (k + 1)] = np.asarray(cellule_chum(40 + k), np.float32)
    a = img[..., 3] > 127
    # couleur de fond sous l'alpha = voisinage (pas de liseré noir au mipmap)
    gauche = img[:, :512]; ga = gauche[..., 3] > 127
    gauche[~ga, :3] = gauche[ga][:, :3].mean(0) * 0.85
    droite = img[:, 512:]; da = droite[..., 3] > 127
    droite[~da, :3] = droite[da][:, :3].mean(0) * 0.9
    return Image.fromarray(img.clip(0, 255).astype(np.uint8), 'RGBA')

# ---------------- géométrie ----------------
class Mesh:
    def __init__(s): s.p, s.n, s.uv, s.i, s.os, s.w, s.m = [], [], [], [], [], [], []
    def add(s, P, N, UV, I, os_=0, W=None, M=None):
        b = sum(len(x) for x in s.p)
        s.p.append(np.asarray(P, np.float32)); s.n.append(np.asarray(N, np.float32))
        s.uv.append(np.asarray(UV, np.float32)); s.i.append(np.asarray(I, np.uint32) + b)
        s.os.append(np.full(len(P), os_, np.int32))
        s.w.append(np.zeros(len(P), np.float32) if W is None else np.asarray(W, np.float32))
        s.m.append(np.zeros((len(P), 2, 3), np.float32) if M is None else np.asarray(M, np.float32))
    def arrays(s):
        c = np.concatenate
        return c(s.p), c(s.n), c(s.uv), c(s.i), c(s.os), c(s.w), c(s.m)

leaves = Mesh()
OS = []
NFEUILLES = NCHUM = 0

def poids(P, os_):
    if os_ == 0: return np.zeros(len(P))
    piv, _, port = OS[os_ - 1]
    d = np.linalg.norm(np.asarray(P) - piv, axis=1)
    return np.clip(d / port, 0, 1) ** 1.3

def unit(v): return v / max(np.linalg.norm(v), 1e-9)

def feuille(base, h, os_, L):
    """Une feuille : quad de base (pétiole) -> sommet, direction h (unitaire)."""
    global NFEUILLES
    side = np.cross(h, [0, 1.0, 0])
    if np.linalg.norm(side) < 1e-3: side = np.array([1.0, 0, 0])
    side = unit(side)
    up = unit(np.cross(side, h))
    roul = math.radians(R.uniform(-ROUL, ROUL))
    cs = side * math.cos(roul) + up * math.sin(roul)
    lw = L * 0.25
    bout = base + h * L
    cell = int(R.choice(len(TEINTES), p=PROBA)); c, r = cell % 4, cell // 4
    u0, u1 = (c * CW + 1) / W_AT, ((c + 1) * CW - 1) / W_AT
    vb, vt = ((r + 1) * CH - 1) / H_AT, (r * CH + 1) / H_AT
    nf = unit(np.cross(h, cs))
    if nf[1] < 0: nf = -nf; cs = -cs
    P = [base - cs * lw, base + cs * lw, bout - cs * lw, bout + cs * lw]
    o = unit(base - CENTRE); nn = unit(0.55 * nf + 0.45 * o)
    M = np.zeros((4, 2, 3), np.float32); f = np.array([0, 0, 1, 1.0])[:, None]
    for k in range(2): M[:, k] = f * nf * R.uniform(-1, 1) * L * 0.35
    leaves.add(P, [nn] * 4, [(u0, vb), (u1, vb), (u0, vt), (u1, vt)], [0, 2, 1, 1, 2, 3], os_, poids(P, os_), M)
    NFEUILLES += 1

def chum(base, axe, os_):
    """Chùm hoa dressée : 2 quads croisés autour de l'axe."""
    global NCHUM
    Hc = R.uniform(0.3, 0.5); lw = Hc * 0.33    # un peu étirée en largeur : chùm plus touffue
    k = int(R.integers(0, 2)); u0, u1 = (512 + 256 * k + 1) / W_AT, (512 + 256 * (k + 1) - 1) / W_AT
    a0 = R.uniform(0, math.pi)
    for j in range(2):
        a = a0 + j * math.pi / 2
        sd = np.array([math.cos(a), 0, math.sin(a)]); sd = unit(sd - axe * np.dot(sd, axe))
        top = base + axe * Hc
        P = [base - sd * lw, base + sd * lw, top - sd * lw, top + sd * lw]
        nn = unit(0.5 * unit(np.cross(axe, sd)) + 0.5 * unit(base - CENTRE) + np.array([0, 0.4, 0]))
        M = np.zeros((4, 2, 3), np.float32); f = np.array([0, 0, 1, 1.0])[:, None]
        sw = unit(np.array([R.normal(), 0, R.normal()]))
        for kk in range(2): M[:, kk] = f * sw * R.uniform(0.5, 1) * Hc * 0.25 * (1 if kk == 0 else -0.6)
        leaves.add(P, [nn] * 4, [(u0, 1.0 - 1 / H_AT), (u1, 1.0 - 1 / H_AT), (u0, 1 / H_AT), (u1, 1 / H_AT)], [0, 2, 1, 1, 2, 3], os_, poids(P, os_), M)
    NCHUM += 1

def rameau(q, o, os_, fleur):
    """Rameau feuillé : 3-5 paires de feuilles opposées-décussées, pendantes ;
    au bout, une chùm hoa dressée (ou 2 petites feuilles)."""
    d = unit(o + np.array([0, R.uniform(0.15, 0.5), 0]))
    Lr = R.uniform(0.30, 0.55); n = int(R.integers(4, 7))
    tw = R.uniform(0, math.pi)
    for k in range(n):
        p = q + d * Lr * (k + 0.5) / n
        L = R.uniform(0.15, 0.24) * LATO * (0.75 + 0.35 * (k + 1) / n)
        for sg in (-1, 1):
            # plan de la paire tourne de 90° à chaque nœud, puis les feuilles se couchent
            a = tw + k * math.pi / 2
            side = unit(np.cross(d, [0, 1.0, 0])) if abs(d[1]) < 0.98 else np.array([1.0, 0, 0])
            upv = unit(np.cross(side, d))
            lat = side * math.cos(a) + upv * math.sin(a) * 0.4
            h = unit(sg * lat + d * R.uniform(0.3, 0.6) + np.array([0, -R.uniform(0.25, 0.75), 0]))
            feuille(p, h, os_, L)
    bout = q + d * Lr
    if fleur:
        axe = unit(np.array([0, 1.0, 0]) + unit(np.array([o[0], 0, o[2]])) * R.uniform(0.2, 1.0) + R.normal(0, 0.25, 3))
        chum(bout, axe, os_)
        if R.random() < 0.3:   # chùm latérale
            side = unit(np.cross(d, [0, 1.0, 0]))
            chum(q + d * Lr * 0.6, unit(axe + side * R.choice([-1, 1]) * 0.5), os_)
    else:
        for sg in (-1, 1):
            side = unit(np.cross(d, [0, 1.0, 0]))
            feuille(bout, unit(d + sg * side * 0.5 + np.array([0, -0.2, 0])), os_, R.uniform(0.12, 0.17) * LATO)

pts_s = np.array(json.load(open(SUPPORT)), float)
rr = np.hypot(pts_s[:, 0], pts_s[:, 2]); ymax = pts_s[:, 1].max(); rmax = rr.max()
CENTRE = np.array([0, 0.7 * ymax, 0])
cand = pts_s[((rr > 0.30 * rmax) | (pts_s[:, 1] > 0.75 * ymax)) & (rr > 0.5) & (pts_s[:, 1] > 0.35 * ymax)]
R.shuffle(cand)
choisis, grille = [], {}
for q in cand:
    key = tuple((q // PAS).astype(int))
    if key in grille: continue
    grille[key] = 1; choisis.append(q)
choisis = np.array(choisis[:1400])
X = choisis * [1, 0.5, 1]
C = X[R.choice(len(X), 12, replace=False)]
for _ in range(25):
    lab = np.argmin(((X[:, None] - C[None]) ** 2).sum(-1), 1)
    C = np.array([X[lab == j].mean(0) if np.any(lab == j) else C[j] for j in range(12)])
for j in range(12):
    g = choisis[lab == j]
    if not len(g): g = choisis[:1]
    cg = g.mean(0); piv = np.array([0, cg[1] * 0.8, 0])
    dh = np.array([cg[0], 0, cg[2]]); dh /= max(np.linalg.norm(dh), 1e-6)
    OS.append((piv, dh, np.linalg.norm(cg - piv) * 1.3 + 0.5))
yc = choisis[:, 1]; rc = np.hypot(choisis[:, 0], choisis[:, 2])
hfac = np.clip((yc - 0.45 * ymax) / (0.55 * ymax), 0, 1)
pf = np.clip(HOA * (0.2 + 0.9 * hfac) * (0.6 + 0.5 * rc / rmax), 0, 0.95)
for q, j, p in zip(choisis, lab, pf):
    o = unit(np.array([q[0], 0, q[2]]) + R.normal(0, 0.5, 3) * [1, 0, 1])
    rameau(q, o, j + 1, R.random() < p)
bark = Mesh()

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

def quat(ax, a):
    ax = np.asarray(ax, float); ax = ax / np.linalg.norm(ax)
    return np.concatenate([ax * math.sin(a / 2), [math.cos(a / 2)]])
def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return np.array([w1*x2 + x1*w2 + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2 + z1*x2,
                     w1*z2 + x1*y2 - y1*x2 + z1*w2, w1*w2 - x1*x2 - y1*y2 - z1*z2])

meshes = []; nodes = [{'name': 'bang_lang', 'children': []}]; stats = {}
skins, anims = [], []
mesh_nodes = {}
NB = len(OS)
if VENT:
    jroot = 1 + sum(1 for m in (bark, leaves) if m.p)
for name, m, mat in (('la', leaves, 0),):
    if not m.p: continue
    P, N, UV, I, OSV, W, MT = m.arrays()
    N = N / np.linalg.norm(N, axis=1, keepdims=True)
    attr = {'POSITION': acc(P, 'VEC3', 5126, 34962), 'NORMAL': acc(N.astype(np.float32), 'VEC3', 5126, 34962),
            'TEXCOORD_0': acc(UV, 'VEC2', 5126, 34962)}
    prim = {'attributes': attr, 'indices': acc(I, 'SCALAR', 5125, 34963), 'material': mat}
    mesh = {'name': name, 'primitives': [prim]}
    node = {'name': name, 'mesh': len(meshes)}
    if VENT:
        J = np.zeros((len(P), 4), np.uint8); J[:, 1] = OSV
        w8 = np.round(W * 255).astype(np.uint8); w8[OSV == 0] = 0
        WT = np.zeros((len(P), 4), np.uint8); WT[:, 0] = 255 - w8; WT[:, 1] = w8
        attr['JOINTS_0'] = acc(J, 'VEC4', 5121, 34962); attr['WEIGHTS_0'] = acc(WT, 'VEC4', 5121, 34962)
        accs[attr['WEIGHTS_0']]['normalized'] = True
        node['skin'] = 0
        if name == 'la':
            prim['targets'] = [{'POSITION': acc(np.ascontiguousarray(MT[:, k]), 'VEC3', 5126, 34962)} for k in range(2)]
            mesh['weights'] = [0.0, 0.0]
            mesh['extras'] = {'targetNames': ['run_a', 'run_b']}
    mesh_nodes[name] = len(nodes)
    nodes[0]['children'].append(len(nodes)); nodes.append(node)
    meshes.append(mesh)
    stats[name] = len(I) // 3

if VENT:
    assert jroot == len(nodes)
    joints = [jroot] + [jroot + 1 + j for j in range(NB)]
    ibm = [np.eye(4, dtype=np.float32)]
    for piv, _, _ in OS:
        M = np.eye(4, dtype=np.float32); M[:3, 3] = -piv; ibm.append(M)
    ibm = np.array([M.T.ravel() for M in ibm], np.float32)
    skins.append({'joints': joints, 'skeleton': jroot, 'inverseBindMatrices': acc(ibm, 'MAT4', 5126, None)})
    nodes[0]['children'].append(jroot)
    nodes.append({'name': 'os_goc', 'children': joints[1:]})
    for j, (piv, dh, _) in enumerate(OS):
        nodes.append({'name': f'canh_{j+1:02d}', 'translation': [float(v) for v in piv]})
    times = np.arange(0, TBOUCLE + 1e-6, 0.2, dtype=np.float32)
    ta = acc(times, 'SCALAR', 5126, None); accs[ta]['min'] = [0.0]; accs[ta]['max'] = [float(TBOUCLE)]
    tf = np.arange(0, TBOUCLE + 1e-6, 0.04, dtype=np.float32)
    tfa = acc(tf, 'SCALAR', 5126, None); accs[tfa]['min'] = [0.0]; accs[tfa]['max'] = [float(TBOUCLE)]
    wd = np.array([1.0, 0, 0.3]); wd /= np.linalg.norm(wd)          # vent dominant
    par = []
    for j, (piv, dh, _) in enumerate(OS):
        par.append(dict(A1=math.radians(R.uniform(1.0, 1.8)), A2=math.radians(R.uniform(0.4, 0.8)),
                        A3=math.radians(R.uniform(0.5, 1.0)), A4=math.radians(R.uniform(0.5, 0.9)),
                        n=(int(R.integers(2, 4)), int(R.integers(4, 7)), int(R.integers(2, 5)), int(R.integers(10, 15))),
                        f=R.uniform(0, 2 * math.pi, 4), face=float(np.dot(dh, wd))))
    # « gio_nhe » : branches qui respirent, feuilles qui frémissent doucement
    # « gio_manh » : coup de vent ~3× (les étages s'abaissent sous le vent, frémissement fort)
    for nom, k, flutter, fw, (c1, c2) in (('gio_nhe', 1.0, 0.0, 0.45, (13, 17)), ('gio_manh', 3.2, 1.6, 1.3, (29, 37))):
        chans, samps = [], []
        for j, (P_, (piv, dh, _)) in enumerate(zip(par, OS)):
            n1, n2, n3, n4 = P_['n']; f1, f2, f3, f4 = P_['f']
            axb = np.cross([0, 1.0, 0], dh)          # rotation + = bout qui descend
            Q = []
            for t in times:
                u = 2 * math.pi * t / TBOUCLE
                raf = 0.7 + 0.3 * math.sin(u + 0.5 * j / max(NB, 1))
                # côté au vent : la branche plie davantage
                a1 = k * raf * (P_['A1'] * (0.4 + 0.6 * math.sin(n1 * u + f1)) * (1 + 0.4 * P_['face']) + P_['A2'] * math.sin(n2 * u + f2))
                a1 += flutter * P_['A4'] * math.sin(n4 * u + f4)
                a2 = k * P_['A3'] * math.sin(n3 * u + f3)
                Q.append(qmul(quat(axb, a1), quat([0, 1.0, 0], a2)))
            qa = acc(np.array(Q, np.float32), 'VEC4', 5126, None)
            samps.append({'input': ta, 'output': qa, 'interpolation': 'LINEAR'})
            chans.append({'sampler': len(samps) - 1, 'target': {'node': jroot + 1 + j, 'path': 'rotation'}})
        if 'la' in mesh_nodes:
            u = 2 * math.pi * tf / TBOUCLE
            wa = fw * (0.6 + 0.4 * np.sin(u * 2)) * np.sin(c1 * u)
            wb = fw * (0.6 + 0.4 * np.cos(u * 3)) * np.sin(c2 * u + 1.3)
            wo = np.stack([wa, wb], 1).astype(np.float32).ravel()
            oa = view(wo.tobytes()); accs.append({'bufferView': oa, 'componentType': 5126, 'count': len(wo), 'type': 'SCALAR'})
            samps.append({'input': tfa, 'output': len(accs) - 1, 'interpolation': 'LINEAR'})
            chans.append({'sampler': len(samps) - 1, 'target': {'node': mesh_nodes['la'], 'path': 'weights'}})
        anims.append({'name': nom, 'channels': chans, 'samplers': samps})

img_f = view(png(atlas()))
P_all = leaves.arrays()[0]
gl = {
    'asset': {'version': '2.0', 'generator': 'banglang.py (visite-lycee)'},
    'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': nodes, 'meshes': meshes,
    'materials': [
        {'name': 'la_hoa_bang_lang', 'alphaMode': 'MASK', 'alphaCutoff': 0.5, 'doubleSided': True,
         'emissiveTexture': {'index': 0}, 'emissiveFactor': [0.22, 0.22, 0.22],
         'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 0.5}}],
    'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
    'images': [{'bufferView': img_f, 'mimeType': 'image/png'}],
    'textures': [{'sampler': 0, 'source': 0}],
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
nros = f'{NFEUILLES} lá, {NCHUM} chùm hoa'
print(f'{out}: {stats} triangles, {nros}, {NB} os, taille {ext.round(1)} m, {(12+8+len(js)+8+len(bin_))//1024} Ko')
