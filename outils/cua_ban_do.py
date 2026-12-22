"""v29 (anh LE) : đục lỗ tường ở chỗ có cửa sổ, cửa ra vào (trước đây chỉ là hình vẽ trên tường), làm bên trong các phòng, chọn góc mở từng cánh.
Được cua_anh_sang.py gọi. tinh(m, T) đọc bản đồ .rmf đã phân tích và trả về :
  mat  : các mặt tường, sàn, trần mới (đa giác, texture, lỗ)      o   : các ô cửa (vị trí, loại, góc mở)
  bo   : khối va chạm cũ phải bỏ                                    them: khối va chạm mới
Đơn vị Hammer, Z lên trên."""
import json, random
import numpy as np
from cua_mo_hinh import LOAI

UP = np.array([0, 0, 1.])
VE = {'TUONGLOPX4C': (512, (58, 188), (337, 443)), 'TUONGLOPX3C': (384, (37, 168), (231, 337))}   # cửa vẽ sẵn trong texture : bề rộng, cửa sổ, cửa ra vào (px)
CUA_TEX = {'CUASOSAU', 'CUASOTRANG2', 'CUASOLOP6O_02', 'CUASOLOP6O_03', 'CUALOP01'}
GIU_LAI = [289, 290, 356, 379]           # ô cửa đổ nát của đường bí mật : để nguyên
# Anh LE (22/12) : cửa cả trường cùng cỡ. Rộng × cao (đơn vị Hammer), theo LOAI của cua_mo_hinh.py. BE = bậu cửa sổ cao hơn sàn : đỉnh cửa sổ ngang đỉnh cửa ra vào.
CO = {k: (L['w'] * 39.37, L['h'] * 39.37) for k, L in LOAI.items()}; BE = CO['D'][1] - CO['S'][1]
XANH = 'TUONGHANHLANG3D'
TR = {k: L['tr'] / L['h'] for k, L in LOAI.items()}


def an(tex, v, giu):
    """Tam giác cũ của bản đồ có bị giấu không."""
    if tex in VE: return True
    if tex not in CUA_TEX: return False
    v = np.asarray(v); return not any((v >= lo - .1).all() and (v <= hi + .1).all() for lo, hi in giu)


def hop(b):
    a = np.array([v for f in b['faces'] for v in f['verts']]); return a.min(0), a.max(0)


def anh_xa(f, w, h):
    ua, va = np.array(f['ua']), np.array(f['va']); us, vs = f['usc'] or 1, f['vsc'] or 1
    return lambda p: np.stack([(p @ ua / us + f['us']) / w, (p @ va / vs + f['vs']) / h], -1)


def ngoai(f, c):
    v = np.array(f['verts'], float); n = np.cross(v[1] - v[0], v[2] - v[0]); n /= np.linalg.norm(n); return n if n @ (v[0] - c) > 0 else -n


