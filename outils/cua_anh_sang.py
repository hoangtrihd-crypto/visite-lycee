"""v29 : đục tường, tính sáng 7 h cho tường mới, bên trong các phòng và từng ô cửa ; sửa lightmap cũ ở phòng học thật, đường bí mật, phòng gác trước.
  python3 outils/cua_mo_hinh.py v29/cua
  python3 outils/cua_anh_sang.py <v28/cong> <v29> bake <rmf> <web v14> <bỏ> <wads…> --cstrike <dir> --width 4096 --hours 7 --sizes outils/luxels.npy --v14
Dùng lại nguyên cảnh của rue.py / bake.py (cùng atlas v14), như tru_cong_anh_sang.py.
Ra : v29/cua/phong.glb (tường, sàn, trần mới), tuong_d/i.jpg (lightmap của chúng), cua_lop.json (vị trí, góc mở, ánh sáng, va chạm), v29/cong/lm_*.jpg."""
import sys, os, runpy, json
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
LM0, RA = sys.argv[1:3]; THU = '--khong-sang' in sys.argv
if THU: sys.argv.remove('--khong-sang')
import bake, rmf as rmf_mod, cua_ban_do as C
from cua_mo_hinh import Glb, LOAI, bo_phan, kich_thuoc_canh, khoang, TRUC_Z, KHUNG, DAY
VUNG = [((-1290, 1223, 205), (324, 1441, 500)), ((703, -112, 207), (1089, 177, 321))]
W2, H2 = 1024, 1024
S = {}


def tam(q):   # đa giác → tam giác
    return [(q[0], q[i], q[i + 1]) for i in range(1, len(q) - 1)]


def cac_tam(f):
    if f['o'] is not None: return [t for q in f['o'] for t in tam(q)]
    v = f['v']; p = v[:, :2] * (1 if f['n'][2] > 0 else np.array([-1, 1])); return [tuple(v[k] for k in t) for t in C.tam_giac(p)]


collect0 = bake.collect
def collect(rmf, wads, cs):
    m, T, MT, groups, coll, faces, occ = collect0(rmf, wads, cs)
    m0 = rmf_mod.parse(rmf); B = C.tinh(m0, T); S.update(B=B, T=T)
    hop_ = [C.hop(m0['brushes'][i]) for i in B.bo] + [C.hop(b) for i, b in enumerate(m0['brushes']) if i not in C.GIU_LAI and any(f['tex'].upper() in C.CUA_TEX for f in b['faces'])]
    trong = [np.array([v for v in m0['brushes'][i]['faces'][k]['verts']]) for i, k in B.an_mat]
    lo = np.array([a for a, _ in hop_]) - .1; hi = np.array([b for _, b in hop_]) + .1
    def bo(x):
        tri, kind, tx = x[:3]; v = np.array(tri)
        if tx is None: return kind == 0 and bool(((v[None] >= lo[:, None]).all((1, 2)) & (v[None] <= hi[:, None]).all((1, 2))).any())
        if kind == 0 and any((v >= t.min(0) - .1).all() and (v <= t.max(0) + .1).all() for t in trong): return True
        return C.an(tx, v, B.giu)
    n0 = len(occ); occ[:] = [x for x in occ if not bo(x)]; print('bỏ', n0 - len(occ), 'tam giác cũ')
    for f in B.mat:
        for t in cac_tam(f): occ.append((tuple(tuple(map(float, p)) for p in t), 0, f['tex'], [tuple(map(float, f['uv'](np.array(p)))) for p in t], -1))
    return m, T, MT, groups, coll, faces, occ
bake.collect = collect


def trong_phong(B, p):
    r = np.zeros(len(p), bool)
    for q in B.phong:
        v = np.array(q['poly'])[:, :2]; c = np.zeros(len(p), bool)
        for a, b in zip(v, np.roll(v, -1, 0)):
            if a[1] != b[1]: c ^= ((a[1] > p[:, 1]) != (b[1] > p[:, 1])) & (p[:, 0] < (b[0] - a[0]) * (p[:, 1] - a[1]) / (b[1] - a[1]) + a[0])
        r |= c & (p[:, 2] > q['z0']) & (p[:, 2] < q['z1'])
    return r


