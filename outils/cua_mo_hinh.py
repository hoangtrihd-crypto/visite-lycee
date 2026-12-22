"""v29 (anh LE) : cửa sổ 4 cánh kính (2 cánh mỗi bên, ô lấy sáng ở trên, nan hoa sắt) và cửa ra vào 2 cánh (trên kính + nan hoa, dưới gỗ),
theo ảnh cũ lớp 12 (phòng B214). Mỗi cánh là một vật riêng, quay quanh bản lề của nó.
  python3 outils/cua_mo_hinh.py <v29/cua> [<thư mục GLB xem thử>]
Ra : cua.glb (các mảnh cho game, bản gần và bản xa) ; và cua_so.glb, cua_ra_vao.glb (đủ bộ, có hoạt hình « mo_dong ») để xem bằng Xem_GLB.
Mét, Y lên trên ; gốc = giữa mép dưới ô cửa, mặt ngoài tường ở z = 0, +Z = phía ngoài (hành lang)."""
import sys, os, json, struct, io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SON = (.92, .80, .735)        # trắng sữa hơi đục, lai hồng rất nhẹ (anh LE), hệ tuyến tính
SON_TOI = (.81, .695, .635)
SAT = (.50, .35, .085)        # nan hoa sắt sơn vàng hơi sẫm (anh LE)
KHUNG, DAY = .045, .034       # bề rộng khung bao, bề dày cánh
DO_CUA = .11                  # đố đứng cánh cửa ra vào
GO_CUA = .98                  # chân ô kính cửa ra vào : dưới đó là gỗ, 45 % chiều cao cánh
RAY = .02                     # nửa bề dày thanh gỗ dưới ô lấy sáng
TRUC_Z = .014                 # trục bản lề, hơi nhô khỏi mặt tường (cánh mở 180° nằm sát tường)
# loại : rộng, cao ô cửa ; số cánh ; cao ô lấy sáng ; số ô kính phía trên ; hàng nan hoa
# Anh LE (22/12) : cả trường cùng một cỡ cánh. Cửa sổ 4, 6 hay 2 cánh dùng chung một cánh CANH_SO ; cửa ra vào 1,22 × 2,54 m.
CANH_SO, CAO_SO = .30125, 1.613
rong_so = lambda n: n * CANH_SO + 2 * KHUNG
LOAI = {'S': dict(w=rong_so(4), h=CAO_SO, n=4, tr=.34, o=4, hang=3, cot=3), 'H': dict(w=rong_so(6), h=CAO_SO, n=6, tr=.34, o=6, hang=3, cot=5),
        'N': dict(w=rong_so(2), h=CAO_SO, n=2, tr=.34, o=2, hang=3, cot=2), 'D': dict(w=1.2192, h=2.54, n=2, tr=.34, o=3, hang=0)}
LE_AO = (.025, .045)          # khung : phần nẹp nằm ngoài ô cửa (ngang, dọc), cho ảnh bóng


