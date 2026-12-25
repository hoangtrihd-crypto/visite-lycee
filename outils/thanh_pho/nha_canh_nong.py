"""Nhà hai bên phố Canh Nông, đoạn giữa Hai Bà Trưng và cái ngõ cạnh trường (v37, theo lời anh LE).
Mặt nhà vẽ lại bằng tay theo quan sát ngoài phố (không dùng điểm ảnh nào của Google, biển hiệu đặt chung chung), dựng
bằng đúng bộ công cụ của v5/v6 (rue.py, maisons_tn.py, rues_ouest.py) nhưng xuất thành một lưới riêng, không dựng lại map 61 MB.

Dùng : python3 nha_canh_nong.py <repo> <v37/tp/> <cstrike/>      (cần embreex ; khoảng 20 giây)
Ra   : canh_nong.bin + canh_nong.json (hình, khối va chạm, mã các khối thô được thay), canh_nong_tex.webp, canh_nong_sang.webp"""
import sys, os, json, math, struct
import numpy as np
REPO, OUT, CS = sys.argv[1:4]
sys.path.insert(0, REPO + '/outils')
import rue as R, maisons_tn as T, rues_ouest as W, mdl
from PIL import Image, ImageDraw
from build import newell, NODRAW
T.R = W.R = R; W.T = T
R.RNG.seed(37); T.RNG.seed(37)
R.tex_simple(); T.common_tex(); W.west_tex(); R.BR.clear(); R.NEWENT.clear()
G, U, M, tb = W.G, W.U, W.M, W.tb
RED, BLUE, GREEN, ORANGE, YEL, PINK = W.RED, W.BLUE, W.GREEN, W.ORANGE, W.YEL, W.PINK
BE, KEM, TRANG, XAM, VANG, HONG = (226, 200, 150), (238, 226, 196), (240, 240, 236), (196, 196, 192), (222, 196, 112), (222, 176, 178)
GO, GO2 = (116, 62, 36), (150, 84, 44)
CAO = lambda n: G + n * U
KINH = (236, 236, 232), (60, 74, 84)


def cong_san(f):            # cổng sắt xanh hai cánh giữa hai trụ trắng, sân, nhà cao màu be ở phía sau
    w = f.W
    for i in range(3):
        z = 2.9 + i * 3.0
        for x in (w * .12, w * .58): f.glass(x, z, x + w * .3, z + 2, GO, (70, 80, 86), 2)
        f.band(z + 2.4, z + 2.6, (170, 110, 70))
    f.rect(0, 0, w, 2.3, (226, 224, 216))
    f.iron(.55, .05, w - .55, 2.3, (40, 96, 76), (70, 84, 78))
    f.recess(0, 2.3, w, f.H, 6.0, 'R6_GREY'); f.recess(.55, .05, w - .55, 2.3, .15)
    for x in (.27, w - .27): f.op('box', x - .25, x + .25, 0, 2.7, 0, .12, 'R6_WHITE')


def goc_trang(f):           # nhà góc Hai Bà Trưng : trắng, ba tầng, ban công con tiện, chóp tam giác
    tb(gf=('gate', (232, 232, 228)), flo=['bal', 'bal'], win='louv', louvcol=GO, top='gable', trim='R6_WHITE')(f)


# phía bắc, từ Hai Bà Trưng sang đông, đến phố nhỏ Canh Nông 2 : (tên, mặt nhà, bề rộng m, cao m, màu tường)
BAC_1 = [
    ('b1', tb(gf=('doors', GO), awn=((226, 96, 44),), flo=['iron', 'iron'], win='louv', louvcol=GO, top='slab', band=(196, 130, 90)), 5.5, CAO(2), BE),
    ('b2', cong_san, 4.5, CAO(2) + 2, (232, 214, 176)),
    ('b3', tb(gf=('doors', (110, 130, 120)), flo=[], top='hip', tile='R6_GREY'), 5.0, 3.0, (206, 176, 96)),
    ('b4', tb(gf=('iron', (150, 152, 150), (90, 88, 84)), flo=['bal', 'win'], win='two', top='slab'), 4.5, CAO(2), XAM),
    ('b5', tb(gf=('shop',), sign=('TẠP HOÁ', (240, 230, 200), (150, 40, 40)), flo=[], top='slab'), 4.0, CAO(0) + .3, KEM),
    ('b6', tb(gf=('doors', (36, 56, 110)), sign=('MAY ĐO', (240, 240, 236), (40, 60, 110)), flo=['win', 'win', 'steel'], top='rail', ins=.25), 2.8, CAO(3), (186, 188, 190)),
    ('b7', tb(gf=('doors', GO2), sign=('RỬA XE', YEL, (190, 30, 30)), awn=((150, 152, 154),), flo=['win'], win='louv', louvcol=GO, top='hip'), 6.5, CAO(1), (214, 184, 96)),
    ('b8', tb(gf=('glass', (40, 150, 140), (60, 74, 84)), sign=('ÁO CƯỚI', RED, (255, 255, 255), 'Cho thuê - May đo'), awn=((40, 90, 190),), flo=['bal'], top='rail'), 5.0, CAO(1), TRANG)]
