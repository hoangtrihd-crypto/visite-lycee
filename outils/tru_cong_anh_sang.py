"""v28 : tính sáng 7 h cho hai trụ cổng mới, và sửa bóng đổ của hai trụ cũ trong lightmap của v14.
  python3 outils/tru_cong.py <ảnh> <dir trụ>          (ra tru_*.glb, tru_*.npz)
  python3 outils/tru_cong_anh_sang.py <dir trụ> <v14> <v28> bake <rmf> <web v14> <bỏ> <wads…> --cstrike <dir> --width 4096 --hours 7 --sizes outils/luxels.npy --v14
Dùng lại nguyên cảnh của rue.py/bake.py (cùng atlas), bỏ hai khối trụ cũ khỏi vật chắn sáng, thêm hai trụ mới, chỉ tính lại vùng quanh cổng.
Ra : v28/cong/lm_d00.jpg, lm_i00.jpg (atlas), v28/cong/tru_*_d.png / _i.jpg (sáng trên trụ)."""
import sys, os, runpy, json
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
DT, V14, V28 = sys.argv[1:4]
import bake
CU = [((1080, 568, 16), (1104, 616, 112)), ((1084, 808, 16), (1100, 832, 112))]      # hai trụ cũ (brush)
MOI = {'tru_trai': (1104, 564, 22), 'tru_phai': (1104, 808, 22)}                      # gốc trụ mới : mặt trước, mép nam, mặt đất
VUNG = ((560, 470, -20), (1260, 900, 420))                                            # vùng tính lại (bóng đổ dài về phía tây)
Z = {k: np.load(f'{DT}/{k}.npz') for k in MOI}
def vao_map(p, o): return np.stack([o[0] - p[..., 1], o[1] + p[..., 0], o[2] + p[..., 2]], -1)
def huong(n): return np.stack([-n[..., 1], n[..., 0], n[..., 2]], -1)
SL = {}

collect0 = bake.collect
def collect(*a):
    m, T, MT, groups, coll, faces, occ = collect0(*a)
    # mặt cũ vẫn giữ chỗ trong atlas, nhưng không chắn sáng nữa
    def cu(tri):
        q = np.array(tri); return any((q >= np.array(lo) - .1).all() and (q <= np.array(hi) + .1).all() for lo, hi in CU)
    n0 = len(occ); occ[:] = [x for x in occ if not cu(x[0])]
    print('bỏ', n0 - len(occ), 'tam giác trụ cũ'); assert n0 - len(occ) >= 20
    SL['a'] = len(occ)
    for k, o in MOI.items():
        for t in vao_map(Z[k]['tri'], o): occ.append((tuple(map(tuple, t)), 0, None, None, -1))
    SL['b'] = len(occ)
    return m, T, MT, groups, coll, faces, occ
bake.collect = collect

