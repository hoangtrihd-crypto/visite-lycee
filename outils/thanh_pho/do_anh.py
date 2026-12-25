"""Khối nhà hình đa giác, đo trên ảnh vệ tinh của anh LE rồi nắn về đúng chân nhà.
Ảnh vệ tinh chụp hơi chéo : nhà càng cao, mái càng bị đẩy về phía đông. Vì vậy mỗi nhà mặt phố được dời nguyên khối cho mặt
tiền nằm trên đường mặt tiền (song song với phố, cách tim đường = nửa lòng đường + vỉa hè, áng chừng theo Street View),
thò thụt tối đa 20 cm. Độ lệch của mái so với đường đó cho biết số tầng (nhà đã thấy trên Street View thì lấy số tầng thật).

python3 do_anh.py <repo> <o_pho.json> <v37/tp/khoi_do.json>
o_pho.json : pho = {W,E,N,S : [điểm trục phố trong map], cach (u)}, vat (góc phố bị vát), nha = [p (đa giác, toạ độ map chưa nắn), mat (cạnh ra phố), t (số tầng), m, g, w, an = chỉ để dãy bên bám vào góc]
day = {k : các nhà đã đi đếm trên Street View, từ nam lên bắc : so (số nhà), rong (bề ngang mặt tiền, m), sau (chiều sâu, m ; 0 = theo nhà góc), t, tum, m, g, w}
Bề ngang đo bằng cách giao hội góc nhìn từ nhiều điểm chụp ; cả dãy được co giãn đều cho vừa khít hai góc phố."""
import sys, json, math, random
import numpy as np, shapely
from shapely.geometry import Polygon, LineString
from shapely.ops import unary_union
REPO, VAO, RA = sys.argv[1:4]
U, TANG1, TANG, THO = 39.37, 3.9, 3.3, 7.8
o = json.load(open(VAO)); J = json.load(open(REPO + '/v37/tp/thanh_pho.json')); rng = random.Random(37)
HUONG = dict(W=(-1, 0), E=(1, 0), N=(0, 1), S=(0, -1))
line = {}                                            # đường mặt tiền : trục phố dời vào phía trong ô phố
for k, (truc, cach) in o['pho'].items():
    L = LineString(truc); a, b = L.offset_curve(cach), L.offset_curve(-cach); hx, hy = HUONG[k]
    line[k] = min((a, b), key=lambda q: q.centroid.x * hx + q.centroid.y * hy)


def cat(k, p):                                       # điểm trên đường mặt tiền k ứng với p (đi ngang phố)
    c = np.array(line[k].coords); i = 1 if k in 'WE' else 0; c = c[np.argsort(c[:, i])]
    j = min(max(np.searchsorted(c[:, i], p[i]), 1), len(c) - 1); t = (p[i] - c[j - 1, i]) / (c[j, i] - c[j - 1, i]); return c[j - 1] + t * (c[j] - c[j - 1])


def canh(q, k):                                      # cạnh quay ra phía k : cạnh có pháp tuyến gần hướng k nhất, tính cả chiều dài
    n = len(q); h = HUONG[k]
    def diem(i): d = q[(i + 1) % n] - q[i]; l = math.hypot(*d); return (d[1] * h[0] - d[0] * h[1]) / l * min(l, 160)
    i = max(range(n), key=diem); return i, (i + 1) % n


nha = o['nha']; ds = []
for e in nha:
    q = np.array(Polygon(e['p']).convex_hull.exterior.coords)[:-1]
    if Polygon(q).exterior.is_ccw is False: q = q[::-1]
    h = TANG1 + TANG * (e['t'] - 1); e['h'] = h; mat = e.get('mat', '')
    if not any(k in mat for k in 'WE'): q = q + np.array(o['lech']) * h + np.array(o['goc'])
    e['q'] = q; e['canh'] = {}
    for k in mat:                                    # dời nguyên khối cho mặt tiền chạm đường
        i, j = canh(q, k); m = (q[i] + q[j]) / 2; e['lui'] = float(np.dot(m - cat(k, m), HUONG[k]) / U); q += (cat(k, m) - m) * ((1, 0) if k in 'WE' else (0, 1)); e['canh'][k] = (i, j)