# phía bắc, từ Canh Nông 2 sang đông, đến ngõ cạnh trường
BAC_2 = [
    ('b9', tb(gf=('doors', (140, 52, 34)), flo=['bal', 'win'], win='louv', louvcol=(140, 52, 34), top='pergola'), 4.2, CAO(2), (190, 186, 200)),
    ('b10', tb(gf=('doors', GO2), flo=['bal', 'win'], top='slab'), 3.4, CAO(2), KEM),
    ('b11', tb(gf=('glass', (214, 84, 44), (70, 84, 90)), awn=((40, 90, 190),), flo=['bal', 'bal'], band=(214, 84, 44), top='rail', plants=True, bd=1.1), 4.2, CAO(2), TRANG),
    ('b12', tb(gf=('shop',), flo=['glassf', 'win'], band=(120, 40, 38), top='pergola', wincol=KINH), 3.2, CAO(2), (126, 48, 44)),
    ('b13', tb(gf=('shutter', (176, 178, 178)), flo=['iron', 'iron'], top='slab'), 3.6, CAO(2), KEM),
    ('b14', tb(gf=('shop',), sign=('QUẦN ÁO', (240, 230, 200), (110, 60, 40)), flo=['win'], top='slab'), 3.2, CAO(1), (232, 222, 206)),
    ('b15', tb(gf=('iron', (90, 92, 94), (70, 66, 60)), flo=['steel', 'win'], band=ORANGE, top='slab'), 3.6, CAO(2), (226, 120, 60)),
    ('b16', tb(gf=('shop',), sign=('THỜI TRANG', (244, 244, 240), (30, 30, 34), 'Cao cấp'), flo=['glassf'], top='slab', trim='R6_DARK'), 3.8, CAO(1), (48, 48, 52)),
    ('b17', tb(gf=('iron', (120, 122, 124), (70, 66, 60)), flo=['win'], win='arch', louvcol=(70, 120, 100), top='slab'), 3.8, CAO(1), TRANG)]
