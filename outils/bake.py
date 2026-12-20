"""Version 2 : lumière précalculée (lightmaps) pour plusieurs heures de la journée.
Usage: python3 -I bake.py <map.rmf> <dossier web v1> <dossier sortie v2> <wad...> --cstrike <dir> [--luxel 8] [--rays 64]
Reprend la géométrie de build.py, ajoute une carte de lumière (atlas) pour les faces de la map
et une lumière par sommet pour les modèles, puis calcule soleil + ciel + rebond avec Embree."""
import sys, os, json, struct, math, time, shutil, base64
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rmf import parse
from wad import read_wad
from build import NODRAW, NOSOLID_CLASSES, sub, dot, cross, norm, newell, add_models
from PIL import Image

NOOCC = {'CLIP', 'AAATRIGGER', 'ORIGIN', 'SKIP', 'HINT', 'SOLIDHINT', 'BEVEL'}
PAD = 2                        # luxels de marge autour de chaque face (filtrage + JPEG)
ATLAS_W = 2048
SIZES = None                    # taille de luxel par face (--sizes), sinon --luxel partout
LAT, LON = 20.941625, 106.336191
DOY = 258                       # 15 septembre (choix de LE)
HOURS = [5.5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 18.5]
NJIT = 4                        # rayons vers le soleil par luxel (ombres adoucies)


def sun_at(h, doy=DOY):
    """Même calcul que game.js (heure légale UTC+7, longitude, équation du temps). -> (x est, y nord, z haut), élévation (rad)"""
    lat = math.radians(LAT)
    dec = math.radians(23.44) * math.sin(2 * math.pi * (284 + doy) / 365)
    B = 2 * math.pi * (doy - 81) / 364
    eot = 9.87 * math.sin(2 * B) - 7.53 * math.cos(B) - 1.5 * math.sin(B)
    H = math.radians((h + (4 * (LON - 105) + eot) / 60 - 12) * 15)
    el = math.asin(math.sin(lat) * math.sin(dec) + math.cos(lat) * math.cos(dec) * math.cos(H))
    az = math.atan2(math.sin(H), math.cos(H) * math.sin(lat) - math.tan(dec) * math.cos(lat))
    return np.array([-math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)]), el


def smooth(a, b, x):
    t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)


