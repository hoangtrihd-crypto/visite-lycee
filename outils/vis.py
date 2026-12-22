"""Table de visibilité précalculée pour la v13 (comme le « vis » de CS 1.6, en plus simple).

Pour chaque case de 256 unités où la caméra peut se trouver (au-dessus d'un sol, à hauteur d'yeux),
on lance des rayons dans toutes les directions contre les murs opaques de la map : un morceau de la map
est « visible » si une portion de rayon libre passe dans sa sphère englobante (agrandie, donc prudent).
Les cases voisines sont ensuite réunies (on ne risque pas de faire disparaître un morceau en bougeant).

Les morceaux sont ceux que construit v13/game.js (même découpage, mêmes clés) : si l'on change le
découpage dans game.js, il faut changer chunk_keys() ici et relancer.

    python3 -I outils/vis.py v6 v13/vis.bin        (≈ quelques minutes, 4 cœurs)
    python3 -I outils/vis.py v14 v29/cua/vis.bin v29/cua        (v29 : murs percés, voir cua_cu)
"""
import json, math, os, re, struct, sys, base64, time
import numpy as np
from multiprocessing import Pool

CELL = 256.0
NDIR = 4096
HERBE = re.compile(r'grass|fern|flower|fleur|buisson|bush|bac_balcon|bougain|vegetal_b8|pot_fleuri|pecher_tet', re.I)
ARBRE = re.compile(r'cay_bang|bang_lang|pi_tree|caybang|palmier|vegetal_hb6|cycas', re.I)


def p2(v):
    return 1 << min(10, max(2, int(math.floor(math.log2(v) + 0.5))))


def load(d):
    meta = json.load(open(os.path.join(d, 'map.json')))
    buf = base64.b64decode(open(os.path.join(d, 'map.txt'), 'rb').read())
    return meta, buf


def chunk_keys(meta, buf):
    """-> liste de (clé, triangles (n,3,3) float32), dans un ordre quelconque ; mêmes clés que game.js."""
    out = {}
    for gi, g in enumerate(meta['groups']):
        if g['tex'] == 'R4_WATER':
            continue
        n, o = g['count'], g['offset']
        pos = np.frombuffer(buf, np.float32, n * 3, o).reshape(-1, 3, 3)
        t = meta['textures'][g['tex']]
        kind = 'mur' if not g['model'] else 'herbe' if HERBE.search(g['tex']) else 'arbre' if ARBRE.search(g['tex']) else 'objet'
        if g['additive'] or g['opacity'] < 1:
            out[f'S|{gi}'] = [pos]
            continue
        S = 1280.0 if g['model'] else 2048.0
        p = pos.astype(np.float64)
        cx = np.floor((((p[:, 0, 0] + p[:, 1, 0]) + p[:, 2, 0]) / 3) / S).astype(int)
        cz = np.floor((((p[:, 0, 2] + p[:, 1, 2]) + p[:, 2, 2]) / 3) / S).astype(int)
        if g.get('lod'): kind += ':' + g['lod']          # v14 : bản nhiều mặt / ít mặt
        base = f"{kind}|{p2(t['w'])}x{p2(t['h'])}|{1 if t['alpha'] else 0}|{1 if g['model'] else 0}|"
        for a, b in set(zip(cx.tolist(), cz.tolist())):
            sel = (cx == a) & (cz == b)
            out.setdefault(f'{base}{a}|{b}', []).append(pos[sel])
    return [(k, np.concatenate(v)) for k, v in out.items()]


def occluders(meta, buf, cua=None):
    tris = []
    for g in meta['groups']:
        t = meta['textures'].get(g['tex'])
        if g['tex'] == 'R4_WATER' or g['model'] or g['additive'] or g['opacity'] < 1 or (t and t['alpha']):
            continue
        tr = np.frombuffer(buf, np.float32, g['count'] * 3, g['offset']).reshape(-1, 3, 3)
        tris.append(tr[~cua_cu(g['tex'], tr, cua)] if cua else tr)
    if cua: tris.append(tuong_moi(cua))
    return np.concatenate(tris)