def luxel(B):
    """Lightmap riêng cho các mặt mới."""
    W, bake.ATLAS_W, sz, bake.SIZES = bake.ATLAS_W, W2, bake.SIZES, None
    ch = []
    for f in B.mat:
        big = f['o'] is None or f['n'][2] == 0 and f['tex'] == C.XANH and f['uv'].__name__ == '<lambda>' and f['v'][:, 2].min() % 144 in (0, 64)
        ch.append(bake.make_charts([dict(v=f['v'], n=f['n'])], 8.0 if big else 6.0)[0])
    vy, H = bake.pack(ch, 0); bake.ATLAS_W, bake.SIZES = W, sz; assert H <= H2, H
    P, N, SS, cell, cid = [], [], [], [], []
    for k, (f, c) in enumerate(zip(B.mat, ch)):
        i, j = np.meshgrid(np.arange(c['w']), np.arange(c['h'])); i, j = i.ravel(), j.ravel(); v = f['v']; pu, pv = v @ c['eu'], v @ c['ev']; e = .75
        a = np.clip(c['u0'] + (i - bake.PAD + .5) * c['S'], min(pu.min() + e, pu.mean()), max(pu.max() - e, pu.mean())); b = np.clip(c['v0'] + (j - bake.PAD + .5) * c['S'], min(pv.min() + e, pv.mean()), max(pv.max() - e, pv.mean()))
        P.append(f['n'] * (v[0] @ f['n']) + a[:, None] * c['eu'] + b[:, None] * c['ev']); N.append(np.repeat(f['n'][None], len(i), 0)); SS.append(np.full(len(i), c['S'])); cell.append((c['y'] + j) * W2 + c['x'] + i); cid.append(np.full(len(i), k))
    return ch, H, *map(np.concatenate, (P, N, SS, cell, cid))