def srgb2lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def lin2srgb(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


# ---------------------------------------------------------------- géométrie
def collect(rmf, wads, cstrike):
    m = parse(rmf); T = {}
    for w in wads: T.update(read_wad(w))
    MT = {}; E = m['entities']
    groups = {}; coll = []; faces = []
    occ = []        # (3 sommets Hammer, kind, tex, uv3, face id)  kind 0=opaque 1=ciel
    for b in m['brushes']:
        e = E[b['ent']] if b['ent'] is not None else None
        cls = e['classname'] if e else 'worldspawn'
        kv = e['kv'] if e else {}
        if cls.startswith('trigger_'): continue
        solid = not cls.startswith(NOSOLID_CLASSES) and kv.get('zhlt_noclip') != '1'
        texs = {f['tex'].upper() for f in b['faces']}
        if texs <= {'AAATRIGGER', 'ORIGIN', 'HINT', 'SKIP'}: solid = False
        opacity = 1.0
        if kv.get('rendermode') in ('1', '2', '3'): opacity = max(0.15, int(kv.get('renderamt', '255')) / 255)
        allv = [v for f in b['faces'] for v in f['verts']]
        if not allv: continue
        c = tuple(sum(v[i] for v in allv) / len(allv) for i in range(3))
        planes = []
        for f in b['faces']:
            vs = [tuple(v) for v in f['verts']]
            if len(vs) < 3: continue
            n = newell(vs)
            if dot(n, sub(vs[0], c)) < 0: vs = vs[::-1]; n = (-n[0], -n[1], -n[2])
            planes.append((n, dot(n, vs[0])))
            t = f['tex'].upper()
            rendered = not (t in NODRAW or t not in T)
            uvf = None
            if rendered:
                w, h = T[t][0], T[t][1]
                ua, va = f['ua'], f['va']; us, vs_ = f['usc'] or 1, f['vsc'] or 1
                uvf = lambda p, ua=ua, va=va, us=us, vs_=vs_, f=f, w=w, h=h: ((dot(p, ua) / us + f['us']) / w, (dot(p, va) / vs_ + f['vs']) / h)
            fid = len(faces) if rendered else -1
            # occultation de la lumière
            if t == 'SKY': kind = 1
            elif t in NOOCC or opacity < 1 or (not rendered and 'SKY' in texs): kind = None   # dos des brosses de ciel : ne bloque pas
            else: kind = 0
            if kind is not None:
                for i in range(1, len(vs) - 1):
                    tri = (vs[0], vs[i], vs[i + 1])
                    occ.append((tri, kind, t if rendered else None, [uvf(p) for p in tri] if rendered else None, fid))
            if not rendered: continue
            faces.append(dict(v=np.array(vs, float), n=np.array(n, float)))
            key = t + ('|a%.2f' % opacity if opacity < 1 else '')
            g = groups.setdefault(key, dict(tex=t, opacity=opacity, pos=[], nrm=[], uv=[], lm=[]))
            for i in range(1, len(vs) - 1):
                for p in (vs[0], vs[i], vs[i + 1]):
                    g['pos'].append((p[0], p[2], -p[1])); g['nrm'].append((n[0], n[2], -n[1])); g['uv'].append(uvf(p)); g['lm'].append(fid)
        if solid and len(planes) >= 4:
            mn = [min(v[i] for v in allv) for i in range(3)]; mx = [max(v[i] for v in allv) for i in range(3)]
            for i in range(3):
                a = [0, 0, 0]; a[i] = 1; planes.append((tuple(a), mx[i]))
                a = [0, 0, 0]; a[i] = -1; planes.append((tuple(a), -mn[i]))
            coll.append((mn, mx, planes))
    add_models(m, cstrike, groups, MT)
    return m, T, MT, groups, coll, faces, occ


def tex_rgba(name, T, MT):
    if name in MT:
        return np.asarray(MT[name].convert('RGBA'))
    w, h, px, pal = T[name]
    pal = np.frombuffer(bytes(pal), np.uint8).reshape(256, 3)
    idx = np.frombuffer(bytes(px), np.uint8).reshape(h, w)
    rgba = np.zeros((h, w, 4), np.uint8); rgba[..., :3] = pal[idx]
    rgba[..., 3] = np.where((idx == 255) & name.startswith('{'), 0, 255)
    return rgba


# ---------------------------------------------------------------- atlas
def make_charts(faces, S0):
    charts = []
    for fi, f in enumerate(faces):
        v, n = f['v'], f['n']
        if SIZES is not None: S0 = float(SIZES[fi])
        best = None
        for i in range(len(v)):
            e = v[(i + 1) % len(v)] - v[i]; l = np.linalg.norm(e)
            if l < 1e-3: continue
            eu = e / l; ev = np.cross(n, eu)
            pu, pv = v @ eu, v @ ev
            a = (pu.max() - pu.min()) * (pv.max() - pv.min())
            if best is None or a < best[0] - 1e-6: best = (a, eu, ev, pu.min(), pu.max(), pv.min(), pv.max())
        _, eu, ev, u0, u1, v0, v1 = best
        S = max(S0, (u1 - u0) / 1900, (v1 - v0) / 1900)
        nu = max(1, math.ceil((u1 - u0) / S - 1e-6)); nv = max(1, math.ceil((v1 - v0) / S - 1e-6))
        if nv > nu: eu, ev, u0, v0, u1, v1, nu, nv = ev, eu, v0, u0, v1, u1, nv, nu   # couché : rangement plus serré
        charts.append(dict(eu=eu, ev=ev, u0=u0, v0=v0, S=S, w=nu + 2 * PAD, h=nv + 2 * PAD))
    return charts


def pack(charts, nvert):
    order = sorted(range(len(charts)), key=lambda i: (-charts[i]['h'], -charts[i]['w']))
    x = y = rowh = 0
    for i in order:
        c = charts[i]
        if x + c['w'] > ATLAS_W: x = 0; y += rowh; rowh = 0
        c['x'], c['y'] = x, y; x += c['w']; rowh = max(rowh, c['h'])
    y += rowh
    vy = y; H = vy + math.ceil(nvert / ATLAS_W)
    H = int(math.ceil(H / 16) * 16)
    return vy, H


# ---------------------------------------------------------------- tracé (Embree)
G = {}   # données partagées avec les processus (fork)


def init_worker():
    from embreex import rtcore_scene as rtcs
    from embreex.mesh_construction import TriangleMesh
    s = rtcs.EmbreeScene()
    TriangleMesh(s, G['tri'])
    G['scene'] = s


def trace(o, d):
    """-> prim (-1 = rien / ciel), t, u, v ; traverse les texels transparents des textures masquées."""
    s = G['scene']; n = len(o)
    prim = np.full(n, -1, np.int64); tt = np.zeros(n, np.float32); uu = np.zeros(n, np.float32); vv = np.zeros(n, np.float32)
    todo = np.arange(n); o = o.astype(np.float32).copy(); d = d.astype(np.float32)
    for it in range(8):
        if not len(todo): break
        r = s.run(o[todo], d[todo], output=1)
        p = r['primID'].astype(np.int64); hit = p >= 0
        idx = todo[hit]; ph = p[hit]
        prim[idx] = ph; tt[idx] = r['tfar'][hit]; uu[idx] = r['u'][hit]; vv[idx] = r['v'][hit]
        # ciel : la lumière passe
        sky = G['kind'][ph] == 1; prim[idx[sky]] = -1
        # textures masquées : test alpha
        mk = (G['mask'][ph] >= 0) & ~sky
        nxt = np.zeros(0, np.int64)
        if mk.any():
            ii = idx[mk]; pp = ph[mk]; u = r['u'][hit][mk]; v = r['v'][hit][mk]
            uv = G['uv'][pp]
            tu = (1 - u - v) * uv[:, 0, 0] + u * uv[:, 1, 0] + v * uv[:, 2, 0]
            tv = (1 - u - v) * uv[:, 0, 1] + u * uv[:, 1, 1] + v * uv[:, 2, 1]
            mi = G['mask'][pp]; mw = G['mw'][mi]; mh = G['mh'][mi]
            px = np.floor((tu % 1.0) * mw).astype(np.int64) % mw; py = np.floor((tv % 1.0) * mh).astype(np.int64) % mh
            a = G['malpha'][G['moff'][mi] + py * mw + px]
            tr = ~a
            nxt = ii[tr]
            prim[nxt] = -1
            o[nxt] = o[nxt] + d[nxt] * (tt[nxt][:, None] + 0.05)
        todo = nxt
    return prim, tt, uu, vv


def basis(n):
    a = np.where(np.abs(n[:, 2:3]) < 0.9, np.array([[0, 0, 1.]]), np.array([[1., 0, 0]]))
    t = np.cross(a, n); t /= np.linalg.norm(t, axis=1, keepdims=True); b = np.cross(n, t)
    return t, b


def job_direct(rng_):
    a, b = rng_
    P, N, F, TA, TB, SS = (G[k][a:b] for k in ('P', 'N', 'fol', 'ta', 'tb', 'S'))
    rng = np.random.default_rng(a)
    out = np.zeros((b - a, len(G['suns'])), np.float32)
    for k, (L, el) in enumerate(G['suns']):
        if el <= 0: continue
        cosl = np.where(F, 0.45 + 0.55 * max(0, L[2]), np.clip(N @ L, 0, 1))
        act = np.nonzero(cosl > 0)[0]
        if not len(act): continue
        acc = np.zeros(len(act), np.float32)
        lt, lb = basis(np.repeat(L[None], len(act), 0))
        for j in range(NJIT):
            jx = (rng.random(len(act)) - .5) * 0.5 * SS[act]; jy = (rng.random(len(act)) - .5) * 0.5 * SS[act]
            o = P[act] + N[act] * 0.5 + L * 0.5 + TA[act] * jx[:, None] + TB[act] * jy[:, None]
            r = rng.random(len(act)) * 0.0045; ph = rng.random(len(act)) * 2 * np.pi   # disque solaire ≈ 0,26°
            d = L + lt * (r * np.cos(ph))[:, None] + lb * (r * np.sin(ph))[:, None]
            d /= np.linalg.norm(d, axis=1, keepdims=True)
            prim, _, _, _ = trace(o, d)
            acc += prim < 0
        out[act, k] = acc / NJIT * cosl[act]
    return a, out


def job_gather(rng_):
    a, b = rng_
    P, N, F = G['P'][a:b], G['N'][a:b], G['fol'][a:b]
    n = b - a; R = G['nrays']; K = len(G['suns'])
    rng = np.random.default_rng(a + 7)
    sky = np.zeros(n, np.float32); skyb = np.zeros((n, 3), np.float32); bnc = np.zeros((n, K, 3), np.float32)
    t1, t2 = basis(N)
    D = G['direct']
    for j in range(R):
        # direction pondérée en cosinus (stratifiée sur l'anneau)
        r1 = (j + rng.random(n)) / R; r2 = rng.random(n)
        rr = np.sqrt(r1); ph = 2 * np.pi * r2
        d = t1 * (rr * np.cos(ph))[:, None] + t2 * (rr * np.sin(ph))[:, None] + N * np.sqrt(1 - r1)[:, None]
        o = P + N * 0.5 + d * 0.5
        prim, tt, uu, vv = trace(o, d)
        esc = prim < 0; sky += esc
        h = np.nonzero(~esc)[0]
        if not len(h): continue
        p = prim[h]
        alb = G['alb'][p]
        fid = G['tfid'][p]
        # face de la map : seulement le côté avant
        wf = (fid >= 0) & (np.einsum('ij,ij->i', d[h], G['fn'][np.maximum(fid, 0)]) < 0)
        mv = G['tvid'][p][:, 0] >= 0
        val = np.zeros((len(h), K), np.float32)
        if wf.any():
            hh = h[wf]; ff = fid[wf]
            hp = o[hh] + d[hh] * tt[hh][:, None]
            rel = hp - G['fo'][ff]
            S = G['fS'][ff]
            tx = np.clip(np.floor(PAD + (np.einsum('ij,ij->i', rel, G['feu'][ff]) - G['fu0'][ff]) / S), 0, G['fw'][ff] - 1).astype(np.int64)
            ty = np.clip(np.floor(PAD + (np.einsum('ij,ij->i', rel, G['fev'][ff]) - G['fv0'][ff]) / S), 0, G['fh'][ff] - 1).astype(np.int64)
            si = G['amap'][(G['fy'][ff] + ty) * ATLAS_W + G['fx'][ff] + tx]
            val[wf] = np.where(si[:, None] >= 0, D[np.maximum(si, 0)], 0)
        if mv.any():
            vid = G['tvid'][p[mv]]; u = uu[h[mv]]; v = vv[h[mv]]
            val[mv] = D[vid[:, 0]] * (1 - u - v)[:, None] + D[vid[:, 1]] * u[:, None] + D[vid[:, 2]] * v[:, None]
        lit = wf | mv
        bnc[h[lit]] += alb[lit][:, None, :] * val[lit][:, :, None]
        skyb[h[lit]] += alb[lit] * 0.35
    return a, sky / R, skyb / R, bnc / R


def run_jobs(fn, N, chunk, label):
    import multiprocessing as mp
    jobs = [(a, min(N, a + chunk)) for a in range(0, N, chunk)]
    t0 = time.time(); res = []
    with mp.get_context('fork').Pool(os.cpu_count(), initializer=init_worker) as pool:
        for i, r in enumerate(pool.imap_unordered(fn, jobs)):
            res.append(r)
            if i % 10 == 0: print(f'  {label} {i + 1}/{len(jobs)} {time.time() - t0:.0f}s', flush=True)
    print(f'{label} terminé en {time.time() - t0:.0f}s', flush=True)
    return res


# ---------------------------------------------------------------- principal
def main(rmf, web1, out, wads, cstrike, S0=8.0, nrays=64):
    t0 = time.time()
    m, T, MT, groups, coll, faces, occ = collect(rmf, wads, cstrike)
    print('faces', len(faces), 'occulteurs', len(occ), f'{time.time() - t0:.0f}s')
    # sommets des modèles (dédoublonnés) -> échantillons par sommet
    vkey = {}; vP = []; vN = []; vF = []
    for key, g in sorted(groups.items()):
        if not g.get('model'): continue
        masked = MT[g['tex']].mode == 'RGBA'
        g['lm'] = []
        for p, q in zip(g['pos'], g['nrm']):
            hp = (p[0], -p[2], p[1]); hn = (q[0], -q[2], q[1])
            k = (round(hp[0], 1), round(hp[1], 1), round(hp[2], 1), round(hn[0], 2), round(hn[1], 2), round(hn[2], 2))
            if k not in vkey: vkey[k] = len(vP); vP.append(hp); vN.append(hn); vF.append(masked)
            g['lm'].append(vkey[k])
    nv = len(vP)
    charts = make_charts(faces, S0)
    vy, H = pack(charts, nv)
    print('atlas', ATLAS_W, 'x', H, 'sommets modèles', nv)
    if H > 4096: raise SystemExit('atlas trop grand : augmenter --luxel')
    # échantillons des luxels
    amap = np.full(ATLAS_W * H, -1, np.int64)
    LP, LN, LT, LB, LS = [], [], [], [], []
    ns = 0
    for f, c in zip(faces, charts):
        v, n = f['v'], f['n']
        eu, ev = c['eu'], c['ev']; o = v[0]
        poly = np.stack([(v - o) @ eu, (v - o) @ ev], 1)
        # orientation trigonométrique
        ar = np.sum(poly[:, 0] * np.roll(poly[:, 1], -1) - np.roll(poly[:, 0], -1) * poly[:, 1])
        if ar < 0: poly = poly[::-1]
        ou, ov = c['u0'] - o @ eu, c['v0'] - o @ ev
        ii, jj = np.meshgrid(np.arange(c['w']), np.arange(c['h']))
        q = np.stack([ou + (ii.ravel() - PAD + .5) * c['S'], ov + (jj.ravel() - PAD + .5) * c['S']], 1)
        # ramener dans le polygone (projection sur le bord le plus proche), puis un peu vers l'intérieur
        a_ = poly; b_ = np.roll(poly, -1, 0); e = b_ - a_
        cr = e[None, :, 0] * (q[:, None, 1] - a_[None, :, 1]) - e[None, :, 1] * (q[:, None, 0] - a_[None, :, 0])
        inside = (cr >= -1e-6).all(1)
        if not inside.all():
            qo = q[~inside]
            tt = np.clip(np.einsum('mkj,kj->mk', qo[:, None, :] - a_[None], e) / np.maximum((e * e).sum(1), 1e-9), 0, 1)
            cp = a_[None] + tt[..., None] * e[None]
            dd = ((cp - qo[:, None]) ** 2).sum(2)
            q[~inside] = cp[np.arange(len(qo)), dd.argmin(1)]
        cen = poly.mean(0); dc = cen - q; l = np.linalg.norm(dc, axis=1, keepdims=True)
        q = q + dc / np.maximum(l, 1e-9) * np.minimum(l, 0.75)
        P = o + q[:, :1] * eu + q[:, 1:] * ev
        LP.append(P); LN.append(np.repeat(n[None], len(P), 0)); LT.append(np.repeat(eu[None], len(P), 0)); LB.append(np.repeat(ev[None], len(P), 0))
        LS.append(np.full(len(P), c['S']))
        amap[(c['y'] + jj.ravel()) * ATLAS_W + c['x'] + ii.ravel()] = np.arange(ns, ns + len(P))
        ns += len(P)
    nl = ns
    vPa = np.array(vP, float).reshape(-1, 3); vNa = np.array(vN, float).reshape(-1, 3)
    vNa /= np.maximum(np.linalg.norm(vNa, axis=1, keepdims=True), 1e-9)
    vt, vb = basis(vNa) if nv else (np.zeros((0, 3)), np.zeros((0, 3)))
    G['P'] = np.concatenate(LP + [vPa]); G['N'] = np.concatenate(LN + [vNa])
    G['ta'] = np.concatenate(LT + [vt]); G['tb'] = np.concatenate(LB + [vb]); G['S'] = np.concatenate(LS + [np.full(nv, 2.0)])
    G['fol'] = np.concatenate([np.zeros(nl, bool), np.array(vF, bool)])
    vidx = np.arange(nl, nl + nv)
    for i in range(nv):
        amap[(vy + i // ATLAS_W) * ATLAS_W + i % ATLAS_W] = nl + i
    G['amap'] = amap
    print('échantillons', nl, '+', nv, f'{time.time() - t0:.0f}s')
    if DUMP:
        # scène pour Blender Cycles (cycles_bake.py) : groupes avec uv de lightmap, textures en PNG, bloqueurs invisibles
        os.makedirs(DUMP + '/tex', exist_ok=True)
        gl = []; arr = {}
        for gi, (key, g) in enumerate(sorted(groups.items())):
            pos = np.array(g['pos'], np.float32); hp = np.stack([pos[:, 0], -pos[:, 2], pos[:, 1]], 1)
            nr = np.array(g['nrm'], np.float32); hn = np.stack([nr[:, 0], -nr[:, 2], nr[:, 1]], 1)
            if g.get('model'):
                vi = np.array(g['lm']); lm = np.stack([(vi % ATLAS_W + .5) / ATLAS_W, (vy + vi // ATLAS_W + .5) / H], 1)
                arr['vid%d' % gi] = vi
            else:
                fid = np.array(g['lm'])
                eu = np.array([charts[f]['eu'] for f in fid]); ev = np.array([charts[f]['ev'] for f in fid])
                cc = np.array([[charts[f][k] for k in ('x', 'y', 'u0', 'v0', 'S')] for f in fid])
                lm = np.stack([(cc[:, 0] + PAD + ((hp * eu).sum(1) - cc[:, 2]) / cc[:, 4]) / ATLAS_W, (cc[:, 1] + PAD + ((hp * ev).sum(1) - cc[:, 3]) / cc[:, 4]) / H], 1)
            arr['pos%d' % gi] = hp; arr['nrm%d' % gi] = hn; arr['uv%d' % gi] = np.array(g['uv'], np.float32); arr['lm%d' % gi] = lm.astype(np.float32)
            tf = 'tex/t%d.png' % gi
            Image.fromarray(tex_rgba(g['tex'], T, MT)).save(DUMP + '/' + tf)
            gl.append(dict(key=key, tex=tf, opacity=g['opacity'], model=bool(g.get('model')), additive=bool(g.get('additive')),
                           masked=bool((tex_rgba(g['tex'], T, MT)[..., 3] < 128).any())))
        arr['block'] = np.array([t for t, k, tx, uv, fid in occ if k == 0 and tx is None], np.float32).reshape(-1, 3, 3)
        np.savez(DUMP + '/scene.npz', **arr)
        json.dump(dict(groups=gl, W=ATLAS_W, H=H, vy=vy, nv=nv, nl=nl), open(DUMP + '/scene.json', 'w'))
        np.save(DUMP + '/amap.npy', amap)
        cidd = np.full(ATLAS_W * H, -1, np.int32)
        for i, c in enumerate(charts):
            jj, ii = np.meshgrid(np.arange(c['h']), np.arange(c['w']), indexing='ij')
            cidd[(c['y'] + jj.ravel()) * ATLAS_W + c['x'] + ii.ravel()] = i
        np.save(DUMP + '/cid.npy', cidd)
        print('scène Blender enregistrée', DUMP); return
    # occulteurs
    tri = []; kind = []; uvs = []; tfid = []; texn = []
    for t, k, tx, uv, fid in occ:
        tri.append(t); kind.append(k); uvs.append(uv or [(0, 0)] * 3); tfid.append(fid); texn.append(tx)
    ntw = len(tri); tvid = [(-1, -1, -1)] * ntw
    for key, g in sorted(groups.items()):
        if not g.get('model'): continue
        occl = not g.get('additive') and g['opacity'] >= 1
        for i in range(0, len(g['pos']), 3):
            if not occl: continue
            tri.append([(p[0], -p[2], p[1]) for p in g['pos'][i:i + 3]]); kind.append(0); uvs.append(g['uv'][i:i + 3])
            tfid.append(-1); texn.append(g['tex']); tvid.append(tuple(nl + x for x in g['lm'][i:i + 3]))
    G['tri'] = np.array(tri, np.float32); G['kind'] = np.array(kind, np.int8); G['uv'] = np.array(uvs, np.float32)
    G['tfid'] = np.array(tfid, np.int64); G['tvid'] = np.array(tvid, np.int64)
    # couleurs moyennes et masques alpha des textures
    alb = {}; masks = {}; malpha = []; moff = []; mw = []; mh = []
    for tx in sorted({x for x in texn if x}):
        im = tex_rgba(tx, T, MT); a = im[..., 3] > 127
        col = srgb2lin(im[..., :3][a].reshape(-1, 3).astype(float)).mean(0) if a.any() else np.array([.3, .3, .3])
        alb[tx] = np.clip(col, 0, 0.85)
        if not a.all():
            masks[tx] = len(mw); moff.append(sum(len(x) for x in malpha)); mw.append(im.shape[1]); mh.append(im.shape[0]); malpha.append(a.ravel())
    G['alb'] = np.array([alb[x] if x else (0, 0, 0) for x in texn], np.float32)
    G['mask'] = np.array([masks.get(x, -1) if x else -1 for x in texn], np.int64)
    G['malpha'] = np.concatenate(malpha) if malpha else np.zeros(1, bool)
    G['moff'] = np.array(moff or [0], np.int64); G['mw'] = np.array(mw or [1], np.int64); G['mh'] = np.array(mh or [1], np.int64)
    G['fn'] = np.array([f['n'] for f in faces]); G['fo'] = np.array([f['v'][0] for f in faces])
    for k in ('eu', 'ev'): G['f' + k] = np.array([c[k] for c in charts])
    G['fu0'] = np.array([c['u0'] - f['v'][0] @ c['eu'] for f, c in zip(faces, charts)])
    G['fv0'] = np.array([c['v0'] - f['v'][0] @ c['ev'] for f, c in zip(faces, charts)])
    for k in ('S', 'w', 'h', 'x', 'y'): G['f' + k] = np.array([c[k] for c in charts])
    G['suns'] = [sun_at(h) for h in HOURS]; G['nrays'] = nrays
    print('triangles', len(tri), 'masques', len(mw), f'{time.time() - t0:.0f}s', flush=True)
    N = len(G['P'])
    direct = np.zeros((N, len(HOURS)), np.float32)
    for a, d in run_jobs(job_direct, N, 20000, 'soleil'): direct[a:a + len(d)] = d
    G['direct'] = direct
    if SCORE:
        # bords d'ombre par face : écart max de lumière directe entre luxels d'une même face, sur toutes les heures
        sc = np.zeros(len(faces)); sun = np.zeros(len(faces))
        for i, c in enumerate(charts):
            jj, ii = np.meshgrid(np.arange(c['h']), np.arange(c['w']), indexing='ij')
            si = amap[(c['y'] + jj.ravel()) * ATLAS_W + c['x'] + ii.ravel()]
            d = direct[si[si >= 0]]
            if len(d): sc[i] = (d.max(0) - d.min(0)).max(); sun[i] = d.max()
        area = np.array([np.linalg.norm(np.cross(f['v'][1:-1] - f['v'][0], f['v'][2:] - f['v'][0]), axis=1).sum() / 2 for f in faces])
        np.savez(SCORE, score=sc, sun=sun, area=area)
        print('scores enregistrés', SCORE); return
    sky = np.zeros(N, np.float32); skyb = np.zeros((N, 3), np.float32); bnc = np.zeros((N, len(HOURS), 3), np.float32)
    for a, s, sb, bb in run_jobs(job_gather, N, 10000, 'ciel+rebond'):
        sky[a:a + len(s)] = s; skyb[a:a + len(s)] = sb; bnc[a:a + len(s)] = bb
    np.savez_compressed('/tmp/bake_raw.npz', direct=direct, sky=sky, skyb=skyb, bnc=bnc)
    # lissage du bruit (ciel, rebond) à l'intérieur de chaque face
    cid = np.full(ATLAS_W * H, -1, np.int64)
    for i, c in enumerate(charts):
        jj, ii = np.meshgrid(np.arange(c['h']), np.arange(c['w']), indexing='ij')
        cid[(c['y'] + jj.ravel()) * ATLAS_W + c['x'] + ii.ravel()] = i
    cid = cid.reshape(H, ATLAS_W); am = amap.reshape(H, ATLAS_W)

    def blur(vals, passes=2):
        # vals : (N, C) par échantillon -> lissé pour les luxels uniquement
        C = vals.shape[1]; img = np.zeros((H, ATLAS_W, C), np.float32); ok = (am >= 0) & (am < nl)
        img[ok] = vals[am[ok]]
        for _ in range(passes):
            acc = img.copy(); wsum = ok.astype(np.float32)
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if dx == 0 and dy == 0: continue
                    sh = np.roll(np.roll(img, dy, 0), dx, 1); sc = np.roll(np.roll(cid, dy, 0), dx, 1)
                    same = (sc == cid) & ok
                    acc += sh * same[..., None]; wsum += same
            img = acc / np.maximum(wsum, 1)[..., None]
        outv = vals.copy(); outv[am[ok]] = img[ok]; return outv
    sky = blur(sky[:, None])[:, 0]; skyb = blur(skyb)
    bnc = blur(bnc.reshape(N, -1)).reshape(N, len(HOURS), 3)
    # composition par heure -> JPEG (valeur / 2, sRGB)
    os.makedirs(out + '/tex', exist_ok=True)
    for f in os.listdir(out + '/tex'):
        if f.startswith('lm_'): os.remove(out + '/tex/' + f)
    keys = []
    for k, h in enumerate(HOURS):
        L, el = G['suns'][k]; deg = math.degrees(el)
        high = smooth(2, 35, deg)
        sunc = (np.array([1.0, .62, .36]) * (1 - high) + np.array([1.0, .95, .88]) * high) * 1.35 * smooth(-1, 8, deg)
        skyc = (np.array([.50, .44, .55]) * (1 - smooth(0, 20, deg)) + np.array([.50, .54, .62]) * smooth(0, 20, deg)) * (0.22 + 0.78 * smooth(-6, 15, deg))
        # deux images par heure : directe (soleil, niveaux de gris, codée en racine) et indirecte (ciel + rebonds, couleur)
        # -> le jeu peut doser chacune séparément ; la couleur du soleil est appliquée dans le jeu
        ind = sunc * bnc[:, k] + skyc * sky[:, None] + skyc * skyb + 0.025
        ok = amap >= 0
        dimg = np.zeros(H * ATLAS_W, np.float32); dimg[ok] = direct[amap[ok], k]
        iimg = np.zeros((H * ATLAS_W, 3), np.float32); iimg[ok] = ind[amap[ok]]
        fd = 'tex/lm_d%02d.jpg' % k; fi = 'tex/lm_i%02d.jpg' % k
        Image.fromarray((np.sqrt(np.clip(dimg, 0, 1)) * 255 + .5).astype(np.uint8).reshape(H, ATLAS_W), 'L').save(out + '/' + fd, quality=90)
        Image.fromarray((lin2srgb(iimg / 2) * 255 + .5).astype(np.uint8).reshape(H, ATLAS_W, 3)).save(out + '/' + fi, quality=88, subsampling=0)
        keys.append(dict(h=h, direct=fd, indirect=fi, sunColor=[float(x) for x in sunc], sun=[float(x) for x in L], el=deg))
        print(h, f'{os.path.getsize(out + "/" + fd) / 1e6:.2f} + {os.path.getsize(out + "/" + fi) / 1e6:.2f} Mo', flush=True)
    # coordonnées de lightmap par sommet
    lmuv = {}
    for key, g in groups.items():
        uv = []
        if g.get('model'):
            for vi in g['lm']:
                uv.append(((vi % ATLAS_W + .5) / ATLAS_W, (vy + vi // ATLAS_W + .5) / H))
        else:
            for p, fid in zip(g['pos'], g['lm']):
                c = charts[fid]; hp = np.array((p[0], -p[2], p[1]))
                u = c['x'] + PAD + (hp @ c['eu'] - c['u0']) / c['S']; v = c['y'] + PAD + (hp @ c['ev'] - c['v0']) / c['S']
                uv.append((u / ATLAS_W, v / H))
        lmuv[key] = uv
    # binaire : comme v1 + lmuv (f32×2) par sommet
    buf = bytearray(); meta_groups = []
    for key, g in sorted(groups.items()):
        n = len(g['pos']); o = len(buf)
        buf += struct.pack('<%df' % (3 * n), *[x for p in g['pos'] for x in p])
        buf += struct.pack('<%df' % (2 * n), *[x for p in g['uv'] for x in p])
        buf += struct.pack('<%db' % (4 * n), *[x for q in g['nrm'] for x in (round(q[0] * 127), round(q[1] * 127), round(q[2] * 127), 0)])
        buf += struct.pack('<%df' % (2 * n), *[x for p in lmuv[key] for x in p])
        meta_groups.append(dict(tex=g['tex'], opacity=g['opacity'], offset=o, count=n, model=g.get('model', False), additive=g.get('additive', False)))
        if g.get('lod'): meta_groups[-1].update(lod=g['lod'], runs=g['runs'])
    co = len(buf); np_ = sum(len(p) for _, _, p in coll)
    for mn, mx, pl in coll: buf += struct.pack('<6fi', *mn, *mx, len(pl))
    po = len(buf)
    for mn, mx, pl in coll:
        for n_, d_ in pl: buf += struct.pack('<4f', *n_, d_)
    open(out + '/map.txt', 'wb').write(base64.b64encode(bytes(buf)))
    m1 = json.load(open(web1 + '/map.json'))
    for f in os.listdir(web1 + '/tex'):
        if not f.startswith('lm_'): shutil.copy(web1 + '/tex/' + f, out + '/tex/' + f)
    m1.update(groups=meta_groups, collision=dict(offset=co, count=len(coll), planeOffset=po, planes=np_),
              lightmap=dict(w=ATLAS_W, h=H, doy=DOY, scale=2.0, keys=keys))
    json.dump(m1, open(out + '/map.json', 'w'))
    print('fini', f'{time.time() - t0:.0f}s')


if __name__ == '__main__':
    a = sys.argv[1:]; cs = None; S0 = 8.0; nr = 64; SCORE = None; DUMP = None
    if '--dump' in a: i = a.index('--dump'); DUMP = a[i + 1]; del a[i:i + 2]
    if '--score' in a: i = a.index('--score'); SCORE = a[i + 1]; del a[i:i + 2]
    if '--sizes' in a: i = a.index('--sizes'); SIZES = np.load(a[i + 1]); del a[i:i + 2]
    if '--width' in a: i = a.index('--width'); ATLAS_W = int(a[i + 1]); del a[i:i + 2]
    if '--cstrike' in a: i = a.index('--cstrike'); cs = a[i + 1]; del a[i:i + 2]
    if '--luxel' in a: i = a.index('--luxel'); S0 = float(a[i + 1]); del a[i:i + 2]
    if '--rays' in a: i = a.index('--rays'); nr = int(a[i + 1]); del a[i:i + 2]
    main(a[0], a[1], a[2], a[3:], cs, S0, nr)
