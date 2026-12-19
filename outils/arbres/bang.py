#!/usr/bin/env python3
"""Cây bàng (Terminalia catappa) procédural -> GLB (mètres, Y vers le haut).
Usage : python3 bang.py sortie.glb [graine] [--vent] [--support=points.json]

Forme (photos de bàng de cour d'école) : tronc droit, charpentières en ÉTAGES
presque horizontaux (port en pagode), chaque branche se ramifie en éventails plats
(ramification sympodiale) ; les feuilles sont groupées en ROSETTES au bout des rameaux.
Feuille : obovale (large et arrondie au sommet, en coin vers le pétiole), 20-30 cm,
vert foncé brillant, nervure centrale claire et 8-9 paires de nervures ; quelques
feuilles jaunes, orange ou rouges.
--vent : deux clips sur le même squelette : « gio_nhe » (continu) et « gio_manh »
(rafale, de temps en temps) : chaque charpentière oscille (os au départ de la branche),
et deux cibles de morphing font frémir les feuilles.
--support=points.json : pas de tronc ; rosettes accrochées aux sommets d'un tronc
fait ailleurs (Tripo), mis à l'échelle en mètres, pied en (0,0,0).
"""
import sys, io, json, struct, math
import numpy as np
from PIL import Image

args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = args[0] if args else 'bang.glb'
seed = int(args[1]) if len(args) > 1 else 3
VENT = '--vent' in sys.argv
# --lato=1.2 : feuilles agrandies (×) ; --roul=20 : torsion de chaque feuille autour de sa nervure, ±degrés
LATO = next((float(a.split('=', 1)[1]) for a in sys.argv[1:] if a.startswith('--lato=')), 1.0)
ROUL = next((float(a.split('=', 1)[1]) for a in sys.argv[1:] if a.startswith('--roul=')), 14.3)
# --phang : feuille = 1 quad plat (2 triangles au lieu de 4) ; --pas=0.45 : espacement des rosettes (--support)
PHANG = '--phang' in sys.argv
PAS = next((float(a.split('=', 1)[1]) for a in sys.argv[1:] if a.startswith('--pas=')), 0.36)
SUPPORT = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--support=')), None)
R = np.random.default_rng(seed)
TBOUCLE = 12.0

# ---------------- textures ----------------
NCOL, NLIG, CW, CH = 4, 2, 128, 256
TEINTES = [  # (couleur limbe, couleur nervures)
    ((66, 122, 44), (140, 172, 84)), ((56, 110, 40), (128, 160, 76)), ((76, 134, 50), (150, 182, 92)),
    ((60, 116, 46), (136, 168, 82)), ((88, 146, 54), (160, 192, 100)),
    ((128, 140, 52), (170, 175, 90)),     # vert jaunâtre (vieille feuille)
    ((196, 104, 36), (220, 150, 70)),     # orange
    ((168, 40, 30), (205, 92, 60))]       # rouge
PROBA = np.array([0.21, 0.21, 0.18, 0.18, 0.1, 0.07, 0.025, 0.025])

def demi_largeur(t):
    """Profil obovale : étroit en coin à la base, plus large vers 70 %, sommet arrondi."""
    t = np.clip(t, 0, 1)
    return np.clip(np.sin(math.pi * t ** 2.0), 0, 1) ** 0.5 * (1 - 0.12 * (1 - t))