def ghi_glb(B, ch, H):
    g = Glb(); T = S['T']; nh = {}
    for f, c in zip(B.mat, ch): nh.setdefault(f['tex'], []).append((f, c))
    for t, ds in nh.items():
        p, n, u, l, ix = [], [], [], [], []
        for f, c in ds:
            for tr in cac_tam(f):
                q = np.array(tr); ix += [len(p), len(p) + 1, len(p) + 2]; p += np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1).tolist(); n += [[f['n'][0], f['n'][2], -f['n'][1]]] * 3; u += f['uv'](q).tolist()
                l += np.stack([(c['x'] + bake.PAD + (q @ c['eu'] - c['u0']) / c['S']) / W2, (c['y'] + bake.PAD + (q @ c['ev'] - c['v0']) / c['S']) / H], 1).tolist()
        w, h, px, pal = T[t]; im = Image.frombytes('P', (w, h), px); im.putpalette(bytes(pal))
        mat = g.vat_lieu(t, g.anh(im.convert('RGB'), quality=90)); a = lambda x: np.array(x, np.float32)
        g.nut(t, g.luoi(t, [((a(p), a(n), a(u), None, np.array(ix, np.uint32)), mat, a(l))]), goc=True); print(t, len(ix) // 3, 'tam giác')
    g.ghi(RA + '/cua/phong.glb')


def ghi_json(B, sang=None):
    m0 = [C.hop(b) for b in rmf_mod.parse(sys.argv[2])['brushes']]; r = lambda v, k=2: [round(float(x), k) for x in v]
    o = []
    for q in B.o:
        eu = np.cross(C.UP, q['n']); p = q['n'] * q['d'] + eu * (q['s0'] + q['s1']) / 2 + C.UP * q['z0']
        o.append(dict(ten=q['ten'], loai=q['loai'], p=r(p), n=r(q['n'][:2], 5), w=r([q['s1'] - q['s0']])[0], h=r([q['z1'] - q['z0']])[0], day=r([q['day']])[0], khoa=bool(q['khoa']), goc=q['goc'], mo=q['mo'], mau=q['mau'], k=q.get('k'), gmo=goc_mo(q) if q['loai'] == 'D' else None))
    json.dump(dict(giu=[[r(a), r(b)] for a, b in B.giu], trong=[r(np.concatenate([(v := np.array(rm)).min(0), v.max(0)])) for rm in S.get('trong', [])],
                   bo=[r(np.concatenate(m0[i])) for i in sorted(B.bo)], them=[[r(a), r(b), [r(x, 5) for x in pl]] for a, b, pl in B.them], o=o, sang=sang), open(RA + '/cua/cua_lop.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    print('cua_lop.json', os.path.getsize(RA + '/cua/cua_lop.json') // 1024, 'Ko', len(o), 'ô cửa')


# ---------- cánh cửa và khung : tự che bóng, và nhận ánh sáng tính sẵn (anh LE : cửa ra vào tính ở hai trạng thái đóng và mở) ----------
NX, NY, COT = 6, 16, 80                    # mỗi mặt cánh / khung một ô NX × NY điểm ; COT ô mỗi hàng trong ảnh cua_d/i.png


def ma_tran(o, goc):
    """Ma trận mô hình (mét) → bản đồ của khung và từng cánh, như xoay() trong cua_lop.js."""
    L = LOAI[o['loai']]; M = 39.37; eu = np.cross(C.UP, o['n']); wl, _, y0 = kich_thuoc_canh(L); T = lambda x, y, z: np.array([[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z], [0, 0, 0, 1.]])
    nen = np.eye(4); nen[:3, 0], nen[:3, 1], nen[:3, 2] = eu * M, C.UP * M, o['n'] * M; nen[:3, 3] = o['n'] * o['d'] + eu * (o['s0'] + o['s1']) / 2 + C.UP * o['z0']
    sx, sy = (o['s1'] - o['s0']) / M / L['w'], (o['z1'] - o['z0']) / M / L['h']; S_ = np.diag([sx, sy, 1, 1]); R = []
    for dau, a in ((1, goc[:len(goc) // 2]), (-1, goc[len(goc) // 2:])):
        m = nen @ T(-dau * (L['w'] / 2 - KHUNG) * sx, y0 * sy, TRUC_Z)
        for j, g in enumerate(a):
            if j: m = m @ T(dau * wl * sx, 0, 0)
            t = np.radians(-dau * g); c, s = np.cos(t), np.sin(t); m = m @ np.array([[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1]]); R.append(m @ S_ @ T(-wl if dau < 0 else 0, 0, -TRUC_Z))
    return nen @ S_, R


def goc_mo(o): return [g if g >= 45 else m for g, m in zip(o['goc'], o['mo'])]      # cửa ra vào : góc của trạng thái « mở »


def diem(m, k, ph, truoc):
    """Lưới điểm đo trên một mặt (trước / sau) của cánh hay khung."""
    x0, y0, x1, y1 = khoang(k, ph); X, Y = np.meshgrid(x0 + np.arange(NX) / (NX - 1) * (x1 - x0), y0 + np.arange(NY) / (NY - 1) * (y1 - y0)); L = LOAI[k]; b = .03
    if ph == 'canh': X, Y = X.clip(x0 + .02, x1 - .02), Y.clip(.03, y1 - .02); z = b if truoc else -DAY - b
    else: X, Y = X.clip(-L['w'] / 2 + .03, L['w'] / 2 - .03), Y.clip(.04, L['h'] - .03); z = b + .006 if truoc else -.10 - b
    p = np.stack([X.ravel(), Y.ravel(), np.full(X.size, z), np.ones(X.size)]); n = m[:3, 2] / np.linalg.norm(m[:3, 2]); return (m @ p)[:3].T, np.tile(n if truoc else -n, (X.size, 1))


def cua_3d(B):
    """Tam giác gỗ (tĩnh : khung và cánh cửa sổ ; cửa ra vào đóng ; mở) và điểm đo cho hai lượt tính. Thứ tự ô : khung trước, khung sau, mỗi cánh trước, sau ; rồi cửa ra vào mở."""
    mh = {k: {ph: (lambda p, n, u, c, i: p[i.reshape(-1, 3)])(*bo_phan(k)[ph + '_xa'].mang()) for ph in ('khung', 'canh')} for k in LOAI}; bien = lambda t, m: (np.concatenate([t.reshape(-1, 3), np.ones((t.size // 3, 1))], 1) @ m.T)[:, :3].reshape(-1, 3, 3)
    tinh_, dong, mo, D, k = [], [], [], ([], []), 0
    for o in B.o:
        l = o['loai']; cua = l == 'D'; kh, ds = ma_tran(o, [0, 0] if cua else o['goc']); tinh_.append(bien(mh[l]['khung'], kh)); o['k'] = k; (dong if cua else tinh_).extend(bien(mh[l]['canh'], m) for m in ds)
        o1 = [(kh, 'khung')] + [(m, 'canh') for m in ds]; D[0].extend((k + 2 * i + j, *diem(m, l, ph, j == 0)) for i, (m, ph) in enumerate(o1) for j in (0, 1)); k += 2 * len(o1)
        if cua: ds = ma_tran(o, goc_mo(o))[1]; mo.extend(bien(mh[l]['canh'], m) for m in ds); D[1].extend((k + 2 * i + j, *diem(m, l, 'canh', j == 0)) for i, m in enumerate(ds) for j in (0, 1)); k += 4
    return *(np.concatenate(x) for x in (tinh_, dong, mo)), D, k


def them_tam_giac(G0, ds):
    t = np.concatenate(ds).astype(np.float32); n = len(t); G = bake.G; rong = dict(tri=t, kind=0, uv=0, tfid=-1, tvid=-1, alb=.3, mask=-1)
    for k, v in rong.items(): a = G0[k]; G[k] = np.concatenate([a, v if k == 'tri' else np.full((n, *a.shape[1:]), v, a.dtype)])


def run_jobs(fn, Nn, chunk, label):
    G = bake.G; W = bake.ATLAS_W; amap = G['amap']; H = len(amap) // W; B = S['B']; os.makedirs(RA + '/cua', exist_ok=True)
    m0 = rmf_mod.parse(sys.argv[2]); S['trong'] = [m0['brushes'][i]['faces'][k]['verts'] for i, k in B.an_mat]
    ch, HB, P1, N1, S1, cell1, cid1 = luxel(B); print('lightmap mới', W2, HB, len(P1)); ghi_glb(B, ch, HB)
    if THU: ghi_json(B); sys.stdout.flush(); os._exit(0)
    md, mi = Image.open(LM0 + '/lm_d00.jpg'), Image.open(LM0 + '/lm_i00.jpg'); assert md.size == (W, H)
    D0 = np.asarray(md, np.float32).ravel(); I0 = np.asarray(mi, np.float32).reshape(-1, 3); ok = amap >= 0
    direct = np.zeros((Nn, 1), np.float32); direct[amap[ok], 0] = (D0[ok] / 255) ** 2; cell = np.zeros(Nn, np.int64); cell[amap[ok]] = np.nonzero(ok)[0]
    P0 = G['P']; sel = np.nonzero(np.any([((P0 >= a) & (P0 <= b)).all(1) for a, b in VUNG], 0))[0]
    G0 = {k: G[k] for k in ('tri', 'kind', 'uv', 'tfid', 'tvid', 'alb', 'mask')}; tinh_, dong, mo, (D1, D2), so_o = cua_3d(B); direct0 = direct
    n, m1 = len(sel), len(P1)
    def luot(ds, P, N, Sz, ten):   # một lượt : cảnh = bản đồ + các tam giác ds
        them_tam_giac(G0, ds); ta, tb = bake.basis(N); M = len(P)
        for k, x in (('P', P), ('N', N), ('ta', ta), ('tb', tb), ('S', Sz), ('fol', np.zeros(M, bool))): G[k] = x
        d = np.zeros(M, np.float32); sky = np.zeros((M, 1), np.float32); skb = np.zeros((M, 3), np.float32); bnc = np.zeros((M, 3), np.float32)
        for a, r in RJ(bake.job_direct, M, 20000, 'nắng ' + ten): d[a:a + len(r)] = r[:, 0]
        if ten == 'tường': direct0[sel, 0] = d[:n]
        G['direct'] = direct0
        for a, s, sb, bb in RJ(bake.job_gather, M, 10000, 'trời+dội ' + ten): sky[a:a + len(s), 0] = s; skb[a:a + len(s)] = sb; bnc[a:a + len(s)] = bb[:, 0]
        return d, sky, skb, bnc
    gop = lambda D: (np.concatenate([x[1] for x in D]), np.concatenate([x[2] for x in D])); (PD, ND), (PM, NM) = gop(D1), gop(D2)
    EP = np.concatenate([P0[sel], P1, PD, PM]); EN = np.concatenate([G['N'][sel], N1, ND, NM]); nd = n + m1; ne = nd + len(PD); print('luxel cũ tính lại', n, ', mới', m1, ', điểm trên cửa', len(PD), '+', len(PM))
    R = [luot([tinh_], EP[:nd], EN[:nd], np.concatenate([G['S'][sel], S1]), 'tường'), luot([tinh_, dong], EP[nd:ne], EN[nd:ne], np.ones(len(PD)), 'cửa đóng'), luot([tinh_, mo], EP[ne:], EN[ne:], np.ones(len(PM)), 'cửa mở')]
    d, sky, skb, bnc = (np.concatenate(x) for x in zip(*R)); G['P'], G['N'] = EP, EN
    L, el = G['suns'][0]; deg = np.degrees(el); smooth = bake.smooth; high = smooth(2, 35, deg)
    sunc = (np.array([1.0, .62, .36]) * (1 - high) + np.array([1.0, .95, .88]) * high) * 1.35 * smooth(-1, 8, deg)
    skyc = (np.array([.50, .44, .55]) * (1 - smooth(0, 20, deg)) + np.array([.50, .54, .62]) * smooth(0, 20, deg)) * (0.22 + 0.78 * smooth(-6, 15, deg))
    ind = sunc * bnc + skyc * sky + skyc * skb + 0.025
    t = np.clip(ind[n:] / .32, 0, 1); ind[n:] += np.array([.17, .155, .135]) * (1 - t * t * (3 - 2 * t)) * trong_phong(B, (EP + EN * 12)[n:])[:, None]   # trong phòng : thêm chút sáng dội nhiều lần (tính sẵn chỉ có một lần dội)
    cod_d = lambda x: np.sqrt(np.clip(x, 0, 1)) * 255; cod_i = lambda x: bake.lin2srgb(x / 2) * 255; u8 = lambda x: (x + .5).clip(0, 255).astype(np.uint8)
    def min_(val, cl, id_, WW, HH):   # làm mịn trong từng mặt
        k = val.shape[1]; img = np.zeros((HH * WW, k), np.float32); im = np.full(HH * WW, -1, np.int64); img[cl] = val; im[cl] = id_; img = img.reshape(HH, WW, k); im = im.reshape(HH, WW)
        for _ in range(2):
            acc = img.copy(); ws = (im >= 0).astype(np.float32)
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)):
                same = (np.roll(im, (dy, dx), (0, 1)) == im) & (im >= 0); acc += np.roll(img, (dy, dx), (0, 1)) * same[..., None]; ws += same
            img = acc / np.maximum(ws, 1)[..., None]
        return img
    a = np.zeros(HB * W2, np.float32); a[cell1] = cod_d(d[n:n + m1])
    Image.fromarray(u8(a).reshape(HB, W2), 'L').save(RA + '/cua/tuong_d.jpg', quality=90); Image.fromarray(u8(cod_i(min_(ind[n:n + m1], cell1, cid1, W2, HB)))).save(RA + '/cua/tuong_i.jpg', quality=90, subsampling=0)
    # atlas cũ : phòng học thật, đường bí mật, phòng gác trước sáng lên vì có kính. Mỗi mặt = một nhóm luxel liền nhau cùng pháp tuyến
    c = cell[sel]; idn = np.unique(np.round(np.concatenate([G['N'][:n], (G['P'][:n] * G['N'][:n]).sum(1, keepdims=True)], 1), 1), axis=0, return_inverse=True)[1].ravel()
    new = cod_i(min_(ind[:n], c, idn, W, H).reshape(-1, 3)[c]); print('gián tiếp trước/sau (0-255)', I0[c].mean().round(1), new.mean().round(1)); DN, IN = D0.copy(), I0.copy(); DN[c] = cod_d(d[:n]); IN[c] = new
    os.makedirs(RA + '/cong', exist_ok=True); Image.fromarray(u8(DN).reshape(H, W), 'L').save(RA + '/cong/lm_d00.jpg', quality=90); Image.fromarray(u8(IN).reshape(H, W, 3)).save(RA + '/cong/lm_i00.jpg', quality=88, subsampling=0)
    # ánh sáng trên cửa : mỗi ô NX × NY, hàng 0 = chân cửa
    ids = np.array([x[0] for x in D1 + D2]); od = cod_d(gaussian_filter(d[nd:].reshape(-1, NY, NX), (0, .5, .5))); oi = cod_i(gaussian_filter(ind[nd:].reshape(-1, NY, NX, 3), (0, 1., 1., 0)))
    HH = -(-so_o // COT) * NY; AD = np.zeros((HH, COT * NX), np.uint8); AI = np.zeros((HH, COT * NX, 3), np.uint8)
    for i, x, y in zip(ids, od, oi): r, c = i // COT * NY, i % COT * NX; AD[r:r + NY, c:c + NX] = u8(x); AI[r:r + NY, c:c + NX] = u8(y)
    Image.fromarray(AD, 'L').save(RA + '/cua/cua_d.png'); Image.fromarray(AI).save(RA + '/cua/cua_i.png')
    # mặt đường chỗ nào có nắng (nhìn từ độ cao người đi xe) : cho bóng xe trong xe.js, hàng 0 = y nhỏ nhất
    x, y = np.meshgrid(np.arange(-14200, 1700, 32.), np.arange(-4900, 6700, 32.)); P = np.stack([x.ravel(), y.ravel(), np.full(x.size, 58.)], 1); M = len(P); N_ = np.tile(C.UP, (M, 1)).astype(float); them_tam_giac(G0, [tinh_]); ta, tb = bake.basis(N_); v = np.zeros(M, np.float32)
    for k, q in (('P', P), ('N', N_), ('ta', ta), ('tb', tb), ('S', np.full(M, 24.)), ('fol', np.zeros(M, bool))): G[k] = q
    for a, r in RJ(bake.job_direct, M, 20000, 'nắng trên đường'): v[a:a + len(r)] = r[:, 0]
    Image.fromarray(u8(v.reshape(x.shape) / L[2] * 255), 'L').save(RA + '/cua/nang_duong.png')
    ghi_json(B, dict(nx=NX, ny=NY, cot=COT, w=COT * NX, h=HH)); print('xong'); sys.stdout.flush(); os._exit(0)


RJ = bake.run_jobs; bake.run_jobs = run_jobs
sys.argv = [ICI + '/rue.py'] + sys.argv[3:]; RMF = sys.argv[2]
runpy.run_path(ICI + '/rue.py', run_name='__main__')
