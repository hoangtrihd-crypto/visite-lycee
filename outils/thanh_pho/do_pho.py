"""Cả một phố, nhà nào cũng đã đi đếm trên Street View (bề ngang, số tầng, số nhà) ; chạy SAU do_anh.py, thêm vào cùng tệp khoi_do.json.

python3 do_pho.py <repo> <o_pho/hai_ba_trung.json> <v37/tp/khoi_do.json>
truc = tim đường (u) ; cach = khoảng cách tim đường → mặt tiền theo chiều dài phố ; nha : ben W / E, so (số thật đọc trên biển) hoặc ma (mã tạm),
d = [vách bắc, vách nam] đo dọc theo trục (u), t (số tầng), sau (chiều sâu, m, lấy từ mái trên ảnh vệ tinh), m, w, g, tum. Mặt tiền thẳng hàng, thò thụt tối đa 20 cm (lời anh LE)."""
import sys, json, math, random
import numpy as np, shapely
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union, substring
REPO, VAO, RA = sys.argv[1:4]; U, TANG1, TANG, THO = 39.37, 3.9, 3.3, 7.8
o = json.load(open(VAO)); D = json.load(open(RA)); J = json.load(open(REPO + '/v37/tp/thanh_pho.json')); rng = random.Random(86)
assert not any('ph' in e for e in D['da']), 'chạy lại do_anh.py trước'
T = LineString(o['truc']); tim = {'W': -1, 'E': 1}
duong = {}
for t, r, p in J['duong']:
    l = LineString(np.array(p).reshape(-1, 2))
    if l.distance(T) < 1500: duong.setdefault(J['ten'][t], []).append(l.buffer(r, cap_style='flat', join_style='mitre'))
MAT = unary_union([g for v in duong.values() for g in v]).buffer(1); da_co = [Polygon(e['p']) for e in D['da'] if 'cua' not in e]


def diem(d, ben, xa):                                # điểm cách tim đường xa (u), tại vị trí d dọc phố
    a, b = (np.array(T.interpolate(min(max(d + k, 0), T.length)).coords[0]) for k in (-60, 60)); u = (b - a) / math.hypot(*(b - a)); return np.array(T.interpolate(d).coords[0]) + np.array([-u[1], u[0]]) * tim[ben] * -xa * -1


def vong(P): c = np.array(P.exterior.coords)[:-1].round(1); return (c if P.exterior.is_ccw else c[::-1]).tolist()
da = []; khoi = []
for n, e in enumerate(o['nha']):
    b = e['ben']; xa = lambda d: np.interp(d, *zip(*o['cach'][b])); d0, d1 = e['d']; tho = rng.uniform(0, THO)
    if e.get('bo'): continue                         # nhà góc nay thuộc phố ngang (nguyen_van_to.mjs) : chỉ giữ vỉa hè
    P0, P1 = diem(d0, b, xa(d0)), diem(d1, b, xa(d1)); u = (P1 - P0) / math.hypot(*(P1 - P0)); v = np.array([-u[1], u[0]]) * tim[b]; q = lambda a, c: Polygon([P0 + v * a, P1 + v * a, P1 + v * c, P0 + v * c])
    sau = e['sau'] * U; P = q(tho, sau); vuong = P.intersection(MAT).area / P.area
    if vuong > .001: cat = P.difference(MAT); P = max(getattr(cat, 'geoms', [cat]), key=lambda g: g.area).convex_hull; print('sát ngã tư, cắt', e.get('so') or e['ma'], f'{vuong:.0%}')
    for k in da_co:                                  # nhà góc đã vẽ ở phố ngang : thu chiều sâu
        while P.intersection(k).area > 400 and sau > 5 * U: sau -= 10; P = q(tho, sau).difference(MAT); P = max(getattr(P, 'geoms', [P]), key=lambda g: g.area).convex_hull
        if P.intersection(k).area > 400: print('CÒN ĐÈ', e.get('so') or e['ma'], round(P.intersection(k).area / U / U, 1), 'm²')
    h = TANG1 + TANG * (e['t'] - 1); ten = {k: e[k] for k in ('so', 'ma') if k in e}
    da.append(dict(p=vong(P), h=round(h * U + n % 7 * 1.5, 1), g=e.get('g', 0), m=e['m'], w=e['w'], **ten, ph=1, **({'mt': [round(float(x), 1) for k in (P0 + v * tho, P1 + v * tho) for x in k]} if 'so' in e else {}))); khoi.append(P)
    if e.get('tum'): da.append(dict(p=vong(q(sau * .3, sau * .75)), h=round((h + 2.7) * U, 1), g=0, m='xam', w=e['w'], cua=1, ph=1))
for i, a in enumerate(khoi):
    for b in khoi[i + 1:]:
        if a.intersection(b).area > 1500: print('hai nhà đè nhau', i, khoi.index(b), round(a.intersection(b).area / U / U, 1), 'm²')
# vỉa hè : từ mép đường đến chân nhà, hai bên, chừa phố ngang
he = []; r = max(r for t, r, p in J['duong'] if 'Hai Bà Trưng' in J['ten'][t])
for b in 'WE':
    L = [e for e in o['nha'] if e['ben'] == b]
    for e, f in zip(L, L[1:] + [None]):
        d1 = f['d'][0] if f and f['d'][0] - e['d'][1] < 3.2 * U else e['d'][1]; xa = lambda d: np.interp(d, *zip(*o['cach'][b])); he.append(Polygon([diem(e['d'][0], b, 60), diem(d1, b, 60), diem(d1, b, xa(d1) + 14), diem(e['d'][0], b, xa(e['d'][0]) + 14)]))
H = unary_union(he).buffer(3).buffer(-3).difference(MAT)
for t in shapely.constrained_delaunay_triangles(H).geoms:
    q = np.array(t.exterior.coords)[:3]; q = q if t.exterior.is_ccw else q[::-1]; D['he'] += [round(float(v), 1) for v in q.ravel()]
phu = unary_union(khoi).buffer(24); bo = set(D['bo']); HE = H.buffer(-6)
for c in J['cells'].values():
    for x, y, w, d, a, h, _, ma in c['k']:
        if phu.distance(Point(x, y)) > 900: continue
        R = Polygon([(x + i * w / 2 * math.cos(a) - j * d / 2 * math.sin(a), y + i * w / 2 * math.sin(a) + j * d / 2 * math.cos(a)) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        if R.intersection(phu).area > .3 * R.area or R.intersection(HE).area > 200: bo.add(ma)
D['da'] += da; D['bo'] = sorted(bo); json.dump(D, open(RA, 'w'), ensure_ascii=False, separators=(',', ':')); print(len(o['nha']), 'nhà,', sum('so' in e for e in o['nha']), 'có số ; thay', len(bo), 'khối thô ; tất cả', len(D['da']), 'khối')
