#!/usr/bin/env python3
"""Saule pleureur (cây liễu) procédural -> GLB (mètres, Y vers le haut).
Usage : python3 saule.py sortie.glb [graine]
Deux matériaux : écorce (opaque) et rideaux de feuilles (texture alpha, double face).
"""
import sys, io, json, struct, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

out = sys.argv[1] if len(sys.argv) > 1 else 'saule.glb'
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 7
R = np.random.default_rng(seed)

# ---------------- textures ----------------
def tex_feuilles(w=256, h=1024):
    """Une 'mèche' de saule : brindille centrale + feuilles lancéolées tombantes."""
    rng = np.random.default_rng(3)
    im = Image.new('RGBA', (w, h), (70, 100, 40, 0))
    d = ImageDraw.Draw(im)
    for brin in range(3):
        x0 = w * (0.5 + (brin - 1) * 0.22)
        sway = rng.uniform(-12, 12)
        pts = [(x0 + sway * math.sin(t / h * 3.0), t) for t in range(0, h, 8)]
        d.line(pts, fill=(95, 85, 45, 255), width=2)
        y = 6
        while y < h - 10:
            cx = x0 + sway * math.sin(y / h * 3.0)
            side = rng.choice([-1, 1])
            L = rng.uniform(34, 58) * (0.6 + 0.4 * (1 - y / h))
            ang = math.radians(rng.uniform(15, 40)) * side   # feuilles inclinées vers le bas
            lw = L * 0.13
            g = rng.uniform(0.75, 1.15)
            col = (int(rng.uniform(105, 150) * g), int(rng.uniform(155, 200) * g), int(rng.uniform(45, 80) * g), 255)
            dx, dy = math.sin(ang), math.cos(ang)
            nx, ny = dy, -dx
            poly = []
            for k in range(9):
                t = k / 8
                r = lw * math.sin(math.pi * t) ** 0.8
                poly.append((cx + dx * L * t + nx * r, y + dy * L * t + ny * r))
            for k in range(8, -1, -1):
                t = k / 8
                r = lw * math.sin(math.pi * t) ** 0.8
                poly.append((cx + dx * L * t - nx * r, y + dy * L * t - ny * r))
            d.polygon(poly, fill=col)
            d.line([(cx, y), (cx + dx * L * 0.9, y + dy * L * 0.9)], fill=(min(255, col[0] + 30), min(255, col[1] + 25), col[2], 255), width=1)
            y += rng.uniform(5, 11)
    # bord des pixels transparents : couleur moyenne (évite les liserés au mipmap)
    a = np.array(im)
    m = a[..., 3] > 0
    mean = a[m][:, :3].mean(0)
    a[~m, :3] = mean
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
    nseg = 7 if lvl < 2 else 5
    pts, rad = [p0.copy()], [r0]
    p = p0.copy(); dd = d / np.linalg.norm(d)
    droop = [0.0, 0.03, 0.10, 0.22][lvl]
    for k in range(1, nseg + 1):
        dd = dd + np.array([0, -droop, 0]) + R.normal(0, 0.08, 3)
        dd /= np.linalg.norm(dd)
        p = p + dd * L / nseg
        pts.append(p.copy()); rad.append(r0 * (1 - 0.9 * k / nseg))
    tube(pts, rad, [10, 7, 5, 4][lvl])
    if lvl >= 2:
        for q in pts[2:]: attach.append(q)
    elif lvl == 1:
        for q in pts[4:]: attach.append(q)
    if lvl == 3:
        tips.append((p, dd)); return
    nb = [5, 4, 4][lvl]
    for b in range(nb):
        k = int(R.integers(2 if lvl == 0 else 1, nseg + 1))
        q = pts[k]
        hor = np.array([q[0] - 0, 0, q[2] - 0]);
        if np.linalg.norm(hor) < 0.1: hor = R.normal(0, 1, 3); hor[1] = 0
        hor /= np.linalg.norm(hor)
        az = R.uniform(-0.9, 0.9)
        c, s = math.cos(az), math.sin(az)
        hor = np.array([hor[0] * c - hor[2] * s, 0, hor[0] * s + hor[2] * c])
        up = [0.9, 0.55, 0.25][lvl]
        nd = hor + np.array([0, up, 0]) + R.normal(0, 0.15, 3)
        branche(q, nd, L * R.uniform(0.55, 0.75), rad[k] * 0.7, lvl + 1)

# tronc : court, épais, un peu penché vers le lac (+X)
trunk_pts, trunk_r = [], []
lean = np.array([0.18, 1, 0.05]); lean /= np.linalg.norm(lean)
for k in range(9):
    t = k / 8
    trunk_pts.append(np.array([0, 0, 0.]) + lean * 3.0 * t + np.array([0.12 * math.sin(t * 3), 0, 0]))
    trunk_r.append(0.30 * (1 - 0.35 * t) + (0.12 if k == 0 else 0))