class BanDo:
    def __init__(s): s.mat, s.o, s.them, s.bo, s.phong = [], [], [], set(), []

    def tuong(s, n, d, s0, s1, z0, z1, tex, uv, lo=(), ben=None):
        """Mặt tường đứng : pháp tuyến n (phía nhìn thấy), n·p = d, chạy theo eu = UP × n."""
        eu = np.cross(UP, n); P = lambda a, z: n * d + eu * a + UP * z; lo = [h for h in lo if h[0] < s1 and h[1] > s0 and h[2] < z1 and h[3] > z0]
        xs = sorted({s0, s1, *(min(max(h[k], s0), s1) for h in lo for k in (0, 1))}); zs = sorted({z0, z1, *(min(max(h[k], z0), z1) for h in lo for k in (2, 3))})
        o = [[P(a, z), P(b, z), P(b, e), P(a, e)] for a, b in zip(xs, xs[1:]) for z, e in zip(zs, zs[1:])
             if b - a > .01 and e - z > .01 and not any(h[0] - .01 <= a and b <= h[1] + .01 and h[2] - .01 <= z and e <= h[3] + .01 for h in lo)]
        if o: s.mat.append(dict(v=np.array([P(s0, z0), P(s1, z0), P(s1, z1), P(s0, z1)]), n=np.array(n, float), tex=tex, uv=uv, o=[np.array(q) for q in o]))

    def phang(s, poly, z, len_, tex, tl=.5):
        """Sàn (len_ = True) hoặc trần, đa giác lồi hay lõm."""
        v = np.array([[*p, z] for p in poly], float)
        if not len_: v = v[::-1]
        s.mat.append(dict(v=v, n=UP if len_ else -UP, tex=tex, uv=lambda p: p[..., :2] / tl / np.array([256, 256]), o=None))

    def khoi(s, n, d0, d1, s0, s1, z0, z1):
        """Khối va chạm hộp, mặt trước/sau n·p = d1 / d0."""
        eu = np.cross(UP, n); c = [n * d + eu * a + UP * z for d in (d0, d1) for a in (s0, s1) for z in (z0, z1)]
        s.loi([(n, d1), (-n, -d0), (eu, s1), (-eu, -s0), (UP, z1), (-UP, -z0)], c)

    def loi(s, pl, c):
        c = np.array(c); mn, mx = c.min(0), c.max(0); pl = [(np.array(n, float), float(d)) for n, d in pl]
        for k in range(3):
            e = np.eye(3)[k]; pl += [(e, mx[k]), (-e, -mn[k])]
        s.them.append((mn.tolist(), mx.tolist(), [[*map(float, n), d] for n, d in pl]))

    def o_cua(s, loai, n, d, s0, s1, z0, z1, day=8, khoa=False, gioi=None, sau=False, ten=''):
        s.o.append(dict(loai=loai, n=np.array(n, float), d=d, s0=s0, s1=s1, z0=z0, z1=z1, day=day, khoa=khoa, gioi=gioi or (s0 - 40, s1 + 40), sau=sau, phong=None, ten=ten))

    def them_phong(s, ten, poly, z0, z1, san='GACHHOA04C', shell=True, day=8, duoi=8, tren=8, trong=XANH):
        """Phòng : đa giác bên trong (ngược chiều kim đồng hồ), sàn z0, trần z1."""
        s.phong.append(dict(ten=ten, poly=[np.array(p, float) for p in poly], z0=z0, z1=z1, san=san, shell=shell, day=day, duoi=duoi, tren=tren, trong=trong))