for k in 'WENS':                                     # các nhà liền nhau : dùng chung vách, mặt tiền kín phố
    i = 1 if k in 'WE' else 0; day = sorted((e for e in nha if k in e.get('mat', '')), key=lambda e: e['q'][list(e['canh'][k])][:, i].mean())
    dau = [sorted(e['canh'][k], key=lambda a: e['q'][a][i]) for e in day]
    for (e, (_, a)), (f, (b, _)) in zip(zip(day, dau), list(zip(day, dau))[1:]):
        m = (e['q'][a][i] + f['q'][b][i]) / 2; e['q'][a][i] = f['q'][b][i] = m
    vuong = {'W': 'SN', 'E': 'SN', 'N': 'WE', 'S': 'WE'}[k]
    for e in day:
        t = -rng.uniform(0, THO) * np.array(HUONG[k])
        for a in e['canh'][k]: e['q'][a] = cat(k, e['q'][a]) + t
        e['tho'] = t.tolist()
    for kk, e, a in ((vuong[0], day[0], dau[0][0]), (vuong[1], day[-1], dau[-1][1])):   # nhà góc : kéo hết ra góc phố
        if kk in e.get('mat', ''): p = e['q'][a]; p[i] = cat(kk, p)[i]; p[:] = cat(k, p) + e['tho']
def day_nha(k, ds):                                  # dãy nhà đã đếm : chia mặt tiền theo bề ngang, nhà nào cũng thẳng góc với phố
    an = [e for e in nha if e.get('an') and k in e['mat']]; i = 1 if k in 'WE' else 0; an.sort(key=lambda e: e['q'][:, i].mean())
    dau = [next(e['q'][a] - e['tho'] for a in sorted(e['canh'][k], key=lambda a: e['q'][a][i] * h)) for e, h in ((an[0], 1), (an[-1], -1))]
    A, B = cat(k, dau[0]), cat(k, dau[1]); tong = sum(e['rong'] for e in ds); L = LineString(line[k]); a, b = L.project(shapely.Point(A)), L.project(shapely.Point(B)); s = 0; print('dãy', k, 'giãn', round(abs(b - a) / U / tong, 3)); ra = []
    for e in ds:
        P0, P1 = (np.array(L.interpolate(a + (b - a) * v / tong).coords[0]) for v in (s, s + e['rong'])); s += e['rong']; u = (P1 - P0) / math.hypot(*(P1 - P0)); n = np.array([u[1], -u[0]]); n = n if np.dot(n, HUONG[k]) < 0 else -n
        goc = {id(ds[0]): an[0], id(ds[-1]): an[-1]}.get(id(e)); sau = max(np.dot(q - P0, n) for q in goc['q']) if goc is not None and not e['sau'] else e['sau'] * U
        t = n * rng.uniform(0, THO); h = TANG1 + TANG * (e['t'] - 1); q = lambda d0, d1: Polygon([P0 + t + n * d0, P1 + t + n * d0, P1 + n * d1, P0 + n * d1])
        chung = dict(m=e['m'], w=e['w'], so=f"{e['so']}"); ra.append((q(0, sau), h, e.get('g', 0), chung, [P0 + t, P1 + t]))
        if e.get('tum'): ra.append((q(sau * .3, sau * .75), h + 2.7, 0, dict(m='xam', w=e['w']), None))   # tum trên sân thượng, lùi vào
    return ra