trunk_pts.insert(0, np.array([0, -0.4, 0.])); trunk_r.insert(0, 0.42)
tube(trunk_pts, trunk_r, 12)
top = trunk_pts[-1]
for m in range(5):
    az = 2 * math.pi * m / 5 + R.uniform(-0.3, 0.3)
    d = np.array([math.cos(az) * 0.5, 1.0, math.sin(az) * 0.5])
    branche(top - lean * R.uniform(0, 0.6), d, R.uniform(3.6, 4.6), 0.17, 1)

# ---------------- rideaux de feuilles ----------------
GROUND_MIN = 0.9   # bas des rideaux au-dessus du sol (m)
def rideau(p, width, yaw):
    top_y = p[1]
    L = min(R.uniform(2.5, 5.5), top_y - GROUND_MIN - R.uniform(0, 1.2))
    if L < 0.8: return
    nseg = 8
    sway = R.normal(0, 0.25, 2)
    out_dir = np.array([p[0], 0, p[2]]); out_dir /= max(np.linalg.norm(out_dir), 1e-3)
    for rot in (0, math.pi / 2):
        a = yaw + rot
        ax = np.array([math.cos(a), 0, math.sin(a)])
        nrm = np.array([-ax[2], 0, ax[0]])
        P, N, UV, I = [], [], [], []
        for k in range(nseg + 1):
            t = (k / nseg) ** 1.5          # segments plus serrés en haut (arc lisse)
            arc = out_dir * 0.45 * (1 - (1 - min(1, t * 2.5)) ** 2)
            c = p + arc + np.array([sway[0] * t * t, -L * t, sway[1] * t * t])
            w = width * (0.25 + 0.85 * min(1, t * 4)) * (1 - 0.25 * t)
            for s in (-1, 1):
                P.append(c + ax * w * 0.5 * s)
                # normale tournée vers l'extérieur de l'arbre (éclairage doux)
                o = np.array([c[0], 0.3 * L, c[2]]); o /= max(np.linalg.norm(o), 1e-3)
                N.append(o)
                UV.append(((s + 1) / 2, t))
        for k in range(nseg):
            q = 2 * k
            I += [q, q + 2, q + 1, q + 1, q + 2, q + 3]
        leaves.add(P, N, UV, I)

for p, d in tips:
    for _ in range(3):
        rideau(p + R.normal(0, 0.15, 3), R.uniform(0.35, 0.55), R.uniform(0, math.pi))
ytop = max(q[1] for q in attach)
for q in attach:
    n = 1 + (q[1] > ytop - 1.8) + (R.random() < 0.3)   # couronne plus dense en haut
    for _ in range(n):
        rideau(q + R.normal(0, 0.15, 3), R.uniform(0.35, 0.55), R.uniform(0, math.pi))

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

prims = []; stats = {}
for name, m, mat in (('ecorce', bark, 0), ('feuilles', leaves, 1)):
    P, N, UV, I = m.arrays()
    N = N / np.linalg.norm(N, axis=1, keepdims=True)
    prims.append({'attributes': {'POSITION': acc(P, 'VEC3', 5126, 34962), 'NORMAL': acc(N.astype(np.float32), 'VEC3', 5126, 34962),
                                 'TEXCOORD_0': acc(UV, 'VEC2', 5126, 34962)},
                  'indices': acc(I, 'SCALAR', 5125, 34963), 'material': mat})
    stats[name] = len(I) // 3
img_b = view(jpg(tex_ecorce())); img_f = view(png(tex_feuilles()))
P_all = np.concatenate([bark.arrays()[0], leaves.arrays()[0]])
gl = {
    'asset': {'version': '2.0', 'generator': 'saule.py (visite-lycee)'},
    'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'saule', 'mesh': 0}],
    'meshes': [{'name': 'saule', 'primitives': prims}],
    'materials': [
        {'name': 'ecorce', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 1}},
        {'name': 'feuilles_saule', 'alphaMode': 'MASK', 'alphaCutoff': 0.4, 'doubleSided': True,
         'pbrMetallicRoughness': {'baseColorTexture': {'index': 1}, 'metallicFactor': 0, 'roughnessFactor': 0.85}}],
    'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497},
                 {'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
    'images': [{'bufferView': img_b, 'mimeType': 'image/jpeg'}, {'bufferView': img_f, 'mimeType': 'image/png'}],
    'textures': [{'sampler': 0, 'source': 0}, {'sampler': 1, 'source': 1}],
    'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': 0}],
}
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