class Luoi:
    def __init__(s): s.p, s.n, s.u, s.c, s.i = [], [], [], [], []
    def tu_giac(s, q, mau, uv=None):
        q = np.array(q, float); n = np.cross(q[1] - q[0], q[2] - q[0]); l = np.linalg.norm(n)
        if l < 1e-12: n = np.cross(q[2] - q[0], q[3] - q[0]); l = np.linalg.norm(n)
        n = n / max(l, 1e-12); k = len(s.p)
        if uv is None:      # vân sơn chạy theo mét
            a = int(np.argmax(abs(n))); ax = [(2, 1), (0, 2), (0, 1)][a]; uv = q[:, ax] * .9 + (.37 * a, .21 * a)
        s.p += q.tolist(); s.n += [n.tolist()] * 4; s.u += np.array(uv, float).tolist(); s.c += [mau] * 4; s.i += [k, k + 1, k + 2, k, k + 2, k + 3]
    def hop(s, a, b, mau, bo=''):   # bo : các mặt không vẽ, ví dụ '-x+x'
        x0, y0, z0 = a; x1, y1, z1 = b
        F = {'+z': [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], '-z': [(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)],
             '+x': [(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], '-x': [(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)],
             '+y': [(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], '-y': [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)]}
        for k, q in F.items():
            if k not in bo: s.tu_giac(q, mau)
    def thanh_cong(s, xs, lo, hi, z0, z1, mau):   # đố ngang có mép cong
        for k in range(len(xs) - 1):
            a, b = xs[k], xs[k + 1]
            s.tu_giac([(a, lo[k], z1), (b, lo[k + 1], z1), (b, hi[k + 1], z1), (a, hi[k], z1)], mau)
            s.tu_giac([(b, lo[k + 1], z0), (a, lo[k], z0), (a, hi[k], z0), (b, hi[k + 1], z0)], mau)
            s.tu_giac([(a, hi[k], z1), (b, hi[k + 1], z1), (b, hi[k + 1], z0), (a, hi[k], z0)], mau)
            s.tu_giac([(a, lo[k], z0), (b, lo[k + 1], z0), (b, lo[k + 1], z1), (a, lo[k], z1)], mau)
    def nan(s, a, b, z, r=.0055):   # một nan sắt : lăng trụ tam giác
        a, b = np.array(a, float), np.array(b, float); d = b - a; l = np.linalg.norm(d)
        if l < 1e-6: return
        d /= l; t = np.array([-d[1], d[0]]); a = a - d * r * .6; b = b + d * r * .6
        g = [(t * r, r * .8), (-t * r, r * .8), (np.zeros(2), -r)]
        for i in range(3):
            (o0, h0), (o1, h1) = g[i], g[(i + 1) % 3]
            s.tu_giac([(*(a + o0), z + h0), (*(a + o1), z + h1), (*(b + o1), z + h1), (*(b + o0), z + h0)], SAT)
    def mang(s): return [np.array(s.p, np.float32), np.array(s.n, np.float32), np.array(s.u, np.float32), np.array(s.c, np.float32), np.array(s.i, np.uint32)]


def guong(m, wl):
    """Cánh bên phải : đối xứng của cánh bên trái (tay nắm, chốt nằm phía mép tự do)."""
    r = Luoi(); r.p = [[wl - p[0], p[1], p[2]] for p in m.p]; r.n = [[-n[0], n[1], n[2]] for n in m.n]; r.u, r.c = m.u, m.c; r.i = [m.i[k + j] for k in range(0, len(m.i), 3) for j in (0, 2, 1)]; return r


# Nan hoa đo trên ảnh cũ (cửa phòng B214, 12tS), theo cạnh ô vuông của một bông = 1 :
#   mỗi cánh hoa là hình vuông vát lõm một góc, cách nhau .067 ; vòng tâm r = .07 ; tám nan ngắn nối ra khung ở ±.13 ;
#   cửa ra vào : 3 bông, dải trống .17 giữa hai bông và ở hai đầu, vòng tròn r = .145 trên đỉnh và dưới chân, vòng nhỏ hai bên ở giữa dải ;
def vong(cx, cy, r, n):
    a = np.arange(n + 1) * 2 * np.pi / n; return [((cx + r * np.cos(p), cy + r * np.sin(p)), (cx + r * np.cos(q), cy + r * np.sin(q))) for p, q in zip(a, a[1:])]


def o_hoa(cx, cy, s, bx=None, by=None):
    """Một bông bốn cánh, cạnh ô s ; nan nối chạy ra tới ±bx, ±by."""
    bx, by = (bx or s / 2) / s, (by or s / 2) / s; S = []
    c = [(.0335, .0335), (.358, .0335), (.358, .20), (.290, .246), (.240, .295), (.196, .358), (.0335, .358)]
    # chỗ gặp vòng tâm, cánh hoa bị vòng tròn cắt góc
    k = (.07 ** 2 - .0335 ** 2) ** .5; c = [(k, .0335)] + c[1:] + [(.0335, k)]
    for p in (1, -1):
        for q in (1, -1):
            v = [(x * p, y * q) for x, y in c]; S += list(zip(v, v[1:])) + [((.13 * p, .358 * q), (.13 * p, by * q)), ((.358 * p, .13 * q), (bx * p, .13 * q))]
    return [((cx + a[0] * s, cy + a[1] * s), (cx + b[0] * s, cy + b[1] * s)) for a, b in S] + vong(cx, cy, .07 * s, 8)


def nan_cua_so(x0, y0, x1, y1, cot, hang):
    """Nan hoa cửa sổ, đo trên ảnh cửa sổ (lần 2) : cột bông cách nhau hai nan dọc .136 ; giữa hai nan dọc có vòng lớn ở đỉnh, ở chân và vòng nhỏ giữa hai hàng."""
    w, h, g, d, r = x1 - x0, y1 - y0, .136, .175, .113; s = min(w / (cot + g * (cot - 1)), h / (hang + g * (hang - 1) + 2 * d + 4 * r)); S = []
    X = [(x0 + x1) / 2 + (i - (cot - 1) / 2) * s * (1 + g) for i in range(cot)]; ym = (y0 + y1) / 2; Y = [ym + (j - (hang - 1) / 2) * s * (1 + g) for j in range(hang)]
    a, b = Y[0] - s * (.5 + d), Y[-1] + s * (.5 + d); S += [((x0, a), (x1, a)), ((x0, b), (x1, b))]
    for x in X:
        S += [((x + e * s / 2, a), (x + e * s / 2, b)) for e in (-1, 1)]
        for y in Y: S += o_hoa(x, y, s) + [((x - s / 2, y + e * s / 2), (x + s / 2, y + e * s / 2)) for e in (-1, 1)]
    for x in X[:-1]:
        x += s * (1 + g) / 2; S += vong(x, b + r * s, r * s, 14) + vong(x, a - r * s, r * s, 14)
        for y in Y[:-1]: S += vong(x, y + s * (1 + g) / 2, g * s / 2, 8)
    return S


def nan_canh_cua(wl, hl):
    """Nan hoa trên kính của cánh cửa ra vào."""
    b = DO_CUA; gw = wl - 2 * b; s = min(.8 * gw, (hl - .09 - GO_CUA - .02) / 4.26); cx = wl / 2; r = .145 * s; d = .17 * s; x0, x1 = cx - s / 2, cx + s / 2
    y = hl - .09 - 2 * r - .003; S = vong(cx, y + r, r, 14) + [((b, y), (wl - b, y))]; yt = y
    for k in range(3):
        y -= d; S += o_hoa(cx, y - s / 2, s) + [((x0, y), (x1, y)), ((x0, y - s), (x1, y - s))]; y -= s
        if k < 2: S += vong(b + .05 * s * 1.25, y - d / 2, .0625 * s, 8) + vong(wl - b - .0625 * s, y - d / 2, .0625 * s, 8)
    y -= d; return S + [((b, y), (wl - b, y)), ((x0, y), (x0, yt)), ((x1, y), (x1, yt))] + vong(cx, y - r, r, 14)


def cung(x0, x1, y, cao, n):
    xs = np.linspace(x0, x1, n + 1); t = (xs - x0) / (x1 - x0) * 2 - 1; return xs, y + cao * (1 - t * t)


def canh_cua_so(wl, hl, gan):
    m = Luoi(); b = .052 if wl < .45 else .06; n = 6 if gan else 1; z0, z1 = -DAY, 0; k = .035 if gan else .02; g = .004
    m.hop((g, 0, z0), (b, hl, z1), SON); m.hop((wl - b, 0, z0), (wl - g, hl, z1), SON)
    yg = hl * .37                                              # đố giữa : ô dưới ngắn, ô trên dài
    x0, x1 = b, wl - b; f = lambda v: np.full(n + 1, v)
    xs, c = cung(x0, x1, .065, -k * .6, n); m.thanh_cong(xs, f(.0), c + k * .6, z0, z1, SON)
    xs, c1 = cung(x0, x1, yg - .06, k, n); _, c2 = cung(x0, x1, yg + .03, -k, n); m.thanh_cong(xs, c1 - .0, c2 + k * .6, z0, z1, SON)
    xs, c = cung(x0, x1, hl - .10, k, n); m.thanh_cong(xs, c, f(hl), z0, z1, SON)
    if gan:   # chốt cửa nhỏ ở chân cánh
        m.hop((wl - b * .7, .05, z1), (wl - b * .4, .16, z1 + .012), (.09, .08, .07), '-z')
    kinh = Luoi(); kinh.tu_giac([(x0, .03, -DAY / 2), (x1, .03, -DAY / 2), (x1, hl - .06, -DAY / 2), (x0, hl - .06, -DAY / 2)], (1, 1, 1))
    return m, kinh


def canh_cua_ra_vao(wl, hl, gan):
    m = Luoi(); b = DO_CUA; n = 6 if gan else 1; z0, z1 = -DAY - .006, 0; k = .04 if gan else .025; g = .004
    m.hop((g, 0, z0), (b, hl, z1), SON); m.hop((wl - b, 0, z0), (wl - g, hl, z1), SON)
    x0, x1 = b, wl - b; f = lambda v: np.full(n + 1, v)
    m.hop((x0, 0, z0), (x1, .15, z1), SON, '-x+x')
    xs, c = cung(x0, x1, GO_CUA + k, -k, n); m.thanh_cong(xs, f(GO_CUA - .115), c, z0, z1, SON)
    xs, c = cung(x0, x1, hl - .09 - k, k, n); m.thanh_cong(xs, c, f(hl), z0, z1, SON)
    # phần dưới bằng gỗ : ván lùi vào, giữa nổi lên
    m.hop((x0, .15, z0 + .012), (x1, GO_CUA - .115, z1 - .014), SON_TOI, '-x+x-y+y')
    if gan:
        m.hop((x0 + .05, .20, z1 - .014), (x1 - .05, GO_CUA - .165, z1 - .004), SON, '-z'); m.hop((x0 + .05, .20, z0 + .002), (x1 - .05, GO_CUA - .165, z0 + .012), SON, '+z')
        m.hop((wl - .075, .80, z1), (wl - .035, .98, z1 + .012), (.10, .09, .08), '-z'); m.hop((wl - .072, .865, z1 + .012), (wl - .038, .895, z1 + .05), (.10, .09, .08), '-z')
    kinh = Luoi(); kinh.tu_giac([(x0, GO_CUA - .015, -DAY / 2), (x1, GO_CUA - .015, -DAY / 2), (x1, hl - .08, -DAY / 2), (x0, hl - .08, -DAY / 2)], (1, 1, 1))
    return m, kinh


def khung(L, gan):
    """Khung bao gắn tường, đố ngang, ô lấy sáng, kính cố định của ô lấy sáng."""
    w, h, tr, o = L['w'], L['h'], L['tr'], L['o']; cua = L['hang'] == 0; m = Luoi(); X = w / 2; f = KHUNG; z0, z1 = -.10, .006; v = .02
    m.hop((-X, 0, z0), (-X + f, h, z1), SON); m.hop((X - f, 0, z0), (X, h, z1), SON); m.hop((-X + f, h - f, z0), (X - f, h, z1), SON, '-x+x')
    if not cua: m.hop((-X + f, 0, z0), (X - f, f, z1), SON, '-x+x')
    yt = h - tr; m.hop((-X + f, yt - RAY, z0), (X - f, yt + RAY, z1), SON, '-x+x')
    for k in range(1, o):
        x = -X + f + (w - 2 * f) * k / o; m.hop((x - .016, yt + RAY, -.06), (x + .016, h - f, z1), SON, '-y+y')
    # nẹp viền quanh ô cửa, trên mặt tường
    m.hop((-X - v, 0 if cua else -v, 0), (-X, h + v, .012), SON, '-z'); m.hop((X, 0 if cua else -v, 0), (X + v, h + v, .012), SON, '-z'); m.hop((-X, h, 0), (X, h + v, .012), SON, '-z-x+x')
    if not cua: m.hop((-X - v, -v - .02, 0), (X + v, -.0, .04), SON, '-z')
    kinh = Luoi(); kinh.tu_giac([(-X + f, yt, -.03), (X - f, yt, -.03), (X - f, h - f, -.03), (-X + f, h - f, -.03)], (1, 1, 1))
    return m, kinh


def nan_khung(L):
    w, h, tr = L['w'], L['h'], L['tr']; X = w / 2 - .02; yt = h - tr
    f = w / 2 - KHUNG; o = L['o']; pw = 2 * f / o; ph = tr - KHUNG - RAY; cy = yt + RAY + ph / 2; s = (ph - .035) / .716; S = []
    for k in range(o): S += o_hoa(-f + (k + .5) * pw, cy, s, pw / 2, ph / 2 + .01)      # ô lấy sáng : mỗi ô kính một bông
    if L['hang']: S += nan_cua_so(-X, KHUNG + .004, X, yt - RAY - .003, L['cot'], L['hang'])
    return S


def tam_nan(S, z, r=.005):
    m = Luoi()
    for a, b in S: m.nan(a, b, z, r)
    return m


# ---------- ảnh ----------
def anh_son():
    r = np.random.default_rng(3); H = W = 512
    a = Image.fromarray((r.random((H, W)) * 255).astype(np.uint8)); tr = lambda i, s: np.asarray(i.resize((W, H), Image.BICUBIC), np.float32) / 255 - .5
    doc = tr(Image.fromarray((r.random((8, 256)) * 255).astype(np.uint8)), 0); to = tr(Image.fromarray((r.random((12, 12)) * 255).astype(np.uint8)), 0); mn = np.asarray(a.filter(ImageFilter.GaussianBlur(1)), np.float32) / 255 - .5
    v = .95 + .045 * doc + .06 * to + .08 * mn; tr2 = tr(Image.fromarray((r.random((90, 150)) * 255).astype(np.uint8)), 0); v -= np.clip(tr2 - .43, 0, 1) * 1.6 * (to > .05)   # vết sơn tróc nhỏ
    v = np.clip(v, .3, 1); return Image.fromarray((np.stack([v, v * .985 ** (1 + 3 * (1 - v)), v * (.97 - .1 * (1 - v))], -1) * 255).astype(np.uint8))


def anh_nan(O):
    """O : {tên: (đoạn, x0, y0, x1, y1)} → atlas PNG và ô của từng tên."""
    W, H = 1024, 1280; K = 2; im = Image.new('L', (W * K, H * K)); d = ImageDraw.Draw(im); o = {}; x = y = cao = 0
    for t, (S, x0, y0, x1, y1) in O.items():
        px = 230; w, h = int((x1 - x0) * px), int((y1 - y0) * px)
        if x + w + 4 > W: x = 0; y += cao + 4; cao = 0
        for a, b in S: d.line([((x + (p[0] - x0) * px) * K, (y + (y1 - p[1]) * px) * K) for p in (a, b)], fill=255, width=round(.0105 * px * K))
        o[t] = (x / W, y / H, (x + w) / W, (y + h) / H); x += w + 4; cao = max(cao, h)
    assert y + cao <= H, y + cao
    al = im.resize((W, H), Image.BOX); c = tuple(int(255 * (12.92 * v if v < .0031 else 1.055 * v ** (1 / 2.4) - .055)) for v in SAT)
    im = Image.new('RGBA', (W, H), c + (0,)); im.putalpha(al); return im, o


def khoang(k, phan):
    """Khung hình chữ nhật (x0, y0, x1, y1) của cánh hay khung, dùng chung cho ảnh bóng và cho ánh sáng tính sẵn."""
    L = LOAI[k]; wl, hl, _ = kich_thuoc_canh(L); a, b = LE_AO
    return (0, 0, wl, hl) if phan == 'canh' else (-L['w'] / 2 - a, -b, L['w'] / 2 + a, L['h'] + a)


def anh_bong(so_tia=96, xa=.22):
    """Bóng ở khe, mép ván, quanh kính (che khuất môi trường) : chiếu tia trên mô hình gần, nhìn thẳng từ trước và từ sau.
    Mỗi loại 4 cột : cánh trước, cánh sau, khung trước, khung sau ; hàng 0 = chân cửa."""
    from embreex import rtcore_scene as rtcs
    from embreex.mesh_construction import TriangleMesh
    W, H = 96, 320; A = np.ones((H, W * 4 * len(LOAI)), np.float32); rng = np.random.default_rng(5)
    for q, k in enumerate(LOAI):
        R = bo_phan(k)
        for c, ph in enumerate(('canh', 'khung')):
            p, _, _, _, i = R[ph + '_gan'].mang(); tri = p[i.reshape(-1, 3)]; sc = rtcs.EmbreeScene(); TriangleMesh(sc, tri.astype(np.float32)); nt = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); nt /= np.maximum(np.linalg.norm(nt, axis=1, keepdims=True), 1e-12)
            x0, y0, x1, y1 = khoang(k, ph); X, Y = np.meshgrid(x0 + (np.arange(W) + .5) / W * (x1 - x0), y0 + (np.arange(H) + .5) / H * (y1 - y0)); X, Y = X.ravel(), Y.ravel()
            for m, z in enumerate((1., -1.)):
                o = np.stack([X, Y, np.full(len(X), z)], 1).astype(np.float32); d = np.tile(np.float32([0, 0, -z]), (len(X), 1)); r = sc.run(o, d, output=1); j = np.nonzero(r['primID'] >= 0)[0]; n = nt[r['primID'][j]]; n = np.where((n[:, 2] * z < 0)[:, None], -n, n)
                P = o[j] + d[j] * r['tfar'][j][:, None] + n * 1e-3; t = np.zeros(len(j)); tong = np.zeros(len(j))
                a = np.where(np.abs(n[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]); t1 = np.cross(a, n); t1 /= np.linalg.norm(t1, axis=1, keepdims=True); t2 = np.cross(n, t1)
                for s in range(so_tia):
                    r1 = (s + rng.random(len(j))) / so_tia; g = rng.random(len(j)) * 2 * np.pi; rr = np.sqrt(r1)
                    v = t1 * (rr * np.cos(g))[:, None] + t2 * (rr * np.sin(g))[:, None] + n * np.sqrt(1 - r1)[:, None]; w = 1 + .75 * v[:, 1]      # sáng từ trên trời xuống nhiều hơn từ dưới lên
                    h = sc.run(P.astype(np.float32), v.astype(np.float32), output=1); f = np.where(h['primID'] >= 0, np.clip(h['tfar'] / xa, 0, 1) ** .5, 1); t += w * f; tong += 1
                e = np.ones(W * H, np.float32); e[j] = t / tong; A[:, (4 * q + 2 * c + m) * W:(4 * q + 2 * c + m + 1) * W] = e.reshape(H, W)
    return Image.fromarray((np.clip(A * .75, 0, 1) * 255).astype(np.uint8), 'L')


# ---------- ghi GLB ----------
class Glb:
    def __init__(s): s.b = bytearray(); s.j = dict(asset=dict(version='2.0', generator='cua_mo_hinh.py'), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[], textures=[], images=[], samplers=[dict(wrapS=10497, wrapT=10497)], accessors=[], bufferViews=[], buffers=[{}])
    def view(s, d, tgt=None):
        while len(s.b) % 4: s.b.append(0)
        s.j['bufferViews'].append(dict(buffer=0, byteOffset=len(s.b), byteLength=len(d), **({'target': tgt} if tgt else {}))); s.b += d; return len(s.j['bufferViews']) - 1
    def acc(s, a, tgt=None, mm=False):
        a = np.ascontiguousarray(a); ty = {1: 'SCALAR', 2: 'VEC2', 3: 'VEC3', 4: 'VEC4'}[1 if a.ndim == 1 else a.shape[1]]
        e = dict(bufferView=s.view(a.tobytes(), tgt), componentType={'float32': 5126, 'uint32': 5125, 'uint16': 5123}[a.dtype.name], count=len(a), type=ty)
        if mm: e.update(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
        s.j['accessors'].append(e); return len(s.j['accessors']) - 1
    def anh(s, im, fmt='JPEG', **k):
        f = io.BytesIO(); im.save(f, fmt, **k); s.j['images'].append(dict(bufferView=s.view(f.getvalue()), mimeType='image/' + fmt.lower())); s.j['textures'].append(dict(source=len(s.j['images']) - 1, sampler=0)); return len(s.j['textures']) - 1
    def vat_lieu(s, ten, tex=None, **k):
        p = dict(metallicFactor=0, roughnessFactor=k.pop('nham', .75)); 
        if tex is not None: p['baseColorTexture'] = dict(index=tex)
        if 'mau' in k: p['baseColorFactor'] = k.pop('mau')
        s.j['materials'].append(dict(name=ten, pbrMetallicRoughness=p, **k)); return len(s.j['materials']) - 1
    def luoi(s, ten, ds):   # ds : [(mảng [p, n, uv, màu, chỉ số] , vật liệu, uv1?)]
        pr = []
        for m, mat, *uv1 in ds:
            p, n, u, c, i = m; at = dict(POSITION=s.acc(p, 34962, True), NORMAL=s.acc(n, 34962), TEXCOORD_0=s.acc(u, 34962))
            if c is not None: at['COLOR_0'] = s.acc(c, 34962)
            if uv1: at['TEXCOORD_1'] = s.acc(uv1[0], 34962)
            pr.append(dict(attributes=at, indices=s.acc(i.astype(np.uint16) if len(p) < 65536 else i, 34963), material=mat))
        s.j['meshes'].append(dict(name=ten, primitives=pr)); return len(s.j['meshes']) - 1
    def nut(s, ten, mesh=None, con=None, goc=False, **k):
        n = dict(name=ten, **k)
        if mesh is not None: n['mesh'] = mesh
        if con: n['children'] = con
        s.j['nodes'].append(n); i = len(s.j['nodes']) - 1
        if goc: s.j['scenes'][0]['nodes'].append(i)
        return i
    def ghi(s, f):
        while len(s.b) % 4: s.b.append(0)
        s.j['buffers'][0]['byteLength'] = len(s.b); j = json.dumps({k: v for k, v in s.j.items() if v != []}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(s.b)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(s.b), 0x004E4942) + bytes(s.b))
        print(f, round(os.path.getsize(f) / 1024), 'Ko')


def kich_thuoc_canh(L): return (L['w'] - 2 * KHUNG) / L['n'], L['h'] - L['tr'] - RAY - (KHUNG if L['hang'] else .012), (KHUNG if L['hang'] else .008)   # rộng, cao, chân cánh


def bo_phan(k):
    L = LOAI[k]; wl, hl, y0 = kich_thuoc_canh(L); lam = canh_cua_so if L['hang'] else canh_cua_ra_vao; R = {}
    for t, gan in (('gan', True), ('xa', False)):
        R['khung_' + t], R['kinh_khung'] = khung(L, gan); R['canh_' + t], R['kinh_canh'] = lam(wl, hl, gan)
    R['nan_gan'] = tam_nan(nan_khung(L), -.115 if L['hang'] else -.05)
    if not L['hang']: R['nanc_gan'] = tam_nan(nan_canh_cua(wl, hl), -DAY / 2 + .014, .0042)
    return R


def tam_phang(x0, y0, x1, y1, z, o):
    m = Luoi(); u0, v0, u1, v1 = o; m.tu_giac([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], (1, 1, 1), [(u0, v1), (u1, v1), (u1, v0), (u0, v0)]); return m


def main(out, xem=None):
    os.makedirs(out, exist_ok=True); O = {}
    for k, L in LOAI.items():
        w, h, tr = L['w'], L['h'], L['tr']; y = .02 if L['hang'] else h - tr; O[k] = (nan_khung(L), -w / 2 + .01, y, w / 2 - .01, h - .02)
    wl, hl, _ = kich_thuoc_canh(LOAI['D']); O['Dc'] = (nan_canh_cua(wl, hl), .12, GO_CUA - .015, wl - .12, hl - .08)
    a, o = anh_nan(O); son = anh_son()
    g = Glb(); ms = g.vat_lieu('son', g.anh(son, quality=85)); mn = g.vat_lieu('sat'); mx = g.vat_lieu('sat_xa', g.anh(a.quantize(32, method=Image.Quantize.FASTOCTREE), 'PNG'), alphaMode='BLEND', doubleSided=True); mk = g.vat_lieu('kinh')
    info = {}
    for k, L in LOAI.items():
        R = bo_phan(k); wl, hl, y0 = kich_thuoc_canh(L); info[k] = dict(w=L['w'], h=L['h'], n=L['n'], wl=wl, y0=y0, hl=hl, khung=KHUNG, truc=TRUC_Z, vc=khoang(k, 'canh'), vk=khoang(k, 'khung'))
        R['canhp_gan'] = guong(R['canh_gan'], wl)
        S, x0, yy0, x1, yy1 = O[k]; R['nan_xa'] = tam_phang(x0, yy0, x1, yy1, -.115 if L['hang'] else -.05, o[k])
        if k == 'D': S, x0, yy0, x1, yy1 = O['Dc']; R['nanc_xa'] = tam_phang(x0, yy0, x1, yy1, -DAY / 2 + .012, o['Dc'])
        for t, m in R.items():
            mat = mk if t.startswith('kinh') else mx if t in ('nan_xa', 'nanc_xa') else mn if t.startswith('nan') else ms
            g.nut(f'{k}_{t}', g.luoi(f'{k}_{t}', [(m.mang(), mat)]), goc=True)
        print(k, {t: len(m.i) // 3 for t, m in R.items()})
    g.ghi(out + '/cua.glb'); json.dump(info, open(out + '/loai.json', 'w')); anh_bong().save(out + '/bong.png')
    if not xem: return
    os.makedirs(xem, exist_ok=True)
    for k, ten in (('S', 'cua_so'), ('D', 'cua_ra_vao')):
        L = LOAI[k]; R = bo_phan(k); wl, hl, y0 = kich_thuoc_canh(L); g = Glb()
        ms = g.vat_lieu('son', g.anh(son, quality=88)); mn = g.vat_lieu('sat_nan_hoa', nham=.5); mk = g.vat_lieu('kinh', mau=[.75, .85, .82, .22], alphaMode='BLEND', doubleSided=True, nham=.05)
        con = [g.nut('khung', g.luoi('khung', [(R['khung_gan'].mang(), ms), (R['kinh_khung'].mang(), mk)])), g.nut('nan_hoa', g.luoi('nan_hoa', [(R['nan_gan'].mang(), mn)]))]
        def cm(lat):   # cánh bên phải : cùng mô hình, dời gốc sang mép phải
            ds = []
            for t, mat in (('canh_gan', ms), ('kinh_canh', mk), ('nanc_gan', mn)):
                if t not in R: continue
                p, n, u, c, i = (guong(R[t], wl) if lat else R[t]).mang(); p = p.copy(); p[:, 2] -= TRUC_Z; p[:, 0] -= wl if lat else 0; ds.append(((p, n, u, c, i), mat))
            return g.luoi('canh_' + 'tp'[lat], ds)
        X = L['w'] / 2 - KHUNG; quay = []
        for lat, dau in ((0, 1), (1, -1)):
            me = cm(lat); trong = None
            if L['n'] == 4: trong = g.nut(f"canh_{'trai' if not lat else 'phai'}_trong", me, translation=[dau * wl, 0, 0]); quay.append((trong, -dau, 1))
            nga = g.nut(f"canh_{'trai' if not lat else 'phai'}" + ('_ngoai' if trong is not None else ''), me, [trong] if trong is not None else None, translation=[-dau * X, y0, TRUC_Z]); quay.append((nga, -dau, 0)); con.append(nga)
        g.nut(ten, con=con, goc=True)
        # hoạt hình : mở từ 0° đến hết cỡ rồi đóng lại
        T = np.linspace(0, 6, 49, dtype=np.float32); ti = g.acc(T, mm=True); sm = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); an = dict(name='mo_dong', samplers=[], channels=[])
        for nd, dau, tr in quay:
            f = sm(T / 2.4) - sm((T - 3.6) / 2.4); goc = (np.radians(70) * np.sin(np.pi * f) if tr else np.radians(172 if L['n'] == 4 else 110) * f) * dau
            q = np.zeros((len(T), 4), np.float32); q[:, 1] = np.sin(goc / 2); q[:, 3] = np.cos(goc / 2)
            an['samplers'].append(dict(input=ti, output=g.acc(q), interpolation='LINEAR')); an['channels'].append(dict(sampler=len(an['samplers']) - 1, target=dict(node=nd, path='rotation')))
        g.j['animations'] = [an]; g.ghi(f'{xem}/{ten}.glb')


if __name__ == '__main__': main(*sys.argv[1:])