# phía nam, từ ngõ cạnh trường sang tây, đến Hai Bà Trưng
NAM = [
    ('n50', tb(gf=('iron', (150, 152, 150), (80, 76, 70)), flo=[], top='hip', tile='R6_TILE'), 3.6, 3.1, TRANG),
    ('n48', tb(gf=('gate', (232, 232, 230)), flo=['glassf', 'steel'], top='slab', plants=True), 3.6, CAO(2), (168, 170, 172)),
    ('n46', tb(gf=('shutter', (150, 152, 154)), flo=['win', 'win'], win='two', wincol=((60, 62, 64), (40, 50, 58)), top='slab', trim='R6_DARK'), 3.8, CAO(2), (138, 142, 146)),
    ('n44', tb(gf=('shop',), awn=((40, 90, 190),), flo=['bal', 'bal', 'win'], top='slab', band=(120, 40, 44)), 4.0, CAO(3), HONG),
    ('n42', tb(gf=('doors', GO), flo=['bal', 'bal'], win='louv', louvcol=(90, 62, 52), band=(126, 48, 40), top='rail', plants=True), 3.6, CAO(2), (226, 226, 226)),
    ('n40', tb(gf=('shutter', (176, 176, 176)), flo=['iron', 'steel'], ac=True, top='slab', plants=True), 3.3, CAO(2), (196, 202, 212)),
    ('n38', tb(gf=('shutter', (226, 214, 180)), flo=['bal', 'win'], top='pergola', plants=True), 3.4, CAO(2), (214, 206, 190)),
    ('n36', tb(gf=('glass', (240, 240, 236), (70, 84, 90)), sign=('NỘI THẤT', (226, 96, 40), (255, 255, 255)), flo=['steel', 'steel'], top='slab', plants=True), 3.6, CAO(2), (206, 206, 202)),
    ('n34', tb(gf=('glass', (170, 172, 172), (60, 70, 78)), sign=('CẮT TÓC', (244, 244, 240), (220, 90, 40), 'Nam - Nữ'), awn=((40, 90, 190),), flo=['bal'], top='slab', plants=True), 3.6, CAO(1), (216, 214, 206)),
    ('n32', tb(gf=('glass', (236, 236, 232), (70, 84, 92)), flo=[], top='slab'), 3.0, CAO(0) - .3, TRANG),
    ('n30', tb(gf=('shutter', (190, 190, 186)), sign=('CẦM ĐỒ', (30, 30, 34), YEL), flo=['glassf', 'glassf'], wincol=((206, 70, 40), (50, 120, 90)), top='slab', trim='R6_RED'), 3.6, CAO(2), (206, 74, 44)),
    ('n28', tb(gf=('gate', (190, 190, 186)), flo=['bal', 'bal'], top='rail'), 3.8, CAO(2), KEM),
    ('n26', tb(gf=('doors', GO, True), flo=['win'], win='louv', louvcol=(50, 120, 80), top='slab'), 2.6, CAO(1), (206, 210, 130)),
    ('n24', tb(gf=('shop',), sign=('RƯỢU', BLUE, (255, 255, 255), 'Bia - Nước ngọt'), flo=['bal'], band=(130, 70, 46), top='gable'), 3.6, CAO(1), HONG),
    ('n22', tb(gf=('gate', (200, 196, 180)), flo=['bal', 'bal'], win='arch', top='rail'), 4.0, CAO(2), (236, 212, 140)),
    ('n20', goc_trang, 5.2, CAO(2), TRANG)]