# v29 : tường có đục lỗ cửa (outils/cua_ban_do.py). Mặt cũ bị giấu không che nữa, tường mới (phong.glb) thì che
def cua_cu(tex, tr, cua):
    j = json.load(open(os.path.join(cua, 'cua_lop.json'))); tex = tex.upper()
    v = np.stack([tr[..., 0], -tr[..., 2], tr[..., 1]], -1)
    trong = lambda h: ((v >= np.array(h[0]) - .15) & (v <= np.array(h[1]) + .15)).all((1, 2))
    khong = np.zeros(len(tr), bool)
    if tex in ('TUONGLOPX3C', 'TUONGLOPX4C'): return ~khong
    if tex in ('CUASOSAU', 'CUASOTRANG2', 'CUASOLOP6O_02', 'CUASOLOP6O_03', 'CUALOP01'):
        return ~np.any([khong] + [trong(h) for h in j['giu']], 0)
    return np.any([khong] + [trong((h[:3], h[3:])) for h in j['trong']], 0)


def tuong_moi(cua):
    b = open(os.path.join(cua, 'phong.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n]); d = b[28 + n:]; kieu = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}; r = []
    def doc(i, k):
        a = j['accessors'][i]; o = j['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(d, kieu[a['componentType']], a['count'] * k, o)
    for m in j['meshes']:
        for p in m['primitives']: r.append(doc(p['attributes']['POSITION'], 3).reshape(-1, 3)[doc(p['indices'], 1)].reshape(-1, 3, 3))
    return np.concatenate(r).astype(np.float32)


G = {}


def init():
    from embreex import rtcore_scene as rtcs
    from embreex.mesh_construction import TriangleMesh
    s = rtcs.EmbreeScene(); TriangleMesh(s, G['occ']); G['scene'] = s


def run(o, d):
    r = G['scene'].run(o.astype(np.float32), d.astype(np.float32), output=1)
    return r['primID'], r['tfar'], r['Ng']


def floors_at(xz):
    """Sols successifs (de haut en bas) sous chaque point xz : liste de (x, y_sol, z, y_plafond)."""
    res = []
    for x, z in xz:
        y = 4000.0
        for _ in range(12):
            o = np.array([[x, y, z]], np.float32); d = np.array([[0, -1, 0]], np.float32)
            pid, t, ng = run(o, d)
            if pid[0] < 0:
                break
            yf = y - t[0]
            n = ng[0] / (np.linalg.norm(ng[0]) + 1e-9)
            if abs(n[1]) > 0.5:
                # plafond au-dessus de ce sol
                pu, tu, _ = run(np.array([[x, yf + 1, z]], np.float32), np.array([[0, 1, 0]], np.float32))
                yc = yf + 1 + (tu[0] if pu[0] >= 0 else 1e5)
                if yc - yf > 40:
                    res.append((x, yf, z, yc))
            y = yf - 2
            if y < -2000:
                break
    return res


def vis_sample(o):
    D, C, R = G['dirs'], G['cent'], G['rad']
    pid, t, _ = run(np.repeat(o[None], len(D), 0), D)
    tmax = np.where(pid >= 0, t, 30000.0).astype(np.float32)
    # dedans un mur : la plupart des rayons s'arrêtent tout de suite
    if np.mean(tmax < 6) > 0.3:
        return None
    V = (C - o).astype(np.float32)                    # (C,3)
    dist = np.linalg.norm(V, axis=1)
    r2 = (R + 0.03 * dist + 32.0) ** 2
    tt = D @ V.T                                      # (R,C)
    tc = np.clip(tt, 0, tmax[:, None])
    d2 = (dist ** 2)[None, :] - 2 * tc * tt + tc * tc
    vis = (d2 <= r2[None, :]).any(0) | (dist - R < 1000)
    return vis


def work(pts):
    out = []
    for p in pts:
        out.append(vis_sample(np.asarray(p, np.float32)))
    return out


def main():
    src, dst = sys.argv[1], sys.argv[2]
    t0 = time.time()
    meta, buf = load(src)
    chunks = chunk_keys(meta, buf)
    keys = [k for k, _ in chunks]
    cent, rad = [], []
    for _, tr in chunks:
        v = tr.reshape(-1, 3).astype(np.float64)
        c = (v.min(0) + v.max(0)) / 2
        cent.append(c); rad.append(np.sqrt(((v - c) ** 2).sum(1)).max())
    G['cent'] = np.array(cent, np.float32); G['rad'] = np.array(rad, np.float32)
    G['occ'] = occluders(meta, buf, sys.argv[3] if len(sys.argv) > 3 else None)
    i = np.arange(NDIR) + 0.5
    phi = np.arccos(1 - 2 * i / NDIR); th = np.pi * (1 + 5 ** 0.5) * i
    G['dirs'] = np.stack([np.cos(th) * np.sin(phi), np.cos(phi), np.sin(th) * np.sin(phi)], 1).astype(np.float32)
    print(len(keys), 'morceaux,', len(G['occ']), 'triangles opaques', flush=True)

    allv = np.concatenate([tr.reshape(-1, 3) for _, tr in chunks])
    lo, hi = allv.min(0), allv.max(0)
    x0, y0, z0 = math.floor(lo[0] / CELL) * CELL, math.floor(lo[1] / CELL) * CELL - CELL, math.floor(lo[2] / CELL) * CELL
    nx = int(math.ceil((hi[0] - x0) / CELL)); ny = int(math.ceil((hi[1] + 600 - y0) / CELL)); nz = int(math.ceil((hi[2] - z0) / CELL))
    init()
    # points d'œil : 4 par colonne, sur chaque sol, à 64 et 200 unités du sol
    rng = np.random.default_rng(1)
    xz = []
    for a in range(nx):
        for b in range(nz):
            for jx, jz in ((.25, .25), (.75, .25), (.25, .75), (.75, .75)):
                xz.append((x0 + (a + jx + rng.uniform(-.1, .1)) * CELL, z0 + (b + jz + rng.uniform(-.1, .1)) * CELL))
    with Pool(os.cpu_count(), initializer=init) as pool:
        fl = sum(pool.map(floors_at, [xz[k::64] for k in range(64)]), [])
    pts = []
    for x, yf, z, yc in fl:
        for h in (64.0, 200.0):
            if yf + h < yc - 4:
                pts.append((x, yf + h, z))
    print(len(pts), 'points d\'œil', round(time.time() - t0), 's', flush=True)
    with Pool(os.cpu_count(), initializer=init) as pool:
        parts = pool.map(work, [pts[k::256] for k in range(256)])
    vis = {}
    nb = (len(keys) + 7) // 8
    for k in range(256):
        for p, v in zip(pts[k::256], parts[k]):
            if v is None:
                continue
            c = (int((p[0] - x0) // CELL), int((p[1] - y0) // CELL), int((p[2] - z0) // CELL))
            vis[c] = vis.get(c, False) | v
    # cases voisines réunies (x, z et la case au-dessus / en dessous)
    dil = {}
    for (a, b, c), v in vis.items():
        acc = v.copy()
        for da in (-1, 0, 1):
            for db in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    w = vis.get((a + da, b + db, c + dc))
                    if w is not None:
                        acc |= w
        dil[(a, b, c)] = acc
    print(len(dil), 'cases, en moyenne', round(np.mean([v.mean() for v in dil.values()]) * 100), '% des morceaux visibles', round(time.time() - t0), 's', flush=True)
    index = np.full(nx * ny * nz, -1, np.int32)
    rows = []
    for (a, b, c), v in sorted(dil.items()):
        if not (0 <= a < nx and 0 <= b < ny and 0 <= c < nz):
            continue
        index[(b * nz + c) * nx + a] = len(rows)
        rows.append(np.packbits(v, bitorder='little'))
    head = json.dumps({'keys': keys, 'cell': CELL, 'x0': x0, 'y0': y0, 'z0': z0, 'nx': nx, 'ny': ny, 'nz': nz, 'bytes': nb, 'rows': len(rows)}).encode()
    head += b' ' * ((-len(head) - 4) % 4)
    with open(dst, 'wb') as f:
        f.write(struct.pack('<I', len(head))); f.write(head); f.write(index.tobytes()); f.write(np.concatenate(rows).tobytes() if rows else b'')
    print('écrit', dst, os.path.getsize(dst), 'octets', round(time.time() - t0), 's')


if __name__ == '__main__':
    main()