def run_jobs(fn, N, chunk, label):
    G = bake.G; W = bake.ATLAS_W; amap = G['amap']; H = len(amap) // W
    md = Image.open(V14 + '/tex/lm_d00.jpg'); mi = Image.open(V14 + '/tex/lm_i00.jpg')
    lm = json.load(open(V14 + '/map.json'))['lightmap']; assert (lm['w'], lm['h']) == (W, H) == md.size, (lm, W, H)
    D0 = np.asarray(md, np.float32).ravel() / 255; I0 = np.asarray(mi, np.float32).reshape(-1, 3)
    direct = np.zeros((N, 1), np.float32); ok = amap >= 0; direct[amap[ok], 0] = D0[ok] ** 2
    cell = np.zeros(N, np.int64); cell[amap[ok]] = np.nonzero(ok)[0]
    P0 = G['P']; sel = np.nonzero(((P0 >= VUNG[0]) & (P0 <= VUNG[1])).all(1))[0]
    print('luxel tính lại', len(sel), '/', N)
    # nối thêm các texel của hai trụ
    EP, EN, ds = [], [], []
    for k, o in MOI.items():
        z = Z[k]; EP.append(vao_map(z['pos'][z['ok']], o)); n = huong(z['nor'][z['ok']]); EN.append(n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)); ds.append(len(EP[-1]))
    EP = np.concatenate(EP).astype(float); EN = np.concatenate(EN).astype(float); ta, tb = bake.basis(EN); ne = len(EP)
    for k, x in (('P', EP), ('N', EN), ('ta', ta), ('tb', tb), ('S', np.full(ne, 1.0)), ('fol', np.zeros(ne, bool))): G[k] = np.concatenate([G[k][sel], x])
    G['alb'][SL['a']:SL['b']] = (.52, .45, .33)
    n = len(sel); M = n + ne
    # kiểm tra : so ánh sáng trực tiếp tính lại với lightmap v14
    d = np.zeros(M, np.float32)
    for a, r in RJ(bake.job_direct, M, 20000, 'soleil'): d[a:a + len(r)] = r[:, 0]
    G['direct'] = direct; direct[sel, 0] = d[:n]
    sky = np.zeros((M, 1), np.float32); skb = np.zeros((M, 3), np.float32); bnc = np.zeros((M, 3), np.float32)
    for a, s, sb, bb in RJ(bake.job_gather, M, 10000, 'ciel+rebond'): sky[a:a + len(s), 0] = s; skb[a:a + len(s)] = sb; bnc[a:a + len(s)] = bb[:, 0]
    L, el = G['suns'][0]; deg = np.degrees(el); smooth = bake.smooth
    high = smooth(2, 35, deg)
    sunc = (np.array([1.0, .62, .36]) * (1 - high) + np.array([1.0, .95, .88]) * high) * 1.35 * smooth(-1, 8, deg)
    skyc = (np.array([.50, .44, .55]) * (1 - smooth(0, 20, deg)) + np.array([.50, .54, .62]) * smooth(0, 20, deg)) * (0.22 + 0.78 * smooth(-6, 15, deg))
    ind = sunc * bnc + skyc * sky + skyc * skb + 0.025
    cod_d = lambda x: np.sqrt(np.clip(x, 0, 1)) * 255; cod_i = lambda x: bake.lin2srgb(x / 2) * 255
    # atlas : trực tiếp trên cả vùng ; gián tiếp chỉ gần cổng (xa hơn không đổi), làm mịn 3x3 trong vùng
    c = cell[sel]; DN = D0 * 255; av = DN[c].copy(); DN[c] = cod_d(d[:n])
    near = np.minimum.reduce([np.linalg.norm(np.maximum(np.maximum(np.array([o[0] - 24, o[1], 0]) - P0[sel], P0[sel] - np.array([o[0], o[1] + 50, 146])), 0), axis=1) for o in MOI.values()])
    w = np.clip((150 - near) / 60, 0, 1)
    img = np.zeros((H * W, 3), np.float32); mk = np.zeros(H * W, np.float32); img[c] = ind[:n]; mk[c] = 1
    img = img.reshape(H, W, 3); mk = mk.reshape(H, W)
    num = np.stack([gaussian_filter(img[..., k], .8, truncate=1.5) for k in range(3)], -1); den = gaussian_filter(mk, .8, truncate=1.5)
    sm = (num / np.maximum(den, 1e-4)[..., None]).reshape(-1, 3)[c]
    IN = I0.copy(); print('chênh gián tiếp xa cổng (mức 0-255)', np.abs(cod_i(sm) - I0[c])[(near > 200)].mean(), 'trực tiếp', np.abs(DN[c] - av)[near > 200].mean())
    IN[c] = I0[c] * (1 - w[:, None]) + cod_i(sm) * w[:, None]
    out = V28 + '/cong'; os.makedirs(out, exist_ok=True)
    Image.fromarray((DN + .5).clip(0, 255).astype(np.uint8).reshape(H, W), 'L').save(out + '/lm_d00.jpg', quality=90)
    Image.fromarray((IN + .5).clip(0, 255).astype(np.uint8).reshape(H, W, 3)).save(out + '/lm_i00.jpg', quality=88, subsampling=0)
    p = n
    for k, m in zip(MOI, ds):
        okk = Z[k]['ok']; h_ = okk.shape
        for nom, val in (('d', cod_d(d[p:p + m])[:, None]), ('i', cod_i(ind[p:p + m]))):
            a = np.zeros(h_ + (val.shape[1],), np.float32); a[okk] = val; q = okk.astype(np.float32); s = 1.0 if nom == 'd' else 2.0
            f = np.stack([gaussian_filter(a[..., j], s, truncate=2) for j in range(a.shape[2])], -1) / np.maximum(gaussian_filter(q, s, truncate=2), 1e-4)[..., None]
            ix = distance_transform_edt(~okk, return_distances=False, return_indices=True); f = f[ix[0], ix[1]]
            f = (f + .5).clip(0, 255).astype(np.uint8)
            Image.fromarray(f[..., 0] if nom == 'd' else f).resize((512, 512), Image.BOX).save(f'{out}/{k}_{nom}.jpg', quality=92, **({} if nom == 'd' else {'subsampling': 0}))
        p += m
    print('xong', os.listdir(out)); sys.stdout.flush(); os._exit(0)
RJ = bake.run_jobs; bake.run_jobs = run_jobs
sys.argv = [ICI + '/rue.py'] + sys.argv[4:]
runpy.run_path(ICI + '/rue.py', run_name='__main__')