def chu_nhat(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def thut(poly, t):
    """Đa giác lồi ngược chiều kim đồng hồ, lùi vào t."""
    k = len(poly); L = []
    for i in range(k):
        a, b = np.array(poly[i], float), np.array(poly[(i + 1) % k], float); e = (b - a) / np.linalg.norm(b - a); n = np.array([e[1], -e[0]]); L.append((n, n @ a - t))
    return [tuple(np.linalg.solve(np.array([L[i - 1][0], L[i][0]]), [L[i - 1][1], L[i][1]])) for i in range(k)]


def chan_khoi(b):
    """Đáy đa giác của một khối lăng trụ đứng."""
    p = np.unique(np.round([v[:2] for f in b['faces'] for v in f['verts']], 2), axis=0); c = p.mean(0); return [tuple(x) for x in p[np.argsort(np.arctan2(*(p - c).T[::-1]))]]


def tam_giac(poly):
    """Cắt tai : đa giác → tam giác (chỉ số)."""
    ix = list(range(len(poly))); out = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(ix) > 3:
        for k in range(len(ix)):
            i, j, l = ix[k - 1], ix[k], ix[(k + 1) % len(ix)]; a, b, c = poly[i], poly[j], poly[l]
            if cr(a, b, c) <= 1e-6: continue
            if any(cr(a, b, poly[q]) >= 0 and cr(b, c, poly[q]) >= 0 and cr(c, a, poly[q]) >= 0 for q in ix if q not in (i, j, l)): continue
            out.append((i, j, l)); ix.pop(k); break
        else: raise ValueError('đa giác')
    return out + [tuple(ix)]


# ---------- góc mở : mỗi lớp một kiểu ----------
# Anh LE : cánh không được vướng lối đi, nên cánh nào cũng gần như khép (≤ 15°) hoặc áp sát tường (≥ 163°) ; lấn ra lối đi tối đa VUONG.
VUONG = 9.                               # đơn vị Hammer (23 cm)
KIEU_SO = [(178, 0, 178, 0), (0, 0, 0, 0), (178, 0, 0, 0), (0, 176, 0, 176), (0, 0, 176, 0), (172, 4, 10, 0), (0, 14, 0, 0), (0, 174, 178, 0), (12, 0, 176, 0), (178, 0, 0, 176), (8, 0, 0, 12), (168, 6, 172, 0), (0, 176, 0, 0)]
KIEU_CUA = [(178, 176), (0, 0), (170, 178), (0, 176), (176, 166), (12, 0), (165, 172), (178, 0), (10, 174), (174, 168), (0, 14), (172, 8)]
KIEU_HE = [(0, 0, 0, 0), (0, 12, 0, 0), (0, 0, 8, 0), (15, 0, 0, 0), (0, 0, 0, 14), (0, 10, 0, 10), (0, 0, 0, 0)]
KIEU_6 = [(0, 0, 176, 0, 0, 176), (0, 0, 0, 0, 0, 176), (0, 0, 14, 0, 0, 0), (0, 0, 176, 0, 0, 0), (0, 0, 0, 0, 0, 0)]      # hội trường : 6 cánh, mỗi bên 3
KIEU_HEP = [(0, 0), (178, 0), (14, 0), (0, 176)]
MAU = {'bac': 'nau', 'tay': 'nau', 'sau': 'nau', 'hoitruong': 'nau'}      # tòa nhà dài 3 tầng và hội trường : nâu cánh gián ; các tòa thấp khác : trắng sữa


def do_vuon(goc, w, n):
    """Cánh mở lấn ra ngoài mép ô cửa bao nhiêu, mỗi bên."""
    r = []
    for a in (goc[:len(goc) // 2], goc[len(goc) // 2:]):
        t = x = m = 0.
        for g in a: t += g; x += np.cos(np.radians(t)) * w / n; m = min(m, x)
        r.append(-m)
    return r


def lan_ra(goc, w, n):
    """Cánh nhô ra khỏi mặt tường nhiều nhất bao nhiêu."""
    r = 0.
    for a in (goc[:len(goc) // 2], goc[len(goc) // 2:]):
        t = z = 0.
        for g in a: t += g; z += np.sin(np.radians(t)) * w / n; r = max(r, abs(z))
    return r


def chon_goc(B):
    rnd = random.Random(214); dung = []; dem = {}
    for k, o in enumerate(sorted(B.o, key=lambda o: (str(o['sau'] or ''), o['loai'] == 'D', o['ten'], o['z0'], o['s0']))):
        cua = o['loai'] == 'D'; n = 2 if cua or o['loai'] == 'N' else 6 if o['loai'] == 'H' else 4; w = o['s1'] - o['s0']
        ds = (KIEU_CUA if cua else KIEU_HE if o['sau'] == 'mai' else KIEU_SO)[:]; rnd.shuffle(ds); ds.sort(key=lambda g: dem.get(g, 0))
        if o['khoa'] and cua: ds = [(0, 0), (6, 0), (0, 0), (0, 9)]; rnd.shuffle(ds)
        if n == 2 and not cua: ds = KIEU_HEP[:]; rnd.shuffle(ds)
        if n == 6: ds = KIEU_6[:]; rnd.shuffle(ds); ds.sort(key=lambda g: dem.get(g, 0))
        khoa = tuple(np.round(o['n'], 2)) + (round(o['d']),)
        def vuong(g):   # chạm tường bên, cánh khác, hoặc che ô cửa bên cạnh
            a, b = do_vuon(g, w, n); lo, hi = o['s0'] - a, o['s1'] + b
            if (a > 2 and lo < o['gioi'][0] + 1) or (b > 2 and hi > o['gioi'][1] - 1): return True
            if any(q[0] == khoa and q[1] < hi + 1 and q[2] > lo - 1 and q[3] < o['z1'] and q[4] > o['z0'] for q in dung): return True
            return any(q is not o and tuple(np.round(q['n'], 2)) + (round(q['d']),) == khoa and q['z0'] < o['z1'] and q['z1'] > o['z0'] and ((a > 2 and q['s1'] <= o['s0'] + 1 and q['s1'] > lo - 3) or (b > 2 and q['s0'] >= o['s1'] - 1 and q['s0'] < hi + 3)) for q in B.o)
        for g in ds + [(0,) * n]:
            assert lan_ra(g, w, n) <= VUONG, (g, w)
            if vuong(g): continue
            break
        o['goc'] = list(g); o['mau'] = MAU.get(o['ten'].rstrip('123'), 'trang'); dem[g] = dem.get(g, 0) + 1; a, b = do_vuon(g, w, n); dung.append((khoa, o['s0'] - a, o['s1'] + b, o['z0'], o['z1']))


def chon_mo(B):
    """Góc khi mở hết (phím E) : áp vào tường nếu đủ chỗ, không thì cửa sổ gập đôi, cửa ra vào mở vuông góc."""
    for o in B.o:
        n = len(o['goc']); m = n // 2; w = o['s1'] - o['s0']; mo = []
        if n == 6: o['mo'] = [0, 0, 176] * 2; continue      # cánh trong cùng gập vào cánh giữa
        for ben in (0, 1):
            g = (176, 0)[:m] if m == 2 else (176,); a = do_vuon(g + (0,) * m, w, n)[0]; mep = o['s1'] + a if ben else o['s0'] - a
            hep = mep > o['gioi'][1] - 1 if ben else mep < o['gioi'][0] + 1
            for q in B.o:   # ô cửa bên cạnh, trên cùng bức tường
                if q is o or abs(q['d'] - o['d']) > 1 or q['n'] @ o['n'] < .999 or q['z0'] >= o['z1'] or q['z1'] <= o['z0']: continue
                hep |= (o['s1'] - 1 <= q['s0'] < mep + 1) if ben else (mep - 1 < q['s1'] <= o['s0'] + 1)
            mo += (0, 176) if hep and m == 2 else (92,) if hep and o['loai'] == 'D' else (0,) if hep else g
        o['mo'] = mo


# ---------- bản đồ trường ----------
def tinh(m, T):
    B = BanDo(); BR = m['brushes']; F = lambda i, k: BR[i]['faces'][k]; dim = lambda t: T[t.upper()][:2]
    N, S_, E_, W_ = np.array([0, 1., 0]), np.array([0, -1., 0]), np.array([1., 0, 0]), np.array([-1., 0, 0])

    # 1. tường có cửa vẽ sẵn → tường trơn có lỗ ; cửa đặt đúng chỗ hình vẽ
    def tuong_ve(ds, day=8, khoa=False, gioi=None, trong=None, ten=''):
        f = F(*ds[0]); tex = f['tex'].upper(); W, so, cua = VE[tex]; V = np.array([v for d in ds for v in F(*d)['verts']], float); n = ngoai(f, np.mean([v for g in BR[ds[0][0]]['faces'] for v in g['verts']], 0))
        n = np.round(n, 9); eu = np.cross(UP, n); d = float(V[0] @ n); s = V @ eu; s0, s1, z0, z1 = s.min(), s.max(), V[:, 2].min(), V[:, 2].max()
        ua = np.array(f['ua']); a = eu @ ua / f['usc']; b = (n * d) @ ua / f['usc'] + f['us']; vz = f['va'][2] / f['vsc']; lo = []
        for k in range(-20, 21):
            for fl in range(-6, 6):
                zs = lambda v: (v + 288 * fl - f['vs']) / vz
                for (p, q), vt, vd, loai in ((so, 88, 215, 'S'), (cua, 88, 288, 'D')):
                    x0, x1 = sorted(((p + W * k - b) / a, (q + W * k - b) / a)); zt, zd = zs(vt), zs(vd)
                    if x0 < s0 - .5 or x1 > s1 + .5 or zd < z0 - 1 or zt > z1 + .5: continue
                    if zd < 60: continue
                    c = (x0 + x1) / 2; x0, x1 = c - CO[loai][0] / 2, c + CO[loai][0] / 2
                    zd = 64 + 144 * round((zd - 64) / 144) if loai == 'D' else zd; zt = zd + CO[loai][1]; lo.append((x0, x1, zd, zt)); B.o_cua(loai, n, d, x0, x1, zd, zt, day, khoa, gioi or (s0, s1), ten=ten)
        w, h = dim(XANH); g = dict(f); B.tuong(n, d, s0, s1, z0, z1, XANH, anh_xa(g, w, h), lo)
        if trong:   # mặt trong đã có sẵn (tường đổ nát của đường bí mật) : đục cùng những lỗ đó
            for i in trong:
                fi = next(x for x in BR[i]['faces'] if x['tex'].upper() == 'CUWLLU' and abs(ngoai(x, hop(BR[i])[0] + 1) @ N) > .9 and min(v[1] for v in x['verts']) > 1220); an_mat.append((i, BR[i]['faces'].index(fi)))
                vi = np.array(fi['verts'], float); w, h = dim('CUWLLU'); B.tuong(N, 1224., -vi[:, 0].max(), -vi[:, 0].min(), z0, z1, 'CUWLLU', anh_xa(fi, w, h), [(-q, -p, a_, b_) for p, q, a_, b_ in lo])
        if not khoa:
            for i, _ in ds: B.bo.add(i)
            cua_ = [(p, q, a_, a_ + (b_ - a_) * (1 - TR['D'])) for p, q, a_, b_ in lo if b_ - a_ > 80]; xs = sorted({s0, s1, *(x for c in cua_ for x in c[:2])})
            for p, q in zip(xs, xs[1:]):
                z = z0
                for c in sorted((c for c in cua_ if c[0] <= p + .01 and q <= c[1] + .01), key=lambda c: c[2]):
                    if c[2] > z + .1: B.khoi(n, d - day, d, p, q, z, c[2])
                    z = c[3]
                if z1 > z + .1: B.khoi(n, d - day, d, p, q, z, z1)
    an_mat = []; TAY, DONG = (-1272, 312), (448, 960)
    for i, t in ((299, 1), (301, 1), (430, 3), (433, 3)): tuong_ve([(i, 0)], gioi=TAY, ten=f'bac{t}')
    for i in (336, 342): tuong_ve([(i, 0)], gioi=TAY, trong=[i], ten='bac2')
    for i, t in ((436, 1), (437, 1), (438, 2), (439, 2), (440, 3)): tuong_ve([(i, 0)], gioi=(448, 940), ten=f'bac{t}')
    tuong_ve([(29, 4)], ten='sanh2'); tuong_ve([(85, 4)], ten='sanh1'); tuong_ve([(98, 4)], ten='sanh1'); tuong_ve([(86, 4)], ten='sanh2'); tuong_ve([(86, 3)], ten='sanh2')
    tuong_ve([(87, 4)], khoa=True, ten='sanh1'); tuong_ve([(591, 3), (592, 3), (87, 3)], khoa=True, ten='sanh1')
    tuong_ve([(101, 5)], ten='tay'); tuong_ve([(196, 5)], ten='tay')

    # 2. cửa cũ là khối riêng lấp trong lỗ có sẵn
    def lo_co_san(i, n, loai=None, chia=1, day=8, khoa=True, gioi=None, sau=False, ten='', **k):
        mn, mx = hop(BR[i]); eu = np.cross(UP, n); a, b = sorted((mn @ eu, mx @ eu)); d = max(mn @ n, mx @ n); h = mx[2] - mn[2]
        an_mat.extend((i, k) for k, f in enumerate(BR[i]['faces']) if f['tex'].upper() not in CUA_TEX and f['tex'].upper() != 'NULL')   # mặt trong của khối cửa cũ
        dat_co(loai or 'S', n, d, a, b, mn[2], mx[2], chia, day, khoa, gioi, sau, ten)
    va = []      # lỗ cũ lớn hơn cửa : xây thêm tường quanh cửa
    def dat_co(loai, n, d, a, b, z0, z1, chia, day, khoa, gioi, sau, ten):
        w, h = CO[loai]; c = (a + b) / 2 - w * chia / 2; san = max(z for z in (48, 64, 208, 352) if z <= z0 + .1); h = min(h, z1 - z0); z = z0 if loai == 'D' else min(max(z0, san + BE), z1 - h); k0 = len(B.o)
        for j in range(chia): B.o_cua(loai, n, d, c + w * j, c + w * (j + 1), z, z + h, day, khoa, gioi, sau, ten)
        va.append((n, d, a, b, z0, z1, B.o[k0:]))
    sau = [i for i, b in enumerate(BR) if i not in GIU_LAI and any(f['tex'].upper() in ('CUASOSAU', 'CUASOTRANG2') for f in b['faces']) and abs(hop(b)[1][1] - 1440) < .1]
    for i in sau: z = hop(BR[i])[0][2]; lo_co_san(i, N, 'S', gioi=(-312, 1272) if hop(BR[i])[0][0] < 400 else (-960, -448), sau='mai' if z < 200 and hop(BR[i])[0][0] < 400 else 'sau', ten=f'sau{int(z // 144) + 1}')
    lo_co_san(339, S_, 'S', gioi=(75, 205), ten='bac2'); lo_co_san(424, S_, 'S', gioi=TAY, ten='bac3')           # lớp học có thật (tầng 3) và phòng đổ nát (tầng 2)
    w, h = dim(XANH); f419 = next(f for f in BR[419]['faces'] if f['tex'].upper() == XANH and max(v[1] for v in f['verts']) < 1217)
    for x0, x1 in ((208, 232), (280, 304)): B.tuong(S_, -1216., x0, x1, 352, 440, XANH, anh_xa(f419, w, h))
    dat_co('D', S_, -1216., 232, 280, 352, 456, 1, 8, False, TAY, False, 'bac3')
    for i in (235, 237, 238): lo_co_san(i, W_, 'H', 1, 16, ten='hoitruong')
    lo_co_san(240, E_, 'H', 1, 16, ten='hoitruong'); lo_co_san(249, N, 'H', 1, 16, ten='hoitruong')
    for i in (239, 241): lo_co_san(i, E_, 'D', 2, 16, khoa=False, gioi=(320, 832), ten='hoitruong'); B.bo.add(i)
    for i in (262, 264, 266): lo_co_san(i, N, 'D', ten='truoc1')
    for i in (273, 275, 278): lo_co_san(i, N, 'S', gioi=(-1080, -712), ten='truoc2')
    for i in (538, 581): lo_co_san(i, E_, 'N', gioi=(8, 144), ten='truoc2')

    # 3. bên trong các phòng (trước đây rỗng)
    P = B.them_phong; X = [-1272, -1088, -1080, -896, -888, -700, -692, -448, -440, -192, -184, 64, 72, 312]
    for t, z in ((1, 64), (3, 352)):
        for k in range(7 if t == 1 else 6): P(f'bac{t}', chu_nhat(X[2 * k], 1224, X[2 * k + 1], 1432), z, z + 136 if t == 1 else 496)
    P('bac2', chu_nhat(-440, 1328, 64, 1432), 208, 344, shell=False)
    for t, z, z1 in ((1, 64, 200), (2, 208, 344), (3, 352, 496)): P(f'bac{t}', chu_nhat(456, 1224, 700, 1432), z, z1); P(f'bac{t}', chu_nhat(708, 1224, 960 if t == 3 else 888, 1432), z, z1)
    P('sanh1', chu_nhat(-360, 16, -120, 168), 64, 200); P('sanh2', chu_nhat(-424, 16, -120, 184), 208, 336)
    P('sanh1', chu_nhat(-112, 16, 312, 224), 64, 200); P('sanh2', chu_nhat(-112, 16, 456, 232), 208, 336)
    P('sanh1', [(320, 116), (404, 116), (404, 16), (456, 16), (456, 160), (320, 160)], 64, 200, shell=False)
    for i, d in ((101, -24), (196, 0)):
        p = thut(chan_khoi(BR[i]), 8); top = hop(BR[i])[1][2]
        for z, z1 in ((64, 200), (208, 344), (352, 496)): P('tay', p, z, z1, duoi=z - d if z == 64 else 8, tren=top - 496 if z == 352 else 8)
    for i in (29, 85, 86, 98, 101, 196): B.bo.add(i)
    P('hoitruong', chu_nhat(16, 336, 304, 816), 64, 200, shell=False); B.bo.add(3321)
    B.khoi(N, 320, 832, -320, 0, 56, 64)
    P('truoc1', chu_nhat(712, 8, 1080, 136), 48, 144, shell=False)

    chon_goc(B); chon_mo(B); wt, ht = dim(XANH)
    # 4. mặt trong của phòng, má tường quanh ô cửa, vỏ va chạm
    for r, p in enumerate(B.phong):
        k = len(p['poly']); p['id'] = r
        for i in range(k):
            a, b = p['poly'][i], p['poly'][(i + 1) % k]; e = (b - a) / np.linalg.norm(b - a); n = np.array([e[1], -e[0], 0.]); eu = np.cross(UP, n); d = float(a @ n[:2]); t0, t1 = sorted((float(a @ eu[:2]), float(b @ eu[:2]))); lo = []
            for o in B.o:
                if o['n'] @ n > .999 and 0 < o['d'] - d < 21 and o['s0'] > t0 - 1 and o['s1'] < t1 + 1 and o['z0'] > p['z0'] - 1 and o['z1'] < p['z1'] + 1: lo.append(o); o['phong'] = r; o['day'] = o['d'] - d
            B.tuong(-n, -d + .1, -t1, -t0, p['z0'], p['z1'], p['trong'], lambda q, eu=eu, z=p['z0']: np.stack([-(q @ eu) * 2 / wt, (z - q[..., 2]) * 2 / ht], -1), [(-o['s1'], -o['s0'], o['z0'], o['z1']) for o in lo])
            if p['shell']:
                xs = sorted({t0 - 8, t1 + 8, *(x for o in lo if o['loai'] == 'D' for x in (o['s0'], o['s1']))})
                for u0, u1 in zip(xs, xs[1:]):
                    c = next((o for o in lo if o['loai'] == 'D' and o['s0'] <= u0 + .01 and u1 <= o['s1'] + .01), None)
                    if c: B.khoi(n, d, d + p['day'], u0, u1, c['z0'] + (c['z1'] - c['z0']) * (1 - TR['D']), p['z1'] + p['tren'])
                    else: B.khoi(n, d, d + p['day'], u0, u1, p['z0'] - 8, p['z1'] + p['tren'])
        B.phang(p['poly'], p['z0'] + .1, True, p['san']); B.phang(p['poly'], p['z1'] - .1, False, 'WHITE')
        if p['shell']:
            q = np.array(thut(p['poly'], -8)); L = []
            for i in range(k):
                a, b = q[i], q[(i + 1) % k]; e = (b - a) / np.linalg.norm(b - a); n = np.array([e[1], -e[0], 0.]); L.append((n, float(a @ n[:2])))
            for z0, z1 in ((p['z0'] - p['duoi'], p['z0']), (p['z1'], p['z1'] + p['tren'])): B.loi(L + [(UP, z1), (-UP, -z0)], [[*c, z] for c in q for z in (z0, z1)])
    for i, o in enumerate(B.o):
        o['id'] = i; n, d, D = o['n'], o['d'], o['day']; eu = np.cross(UP, n); g = .05; uv = lambda p: np.stack([(p[..., 0] + p[..., 1]) / 64, -p[..., 2] / 256], -1)
        for nn, c in ((eu, o['s0'] + g), (-eu, -(o['s1'] - g))): sg = np.cross(UP, nn) @ n; B.tuong(nn, c, *sorted(((d - D) * sg, d * sg)), o['z0'], o['z1'], 'TUONGHANHLANG02', uv)
        pt = lambda a, e, z: eu * a + n * e + UP * z
        for z, up in ((o['z0'] + g, True), (o['z1'] - g, False)):
            q = np.array([pt(o['s0'], d, z), pt(o['s1'], d, z), pt(o['s1'], d - D, z), pt(o['s0'], d - D, z)]); q = q if up else q[::-1]; B.mat.append(dict(v=q, n=UP if up else -UP, tex='WHITE', uv=lambda p: p[..., :2] / 32, o=[q]))
    # 5. tường xây thêm quanh cửa nhỏ hơn lỗ cũ ; mặt trong chỉ cần khi phòng không phải do ta dựng
    def van(n, d, s):   # vân tường xanh đang có trên cùng mặt phẳng, gần nhất
        eu = np.cross(UP, n); t = []
        for i, b in enumerate(BR):
            for f in b['faces']:
                if f['tex'].upper() != XANH: continue
                v = np.array(f['verts'], float)
                if abs(v @ n - d).max() < .6 and ngoai(f, np.mean([q for g in b['faces'] for q in g['verts']], 0)) @ n > .99: t.append((abs((v @ eu).mean() - s), i, f))
        return anh_xa(min(t, key=lambda x: x[:2])[2], wt, ht) if t else None
    for n, d, a, b, z0, z1, os_ in va:
        lo = [(o['s0'], o['s1'], o['z0'], o['z1']) for o in os_]; san = max(z for z in (48, 64, 208, 352) if z <= z0 + .1); D = os_[0]['day']; eu = np.cross(UP, n)
        chung = lambda e: lambda q: np.stack([(q @ e) * 2 / wt, (san - q[..., 2]) * 2 / ht], -1)
        B.tuong(n, d, a, b, z0, z1, XANH, van(n, d, (a + b) / 2) or chung(eu), lo)
        if os_[0]['phong'] is None: B.tuong(-n, -(d - D), -b, -a, z0, z1, XANH, van(-n, -(d - D), -(a + b) / 2) or chung(-eu), [(-q, -p, e, f) for p, q, e, f in lo])
        if os_[0]['khoa']: continue
        c0, c1, t = lo[0][0], lo[-1][1], lo[0][3]
        if c0 - a > .1: B.khoi(n, d - D, d, a, c0, z0, z1)
        if b - c1 > .1: B.khoi(n, d - D, d, c1, b, z0, z1)
        if z1 - t > .1: B.khoi(n, d - D, d, a, b, t, z1)
    B.an_mat = an_mat; B.giu = [hop(BR[i]) for i in GIU_LAI]; return B