# ---------------------------------------------------------------- đặt các dãy dọc trục phố
A, B = (-3072., 1836.), (-5632., 2276.)              # trục phố trong map (ghep.py : CNL)
DAI = math.hypot(B[0] - A[0], B[1] - A[1]); ux, uy = (B[0] - A[0]) / DAI, (B[1] - A[1]) / DAI   # hướng tây
nx, ny = uy, -ux                                     # pháp tuyến về phía bắc (ux < 0)
NGHIENG = math.degrees(math.atan2(-uy, -ux)); MEP, HE = 148, 104
diem = lambda x, phia: (lambda s: (A[0] + ux * s + nx * phia, A[1] + uy * s + ny * phia))((x - A[0] - nx * phia) / ux)   # điểm có hoành độ x, cách trục « phia »
im = R.img(np.zeros((128, 128, 3), np.float32) + (158, 116, 106) + R.noise(128, 128, 9)[..., None]); d = ImageDraw.Draw(im)
for y in range(0, 128, 16):
    d.line([0, y, 128, y], fill=(120, 88, 80), width=1)
    for x in range((y // 16) % 2 * 16, 128, 32): d.line([x, y, x, y + 16], fill=(120, 88, 80), width=1)
R.TEX['CN_GACH'] = im

nha, va = [], []                                     # nhà đã dựng ; khối va chạm (đa giác bằng + z0, z1)


def day(ds, ang, p, L, cay=()):
    def lam():
        n0 = len(R.BR); fs = W.row(ds, L)
        for i, f in enumerate(fs):                   # lưng nhà (bộ công cụ cũ để trống)
            R.box(R.XB - 2, f.a, T.Z0, R.XB, f.b, T.Z0 + (f.H if f.nm != 'b2' else f.H) * M, {'w': 'R4_SIDE%d' % (i % 4)})
        R.box(R.XF, 0, 8, R.XF + HE - 8, L, 32, {'top': 'CN_GACH', 'n': 'R6_CONC', 's': 'R6_CONC'})
        R.box(R.XF + HE - 8, 0, 8, R.XF + HE, L, 32, {'all': 'R6_CONC', 'w': 'NULL', 'bottom': 'NULL'})
        for y, k in cay: W.R.NEWENT.append(dict(classname='cycler', kv={'model': 'models/rue/%s.mdl' % k, 'angles': '0 %d 0' % T.RNG.randrange(360) if k != 'cot_dien' else '0 0 0'}, origin=(R.XF + (72 if k != 'cot_dien' else 88), y * L, 32)))
        nha.extend(fs)
    W.frame(lam, ang, (R.XF, 0), p)
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang)); P = lambda x, y: (p[0] + c * (x - R.XF) - s * y, p[1] + s * (x - R.XF) + c * y)
    for f in nha[-len(ds):]: va.append(([P(R.XB, f.a), P(R.XF, f.a), P(R.XF, f.b), P(R.XB, f.b)], 0, T.Z0 + f.H * M))
    va.append(([P(R.XF, 0), P(R.XF + HE, 0), P(R.XF + HE, L), P(R.XF, L)], 0, 32))
    for y, k in cay:
        x = R.XF + (72 if k != 'cot_dien' else 88); va.append(([P(x + a * 7, y * L + b * 7) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 0, 200))


OFF = MEP + HE
def dai(x0, x1): return round(abs(x1 - x0) / abs(ux))
b1 = (-5618, -4352); b2 = (-4062, -2885); n = (-3150, -5478)
day(BAC_1, -90 + NGHIENG, diem(b1[0], OFF), dai(*b1), ((.1, 'cay_bang'), (.36, 'bang_lang'), (.47, 'cot_dien'), (.62, 'cay_bang'), (.88, 'bang_lang')))
n0 = len(nha); day(BAC_2, -90 + NGHIENG, diem(b2[0], OFF), dai(*b2), ((.14, 'cay_bang'), (.02, 'cot_dien'), (.5, 'cay_bang'), (.86, 'bang_lang')))
day(NAM, 90 + NGHIENG, diem(n[0], -OFF), dai(*n), ((.06, 'cay_bang'), (.3, 'bang_lang'), (.52, 'cay_bang'), (.76, 'cay_bang')))
for f in nha[n0:n0 + len(BAC_2)]: W.clip_house(f, ((-1.0, 0.0, 0.0), 2876.0))        # không lấn vào dãy nhà của map
print('nhà', len(nha), 'khối chi tiết', len(R.BR), 'rộng (m)', [round((f.b - f.a) / M, 1) for f in nha])

# ---------------------------------------------------------------- mặt phẳng → tam giác
TEX = {k.upper(): v for k, v in R.TEX.items()}
MAT = []                                             # (tên ảnh, [đỉnh], [uv], pháp tuyến, là cây)
for b in R.BR:
    vv = [v for f in b['faces'] for v in f['verts']]
    if not vv: continue
    c = np.mean(vv, 0)
    for f in b['faces']:
        t = f['tex'].upper(); vs = [tuple(v) for v in f['verts']]
        if len(vs) < 3 or t in NODRAW or t not in TEX: continue
        nn = newell(vs)
        if np.dot(nn, np.subtract(vs[0], c)) < 0: vs = vs[::-1]; nn = tuple(-x for x in nn)
        w, h = TEX[t].size
        MAT.append((t, vs, [((np.dot(p, f['ua']) / f['usc'] + f['us']) / w, (np.dot(p, f['va']) / f['vsc'] + f['vs']) / h) for p in vs], nn))
CAY = []                                             # tam giác của cây, cột điện : (tên ảnh, 3 đỉnh, 3 uv, pháp tuyến)
from lod import loin
kho = {}
for e in R.NEWENT:
    m = e['kv']['model']
    if m not in kho:
        k = mdl.load(os.path.join(CS, m)); g = k['geometry'](0, 0); n3 = sum(map(len, g.values()))
        if n3 > 900: g = loin(g, {i: k['textures'][i]['masked'] for i in g}, len(kho))
        kho[m] = k, g; print(m, n3, '→', sum(map(len, g.values())))
    k, g = kho[m]; a = math.radians(float(e['kv']['angles'].split()[1])); c, s = math.cos(a), math.sin(a); o = e['origin']
    for ti, tris in g.items():
        t = 'MDL%s%d' % (os.path.basename(m), ti); TEX[t] = k['textures'][ti]['image']; mk = k['textures'][ti]['masked']
        for tri in tris:
            q = [(c * v[0] - s * v[1] + o[0], s * v[0] + c * v[1] + o[1], v[2] + o[2]) for v, _, _ in tri]
            N = tri[0][1]; CAY.append((t, q, [x[2] for x in tri], (0, 0, 1) if mk else (c * N[0] - s * N[1], s * N[0] + c * N[1], N[2])))
print('mặt', len(MAT), 'tam giác cây', len(CAY))

# ---------------------------------------------------------------- khối thô được thay
J = json.load(open(OUT + '/thanh_pho.json'))
from shapely.geometry import Polygon, box as sbox
from shapely.ops import unary_union
day_nha = unary_union([Polygon(p) for p, a, b in va if b > 32 and b != 200])
bo, lang = [], []
for c in J['cells'].values():
    for x, y, w, dd, a, h, _, ma in c['k']:
        if abs(x + 4200) > 2600 or abs(y - 2000) > 2200: continue
        q = Polygon([(x + i * w / 2 * math.cos(a) - j * dd / 2 * math.sin(a), y + i * w / 2 * math.sin(a) + j * dd / 2 * math.cos(a)) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        if q.intersection(day_nha.buffer(OFF * .4)).area > .25 * q.area: bo.append(ma)
        else: lang.append((q, h + 24))
print('khối thô được thay', bo)

# ---------------------------------------------------------------- ánh sáng : nắng 7 giờ + trời, tính trên từng ô nhỏ (embree)
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
V, F, X = [], [], []
def tam(vs):
    k = len(V); V.extend(vs); F.extend((k, k + i, k + i + 1) for i in range(1, len(vs) - 1))
for t, vs, uv, nn in MAT:
    if not t.startswith('{'): tam(vs)
so_nha = len(F)
for q, h in lang:
    p = list(q.exterior.coords)[:4]
    for i in range(4): a, b_ = p[i], p[(i + 1) % 4]; tam([(*a, 0), (*b_, 0), (*b_, h), (*a, h)])
    tam([(*a, h) for a in p])
tam([(-9000, -1500, 24), (-1500, -1500, 24), (-1500, 5500, 24), (-9000, 5500, 24)])
RI = RayMeshIntersector(trimesh.Trimesh(np.array(V), np.array(F), process=False)); FN = np.array(RI.mesh.face_normals)
doy = json.load(open(REPO + '/v14/map.json'))['lightmap']['doy']
def nang(h, lat=math.radians(20.941625), lon=106.336191, yaw=0.0):   # giống sunAt() trong game.js
    dec = math.radians(23.44) * math.sin(2 * math.pi * (284 + doy) / 365); b = 2 * math.pi * (doy - 81) / 364
    H = math.radians((h + (4 * (lon - 105) + 9.87 * math.sin(2 * b) - 7.53 * math.cos(b) - 1.5 * math.sin(b)) / 60 - 12) * 15)
    el = math.asin(math.sin(lat) * math.sin(dec) + math.cos(lat) * math.cos(dec) * math.cos(H)); az = math.atan2(math.sin(H), math.cos(H) * math.sin(lat) - math.tan(dec) * math.cos(lat))
    e, no = -math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el); c, s = math.cos(yaw), math.sin(yaw)
    return np.array([e * c - no * s, e * s + no * c, math.sin(el)])
S = nang(7); print('hướng nắng', S.round(3))
O_LUX = 5.0; AW = 1024
o_ = []                                              # mỗi mặt một ô chữ nhật trong ảnh sáng
for i, (t, vs, uv, nn) in enumerate(MAT):
    N = np.array(nn); a1 = np.cross((0, 0, 1), N) if abs(N[2]) < .9 else np.array((ux, uy, 0.)); a1 = a1 / np.linalg.norm(a1); a2 = np.cross(N, a1)
    P = np.array(vs); u, v = P @ a1, P @ a2; lx = 14. if t.startswith(('R4_SIDE', 'R4_ROOF')) else 6. if max(np.ptp(u), np.ptp(v)) > 60 else 9.
    if t.startswith('{'): lx = 1e6
    gw, gh = max(2, min(250, math.ceil(np.ptp(u) / lx) + 1)), max(2, min(250, math.ceil(np.ptp(v) / lx) + 1))
    o_.append(dict(i=i, a1=a1, a2=a2, u0=u.min(), v0=v.min(), du=np.ptp(u) or 1, dv=np.ptp(v) or 1, w=gw, h=gh, u=u, v=v, N=N, g=P[0] @ N))
x = y = cao = 0
for e in sorted(o_, key=lambda e: -e['h']):
    if x + e['w'] + 1 > AW: x = 0; y += cao; cao = 0
    e['x'], e['y'] = x, y; x += e['w'] + 1; cao = max(cao, e['h'] + 1)
AH = 64 * math.ceil((y + cao + 8) / 64); print('ảnh sáng', AW, 'x', AH, 'dùng', y + cao)
pts, nor, px = [], [], []
for e in o_:
    jj, ii = np.mgrid[0:e['h'], 0:e['w']]; fu = np.clip(ii / (e['w'] - 1), .02, .98); fv = np.clip(jj / (e['h'] - 1), .02, .98)
    p = (e['u0'] + fu * e['du'])[..., None] * e['a1'] + (e['v0'] + fv * e['dv'])[..., None] * e['a2'] + (e['g'] + .4) * e['N']
    pts.append(p.reshape(-1, 3)); nor.append(np.repeat(e['N'][None], e['w'] * e['h'], 0)); px.append(np.stack([e['x'] + ii, e['y'] + jj], -1).reshape(-1, 2))
pts, nor, px = np.concatenate(pts), np.concatenate(nor), np.concatenate(px); print('điểm sáng', len(pts))
rng = np.random.default_rng(1)
k = nor @ S; che = np.ones(len(pts), bool); q = k > 0; che[q] = RI.intersects_any(pts[q], np.repeat(S[None], q.sum(), 0)); sun = np.where(che, 0, np.maximum(k, 0))
t1 = np.cross(nor, np.where(np.abs(nor[:, 2:3]) < .9, [[0, 0, 1.]], [[1., 0, 0]])); t1 /= np.linalg.norm(t1, axis=1, keepdims=True); t2 = np.cross(nor, t1)
TIA = 48; troi = np.zeros(len(pts)); trong = np.zeros(len(pts)); doi_ = np.zeros(len(pts))
for j in range(TIA):
    r = np.sqrt((j + rng.random(len(pts))) / TIA); ph = 2 * math.pi * ((j * .618034 + rng.random(len(pts)) * .15) % 1)
    D = t1 * (r * np.cos(ph))[:, None] + t2 * (r * np.sin(ph))[:, None] + nor * np.sqrt(1 - r * r)[:, None]
    hit = RI.intersects_first(pts, D); m = hit >= 0
    lung = m & ((FN[np.maximum(hit, 0)] * D).sum(1) > .02) & (hit < so_nha); trong += lung
    troi += ~m; doi_ += m & ~lung
dung = np.maximum(TIA - trong, 1); amb = (troi + .42 * doi_) / dung; hong = trong > TIA * .4
nen, nangm = np.array((.5, .53, .58)), np.array((.5, .44, .33))
sang = nen * (1.12 * amb)[:, None] + nangm * (1.1 * sun)[:, None] + np.array((.1, .09, .075))
anh = np.zeros((AH, AW, 3), np.float32); cn = np.zeros((AH, AW), bool)
anh[px[~hong, 1], px[~hong, 0]] = sang[~hong]; cn[px[~hong, 1], px[~hong, 0]] = True
cu = np.full((AH, AW), -1, np.int32)
for e in o_: cu[e['y']:e['y'] + e['h'], e['x']:e['x'] + e['w']] = e['i']
for _ in range(12):                                  # ô nằm trong khối khác : lấy màu ô bên cạnh của chính mặt đó
    can = (cu >= 0) & ~cn
    if not can.any(): break
    s, w_ = np.zeros_like(anh), np.zeros((AH, AW), np.float32)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        g = np.roll(cn, (dy, dx), (0, 1)) & (np.roll(cu, (dy, dx), (0, 1)) == cu); s += np.roll(anh, (dy, dx), (0, 1)) * g[..., None]; w_ += g
    m = can & (w_ > 0); anh[m] = s[m] / w_[m][:, None]; cn[m] = True
anh[(cu >= 0) & ~cn] = nen * .35
Image.fromarray((np.clip(anh, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)).save(OUT + '/canh_nong_sang.webp', quality=92, method=4)

# ---------------------------------------------------------------- gộp theo cỡ ảnh, ghi ra
def co(t):
    im = TEX[t]
    if t.startswith('MDL'): return (256, 256, im.mode == 'RGBA')
    if t.startswith('{'): return (128, 64, True)
    if t.startswith('R6_H') and t.endswith('F') and t != 'R6_HF': return (256, 512, False)
    if t.startswith('R6_H') and 'S' in t[4:] and not t.endswith('B'): return (256, 64, False)
    return (64, 64, False) if im.width <= 64 and im.height <= 64 else (128, 128, False)
nhom = {}
def vao(t, vs, uv, lm):
    g = nhom.setdefault(co(t), dict(ten=[], p=[], u=[], l=[], c=[]))
    if t not in g['ten']: g['ten'].append(t)
    c = g['ten'].index(t)
    for i in range(1, len(vs) - 1):
        for j in (0, i, i + 1): g['p'] += (vs[j][0], vs[j][2], -vs[j][1]); g['u'] += uv[j]; g['l'] += lm[j]; g['c'].append(c)
for e in o_:
    t, vs, uv, nn = MAT[e['i']]; fx, fy = math.floor(min(q[0] for q in uv) + 1e-3), math.floor(min(q[1] for q in uv) + 1e-3)
    vao(t, vs, [(a - fx, b - fy) for a, b in uv], [(round((e['x'] + .5 + (u - e['u0']) / e['du'] * (e['w'] - 1)) / AW * 65535), round((e['y'] + .5 + (v - e['v0']) / e['dv'] * (e['h'] - 1)) / AH * 65535)) for u, v in zip(e['u'], e['v'])])
# cây : một ô sáng đều (tán ngoài trời) đặt ở góc cuối ảnh sáng
for t, q, uv, nn in CAY: vao(t, q, uv, [(65535, 65535)] * 3)
buf = bytearray(); nh = []; cao = 0; W_T = 2048; hinh = []
for (w, h, al), g in sorted(nhom.items()):
    n = len(g['c']); assert len(g['ten']) < 256
    nh.append(dict(w=w, h=h, trong=al, n=n, o=len(buf), lop=len(g['ten']), y=cao))
    buf += np.array(g['p'], '<f4').tobytes() + np.array(g['u'], '<f4').tobytes() + np.array(g['l'], '<u2').tobytes() + np.array(g['c'], 'u1').tobytes(); buf += b'\0' * (-len(buf) % 4)
    for i, t in enumerate(g['ten']):
        im = TEX[t].convert('RGBA' if al else 'RGB').resize((w, h), Image.LANCZOS); hinh.append((im, i % (W_T // w) * w, cao + i // (W_T // w) * h))
    cao += math.ceil(len(g['ten']) / (W_T // w)) * h
tam_ = Image.new('RGBA', (W_T, cao))
for im, a, b in hinh: tam_.paste(im.convert('RGBA'), (a, b))
tam_.save(OUT + '/canh_nong_tex.webp', quality=88, method=4, exact=True)
im = Image.open(OUT + '/canh_nong_sang.webp').convert('RGB'); ImageDraw.Draw(im).rectangle([AW - 4, AH - 4, AW, AH], fill=(214, 212, 206)); assert y + 4 < AH; im.save(OUT + '/canh_nong_sang.webp', quality=92, method=4)
open(OUT + '/canh_nong.bin', 'wb').write(bytes(buf))
json.dump(dict(nhom=nh, bo=bo, khoi=[dict(p=[[round(a, 1), round(b, 1)] for a, b in p], z=[a, round(b, 1)]) for p, a, b in va]), open(OUT + '/canh_nong.json', 'w'), separators=(',', ':'))
print([(g['w'], g['h'], g['trong'], g['lop'], g['n'] // 3) for g in nh], 'ảnh', tam_.size, 'bin', len(buf))