def tex_feuilles():
    rng = np.random.default_rng(11)
    W, H = NCOL * CW, NLIG * CH
    img = np.zeros((H, W, 4), np.float32)
    yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32)
    PET, TIP = CH - 4, 6                       # bas du pétiole, sommet du limbe
    B0 = CH - 26                               # base du limbe
    WMAX = CW * 0.46
    t = (B0 - yy) / (B0 - TIP)                 # 0 à la base du limbe, 1 au sommet
    cx = CW / 2 + 2.0 * np.sin(t * 2.5)        # nervure un peu courbe
    dx = xx - cx
    hw = WMAX * demi_largeur(t) * (1 + 0.015 * np.sin(t * 40))   # bord légèrement ondulé
    s = np.clip(np.abs(dx) / np.maximum(hw, 1e-3), 0, 1)
    alpha = np.clip((hw - np.abs(dx)) * 0.9 + 0.5, 0, 1) * ((t >= 0) & (t <= 1))
    # pétiole court et épais
    pet = (yy > B0 - 2) & (yy < PET) & (np.abs(xx - CW / 2) < 2.6)
    alpha = np.maximum(alpha, pet.astype(np.float32))
    nerv = np.zeros_like(t)
    nerv += np.clip(1.6 - np.abs(dx) / (1.0 + 1.5 * (1 - t)), 0, 1)          # nervure centrale
    for k in range(9):                                                       # nervures latérales
        tk = 0.07 + k * 0.098
        lig = tk + 0.20 * s ** 0.75                                          # monte vers le sommet
        d = np.abs(t - lig) * (B0 - TIP)
        nerv += np.clip(1.1 - d, 0, 1) * 0.65 * (s < 0.93) * (1 - 0.5 * s)
    nerv = np.clip(nerv, 0, 1)
    bruit = np.asarray(Image.fromarray((rng.random((CH // 8, CW // 8)) * 255).astype(np.uint8)).resize((CW, CH), Image.BICUBIC), np.float32) / 255
    for i, (lim, ner) in enumerate(TEINTES):
        c, r = i % NCOL, i // NCOL
        lim = np.array(lim, np.float32); ner = np.array(ner, np.float32)
        ombre = 0.82 + 0.26 * (1 - s) ** 0.6 + 0.12 * (bruit - 0.5)          # plus clair près de la nervure
        if i >= 5:   # feuilles qui changent de couleur : taches, bords plus foncés
            ombre += 0.18 * (bruit - 0.5) - 0.12 * s ** 3
        col = lim[None, None] * ombre[..., None]
        col = col * (1 - nerv[..., None]) + ner[None, None] * nerv[..., None]
        col[pet] = ner * 0.85
        cell = np.concatenate([col, alpha[..., None] * 255], -1)
        img[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] = cell
    a = img[..., 3] > 127
    moy = img[a][:, :3].mean(0)
    img[~a, :3] = moy * 0.8
    return Image.fromarray(img.clip(0, 255).astype(np.uint8), 'RGBA')

def tex_ecorce(w=256, h=512):
    rng = np.random.default_rng(5)
    base = rng.normal(0, 1, (h // 4, w // 8))
    im = Image.fromarray(((base - base.min()) / np.ptp(base) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    a = np.asarray(im, dtype=np.float32) / 255
    x = np.arange(w)[None, :]
    sil = 0.5 + 0.5 * np.sin(x / w * 2 * math.pi * 11 + 3 * a)        # écorce gris-brun à fines crevasses
    v = 0.6 * a + 0.4 * sil
    c0 = np.array([88, 82, 74], np.float32); c1 = np.array([168, 160, 148], np.float32)
    rgb = c0 + (c1 - c0) * v[..., None]
    return Image.fromarray(rgb.clip(0, 255).astype(np.uint8), 'RGB')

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

bark, leaves = Mesh(), Mesh()
OS = []     # par charpentière : pivot, direction horizontale, portée

def poids(P, os_):
    if os_ == 0: return np.zeros(len(P))
    piv, _, port = OS[os_ - 1]
    d = np.linalg.norm(np.asarray(P) - piv, axis=1)
    return np.clip(d / port, 0, 1) ** 1.3

def frame(t):
    t = t / np.linalg.norm(t)
    a = np.array([0, 0, 1.]) if abs(t[2]) < 0.9 else np.array([1., 0, 0])
    u = np.cross(t, a); u /= np.linalg.norm(u); v = np.cross(t, u)
    return u, v

def tube(pts, radii, sides, os_=0):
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
    bark.add(P, N, UV, I, os_, poids(P, os_))

CENTRE = np.array([0, 6.0, 0])
def rosette(p, d, os_, n=None):
    """Rosette de feuilles au bout d'un rameau : n feuilles en spirale (137,5°),
    pétiole au centre, limbes qui montent un peu puis s'arquent vers le bas."""
    n = n or int(R.integers(7, 11))
    dh = np.array([d[0], 0, d[2]]); dh = dh / max(np.linalg.norm(dh), 1e-6)
    az0 = math.atan2(dh[2], dh[0]); a0 = R.uniform(0, 2 * math.pi)
    for i in range(n):
        az = a0 + i * math.radians(137.5) + R.normal(0, 0.15)
        # les feuilles tournées vers l'avant du rameau sont plus longues et plus basses
        av = 0.5 + 0.5 * math.cos(az - az0)
        L = R.uniform(0.28, 0.38) * (0.85 + 0.3 * av) * LATO
        el = math.radians(R.uniform(18, 48) - 14 * av)
        h = np.array([math.cos(az), 0, math.sin(az)])
        cote = np.array([-h[2], 0, h[0]])
        base = p + h * 0.03 + np.array([0, 0.01, 0])
        e1 = h * math.cos(el) + np.array([0, math.sin(el), 0])
        el2 = el - math.radians(R.uniform(15, 35))
        e2 = h * math.cos(el2) + np.array([0, math.sin(el2), 0])
        mil = base + e1 * L * 0.5; bout = mil + e2 * L * 0.5
        lw = L * 0.29           # demi-largeur du quad (la texture fait la forme)
        roul = math.radians(R.uniform(-ROUL, ROUL))        # légère torsion autour de la nervure
        cs = cote * math.cos(roul) + np.array([0, math.sin(roul), 0])
        cell = int(R.choice(len(TEINTES), p=PROBA))
        c, r = cell % NCOL, cell // NCOL
        u0, u1 = (c + 0.01) / NCOL, (c + 0.99) / NCOL
        vb, vm, vt = (r + 1) / NLIG, (r + 0.5) / NLIG, (r + 0.01) / NLIG
        nf = np.cross(e1, cs); nf = nf / np.linalg.norm(nf)
        if nf[1] < 0: nf = -nf; cs = -cs      # ordre des sommets cohérent avec la normale (face avant vers le haut)
        P = [base - cs * lw * 0.55, base + cs * lw * 0.55, mil - cs * lw, mil + cs * lw, bout - cs * lw * 0.9, bout + cs * lw * 0.9]
        o = p - CENTRE; o = o / max(np.linalg.norm(o), 1e-6)
        nn = 0.55 * nf + 0.45 * o; nn /= np.linalg.norm(nn)
        UV = [(u0, vb), (u1, vb), (u0, vm), (u1, vm), (u0, vt), (u1, vt)]
        I = [0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5]
        if PHANG:   # un seul quad base -> bout (droit), 2 triangles
            P = [None, None, P[4], P[5]]
            P[0] = base - cs * lw * 0.6; P[1] = base + cs * lw * 0.6
            UV = [UV[0], UV[1], UV[4], UV[5]]; I = [0, 2, 1, 1, 2, 3]
        # frémissement : deux cibles ; chaque feuille tourne autour de son pétiole,
        # dans un sens et une amplitude au hasard (0 à la base, max au bout)
        f = (np.array([0, 0, 1, 1]) if PHANG else np.array([0, 0, 0.5, 0.5, 1, 1]))[:, None]
        M = np.zeros((len(P), 2, 3), np.float32)
        for k in range(2):
            M[:, k] = f * nf * R.uniform(-1, 1) * L * 0.35
        leaves.add(P, [nn] * len(P), UV, I, os_, poids(P, os_), M)

def rameau(p0, d, L, r0, prof, os_):
    """Unité sympodiale : un segment presque horizontal qui se relève au bout,
    une rosette à son extrémité, puis 2 (parfois 3) rameaux en éventail plat."""
    nseg = 4 if prof == 0 else (3 if prof < 3 else 2)
    pts, rad = [p0.copy()], [r0]
    p = p0.copy(); dd = d / np.linalg.norm(d)
    for k in range(1, nseg + 1):
        f = k / nseg
        # légère chute au milieu des grandes branches, bout relevé
        dd = dd + np.array([0, (-0.05 if f < 0.6 else 0.07) * (1 if prof < 2 else 0.6), 0]) + R.normal(0, 0.05, 3)
        dd /= np.linalg.norm(dd)
        p = p + dd * L / nseg
        pts.append(p.copy()); rad.append(max(r0 * (1 - 0.45 * f), 0.008))
    tube(pts, rad, [8, 6, 4, 3, 3, 3][prof], os_)
    if prof >= 1:
        rosette(p, dd, os_)
    if prof >= PROF_MAX:
        return
    if prof <= 1:   # petits rameaux latéraux le long des grosses branches (remplissent l'intérieur)
        for k in range(1, nseg):
            if R.random() < 0.75:
                side = np.cross([0, 1.0, 0], dd); side /= np.linalg.norm(side)
                sd = dd * 0.5 + side * R.choice([-1, 1]) + np.array([0, 0.15, 0])
                rameau(pts[k], sd, L * R.uniform(0.25, 0.4), rad[k] * 0.5, prof + 2, os_)
    nb = 3 if (prof == 0 or R.random() < 0.25) else 2
    hor = np.array([dd[0], 0, dd[2]]); hor /= max(np.linalg.norm(hor), 1e-6)
    for b in range(nb):
        yaw = (b - (nb - 1) / 2) * math.radians(R.uniform(32, 48)) + R.normal(0, 0.12)
        c, s_ = math.cos(yaw), math.sin(yaw)
        nd = np.array([hor[0] * c - hor[2] * s_, 0, hor[0] * s_ + hor[2] * c]) + np.array([0, R.uniform(0.05, 0.22), 0])
        rameau(p, nd, L * R.uniform(0.55, 0.68), rad[-1] * 0.8, prof + 1, os_)

PROF_MAX = 4
if SUPPORT:
    pts_s = np.array(json.load(open(SUPPORT)), float)
    rr = np.hypot(pts_s[:, 0], pts_s[:, 2]); ymax = pts_s[:, 1].max()
    CENTRE = np.array([0, 0.65 * ymax, 0])
    cand = pts_s[((rr > 0.30 * rr.max()) | (pts_s[:, 1] > 0.78 * ymax)) & (rr > 0.6) & (pts_s[:, 1] > 0.30 * ymax)]
    R.shuffle(cand)
    choisis = []
    grille = {}
    for q in cand:          # éclaircissage : une rosette tous les ~0,36 m au plus
        key = tuple((q // PAS).astype(int))
        if key in grille: continue
        grille[key] = 1; choisis.append(q)
    choisis = np.array(choisis[:1300])
    # os : 12 groupes (k-moyennes), pivot sur l'axe du tronc à la hauteur du groupe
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
    for q, j in zip(choisis, lab):
        o = np.array([q[0], 0, q[2]]) + R.normal(0, 0.4, 3) * [1, 0, 1]
        rosette(q, o + np.array([0, 0.3, 0]), j + 1, int(R.integers(5, 9)))
else:
    # tronc droit, empattement au pied
    H_TR = 8.3
    tp, tr = [np.array([0, -0.4, 0.])], [0.55]
    for k in range(13):
        t = k / 12
        tp.append(np.array([0.10 * math.sin(t * 2.3), H_TR * t, 0.06 * math.sin(t * 3.1)]))
        tr.append(0.36 * (1 - 0.78 * t) + (0.14 if k == 0 else 0) + 0.03)
    tube(tp, tr, 12, 0)
    def axe(y):
        k = min(int(y / H_TR * 12), 11); f = y / H_TR * 12 - k
        return tp[1 + k] * (1 - f) + tp[2 + k] * f, tr[1 + k] * (1 - f) + tr[2 + k] * f
    # étages de charpentières (pagode) : longues en bas, courtes en haut
    etages = [2.9, 4.6, 6.1, 7.4]
    az_e = R.uniform(0, 2 * math.pi)
    for e, y in enumerate(etages):
        y += R.uniform(-0.2, 0.2)
        nbr = int(R.integers(4, 6)) if e < 3 else 3
        Lb = [5.4, 5.4, 4.8, 3.8][e] * R.uniform(0.92, 1.08)
        az_e += math.radians(137.5 / 2)
        for b in range(nbr):
            az = az_e + 2 * math.pi * b / nbr + R.normal(0, 0.18)
            el = math.radians(R.uniform(14, 28) + 4 * e)
            d = np.array([math.cos(az) * math.cos(el), math.sin(el), math.sin(az) * math.cos(el)])
            c, rt = axe(y)
            p0 = c + np.array([math.cos(az), 0, math.sin(az)]) * rt * 0.6
            L = Lb * R.uniform(0.85, 1.1) * 0.62      # 1er segment ; les fourches prolongent
            OS.append((p0.copy(), np.array([math.cos(az), 0, math.sin(az)]), Lb * 1.15))
            rameau(p0, d, L, rt * 0.55, 0, len(OS))
    # flèche : petite rosette de rameaux au sommet
    for b in range(4):
        az = R.uniform(0, 2 * math.pi)
        d = np.array([math.cos(az), 0.8, math.sin(az)])
        rameau(tp[-1] - np.array([0, 0.3, 0]), d, 1.2, 0.05, 2, 0)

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

meshes = []; nodes = [{'name': 'bang', 'children': []}]; stats = {}
skins, anims = [], []
mesh_nodes = {}
NB = len(OS)
if VENT:
    jroot = 1 + sum(1 for m in (bark, leaves) if m.p)
for name, m, mat in (('vo_cay', bark, 0), ('la', leaves, 1)):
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

img_b = view(jpg(tex_ecorce())); img_f = view(png(tex_feuilles()))
P_all = np.concatenate([m.arrays()[0] for m in (bark, leaves) if m.p])
gl = {
    'asset': {'version': '2.0', 'generator': 'bang.py (visite-lycee)'},
    'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': nodes, 'meshes': meshes,
    'materials': [
        {'name': 'vo_cay_bang', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 1}},
        # léger émissif = lumière qui traverse les feuilles (sinon le dessous du houppier, vu du sol, est presque noir)
        {'name': 'la_bang', 'alphaMode': 'MASK', 'alphaCutoff': 0.5, 'doubleSided': True,
         'emissiveTexture': {'index': 1}, 'emissiveFactor': [0.22, 0.24, 0.18],
         'pbrMetallicRoughness': {'baseColorTexture': {'index': 1}, 'metallicFactor': 0, 'roughnessFactor': 0.55}}],
    'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497},
                 {'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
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
nros = len(leaves.p)
print(f'{out}: {stats} triangles, {nros} feuilles, {NB} os, taille {ext.round(1)} m, {(12+8+len(js)+8+len(bin_))//1024} Ko')