da = []
goc = unary_union([LineString(p).buffer(c, cap_style='flat') for p, c in o.get('vat', [])])
for n, e in enumerate(nha):
    if e.get('an'): continue
    P = Polygon(e['q']).convex_hull
    if P.intersects(goc): P = max(getattr(P.difference(goc), 'geoms', [P.difference(goc)]), key=lambda g: g.area).convex_hull
    P = Polygon(np.array(P.exterior.coords).round(1)); c = np.array(P.exterior.coords)[:-1]; c = c if P.exterior.is_ccw else c[::-1]
    da.append(dict(p=c.tolist(), h=round(e['h'] * U + n % 7 * 1.5, 1), m=e['m'], g=e.get('g', 0), **({'w': e['w']} if 'w' in e else {}), ma=f"N{e['i']}"))   # ma : mã tạm để nói chuyện, chưa phải số nhà
    print(n, e.get('mat', ''), 'tầng', e['t'], 'mái lệch (m)', round(e.get('lui', 0), 1), 'dài mặt tiền', [round(float(np.hypot(*(e['q'][a] - e['q'][b]))) / U, 1) for a, b in e['canh'].values()], 'm²', round(P.area / U / U))
def vong(P): c = np.array(P.exterior.coords)[:-1].round(1); return (c if P.exterior.is_ccw else c[::-1]).tolist()
for k, ds in o.get('day', {}).items():
    for n, (P, h, g, c, mt) in enumerate(day_nha(k, ds)):
        P = P.convex_hull; day_sau = unary_union([Polygon(e['p']) for e in da if 'so' not in e and 'cua' not in e]); de = P.intersection(day_sau).area / U / U
        da.append(dict(p=vong(P), h=round(h * U + n % 7 * 1.5, 1), g=g, **c, **({'mt': [round(v, 1) for q in mt for v in q]} if mt else {'cua': 1})))
        if mt: print('số', c['so'], 'ngang', round(float(np.hypot(*(mt[1] - mt[0]))) / U, 2), 'm²', round(P.area / U / U), 'đè lên nhà phía sau m²', round(de, 1))
he = []                                              # vỉa hè : từ mép đường đến chân nhà
for k, (truc, cach) in o['pho'].items():
    a = LineString(truc)
    tim = a.buffer(o['long'][k], cap_style='flat'); g = a.buffer(cach + 14, cap_style='flat').difference(tim); hx, hy = HUONG[k]
    g = max(getattr(g, 'geoms', [g]), key=lambda s: -(s.centroid.x * hx + s.centroid.y * hy)); he.append(g)
duong = unary_union([LineString(t).buffer(o['long'][k]) for k, (t, c) in o['pho'].items()] + [LineString(p).buffer(o['long']['E']) for p, c in o.get('vat', [])])
H = unary_union(he + [LineString(p).buffer(c + 14, cap_style='flat') for p, c in o.get('vat', [])]).difference(duong).intersection(unary_union([LineString(t) for t, c in o['pho'].values()] + [LineString(p) for p, c in o.get('vat', [])]).convex_hull)
tam = [t for t in shapely.constrained_delaunay_triangles(H).geoms]
phu = unary_union([Polygon(e['p']) for e in da]).buffer(24); bo = []
for c in J['cells'].values():
    for x, y, w, d, a, h, _, ma in c['k']:
        if math.hypot(x - phu.centroid.x, y - phu.centroid.y) > 4500: continue
        r = Polygon([(x + i * w / 2 * math.cos(a) - j * d / 2 * math.sin(a), y + i * w / 2 * math.sin(a) + j * d / 2 * math.cos(a)) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        if r.intersection(phu).area > .3 * r.area: bo.append(ma)
xy = [round(v, 1) for t in tam for q in (np.array(t.exterior.coords)[:3] if t.exterior.is_ccw else np.array(t.exterior.coords)[:3][::-1]) for v in q]
json.dump(dict(da=da, bo=bo, he=xy), open(RA, 'w'), separators=(',', ':')); print(len(da), 'khối, thay', len(bo), 'khối thô ; vỉa hè', len(tam))
