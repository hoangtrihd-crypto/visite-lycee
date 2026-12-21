"""v14 : bờ hồ trước trường vẽ lại (đoạn y -768 → 2624, giữa phố cũ phía nam và phố Thanh Niên phía bắc).

Theo ảnh vệ tinh Google Maps (chỉ để tham khảo hình dạng, không lấy ảnh) :
  - bờ lượn nhẹ (một vịnh lõm ở phía nam bán đảo, một đoạn phình nhẹ ở phía bắc) ;
  - bán đảo nửa hình tròn (~30 m đường kính) nhô ra hồ. Ngoài thực tế nó lệch về phía bắc cổng trường ;
    theo ý anh LE, ở đây nó nằm ĐỐI DIỆN cổng (y = 640) ;
  - mặt cắt từ bờ vào : kè đá (+ lan can) → dải cỏ trồng liễu → đường dạo lát đá → công viên cỏ đến vỉa hè.
Tường trong suốt thẳng của map CS 1.6 (brosse x 2048..2112, mặt tây SKY) bị bỏ ; tường vô hình mới (CLIP) chạy
theo kè, lượn theo bờ và vòng quanh bán đảo.
Ghế đá nhiều kiểu (đá granite, đá mài có tựa và chữ « kỷ niệm khóa… », ghế cong quanh bồn cây, bộ bàn ghế tròn),
cây nhỏ (mô hình .mdl có sẵn, thu nhỏ bằng khóa « scale » mà build.py đọc) ; cây liễu GLB (có gió) do game đặt
theo v14/lieu.json mà script này ghi ra.

Dùng qua rue.py : python3 -I outils/rue.py build|bake … --v14  (= --v6 + bờ hồ)."""
import math, json, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R = None                     # module rue (box, prism, face, TEX, BR, NEWENT…), branché par rue.py
RNG = random.Random(14)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

Y0, Y1 = -768, 2624          # đoạn bờ hồ trước trường
XPARK = 1696                 # mép đông dải cỏ cạnh vỉa hè (giữ nguyên)
X_EAU = 3700                 # mặt nước tới đây (như các đoạn khác)
YC, RAD = 640, 600           # tâm bán đảo (đối diện cổng trường, cổng ở y ≈ 640) et rayon (15 m)
K, STRIP, PROM = 16, 56, 100 # kè, dải cỏ trồng liễu, đường dạo
PATH = (582, 698)            # lối đi lát đá từ vỉa hè ra bán đảo (≈ 3 m)
PATHS2 = ((-330, -262), (1930, 1998))   # hai lối nhỏ khác ra đường dạo
GROUND = 32
LIEU = []                    # cây liễu : dict(f, x, y, yaw, s) en unités Hammer


def base(y):
    """Rive OSM recalée : raccord exact avec le tronçon sud (2347 en y -768) et la rue Thanh Niên (2205 en y 2624)."""
    return 2347 + (y - Y0) * (2205 - 2347) / (Y1 - Y0)


def bump(y, c, h):
    t = (y - c) / h
    return math.cos(t * math.pi / 2) ** 2 if abs(t) < 1 else 0.0


def shore(y):
    """Bờ lượn : vịnh lõm phía nam bán đảo, phình nhẹ rồi lõm nhẹ phía bắc ; phẳng quanh bán đảo."""
    return base(y) - 80 * bump(y, -300, 280) + 60 * bump(y, 1650, 560) - 45 * bump(y, 2380, 230)


XC = round(shore(YC))        # dây cung của bán đảo


# ---------------------------------------------------------------- textures
def tex():
    T = R.TEX; n = R.noise
    # đá lát đường dạo : tấm 40 cm (16 u), xám be, mạch xám
    a = np.zeros((128, 128, 3), np.float32) + (176, 170, 158)
    for j in range(8):
        for i in range(8):
            a[j * 16:(j + 1) * 16, i * 16:(i + 1) * 16] *= RNG.uniform(0.9, 1.07)
    a += n(128, 128, 7, 1)[..., None]
    a[::16] *= 0.72; a[:, ::16] *= 0.72
    T['R14_GACH'] = R.img(a)
    # quảng trường bán đảo : tấm 60 cm xen kẽ hai màu, đá granite
    a = np.zeros((96, 96, 3), np.float32)
    for j in range(4):
        for i in range(4):
            c = (188, 182, 172) if (i + j) % 2 else (168, 163, 156)
            a[j * 24:(j + 1) * 24, i * 24:(i + 1) * 24] = np.array(c) * RNG.uniform(0.95, 1.05)
    a += n(96, 96, 6, 1)[..., None] + (np.random.default_rng(3).random((96, 96, 1)) < 0.06) * -25
    a[::24] *= 0.75; a[:, ::24] *= 0.75
    T['R14_PAVE'] = R.img(a)
    # đá ghế : granite xám, granite đỏ, đá mài trắng, đá mài xanh
    g = np.random.default_rng(7)

    def speck(col, chips, size=64):
        a = np.zeros((size, size, 3), np.float32) + col + n(size, size, 5, 2)[..., None]
        for c, p in chips:
            m = g.random((size, size)) < p
            a[m] = c
        return R.img(a)
    T['R14_GRANIT'] = speck((150, 150, 150), [((60, 60, 64), .10), ((215, 215, 212), .08)])
    T['R14_GRANITR'] = speck((150, 92, 84), [((50, 40, 40), .10), ((210, 170, 160), .07)])
    T['R14_DAMAIW'] = speck((222, 218, 208), [((120, 116, 108), .05), ((176, 60, 50), .01), ((60, 90, 70), .015)])
    T['R14_DAMAIX'] = speck((126, 160, 140), [((230, 230, 222), .06), ((50, 70, 60), .05)])
    # kè bờ : khối đá xám sáng
    a = np.zeros((64, 128, 3), np.float32) + (168, 166, 160) + n(128, 64, 9, 2)[..., None]
    im = R.img(a); d = ImageDraw.Draw(im)
    for y in range(0, 64, 32):
        off = 0 if (y // 32) % 2 else 32
        for x in range(-32 + off, 128, 64): d.rectangle([x, y, x + 63, y + 31], outline=(118, 116, 110))
    T['R14_KE'] = im


def tua(i, ten):
    """Lưng ghế đá mài có chữ sơn đỏ (kiểu ghế đá học sinh tặng trường)."""
    bg = R.TEX[ten]
    im = bg.resize((256, 64)).convert('RGB'); d = ImageDraw.Draw(im)
    y0 = 1990 + 3 * i
    l1 = 'KỶ NIỆM KHÓA %d - %d' % (y0, y0 + 3)
    l2 = ['LỚP 12A%d TẶNG' % (1 + i % 9), 'HỌC SINH TẶNG TRƯỜNG', 'HỘI CỰU HỌC SINH TẶNG'][i % 3]
    for txt, y, s in ((l1, 10, 21), (l2, 36, 17)):
        f = ImageFont.truetype(FONT, s); w = d.textlength(txt, font=f)
        d.text(((256 - w) / 2, y), txt, font=f, fill=(170, 28, 30))
    n = 'R14_TUA%d' % i
    R.TEX[n] = im
    return n


# ---------------------------------------------------------------- outils géométriques
def rot(cx, cy, ang, a, b):
    """Repère local du banc : a = vers l'avant (là où regarde la personne assise), b = à sa gauche."""
    c, s = math.cos(ang), math.sin(ang)
    return (cx + a * c - b * s, cy + a * s + b * c)


def rbox(cx, cy, ang, a0, a1, b0, b1, z0, z1, top, side):
    R.prism([rot(cx, cy, ang, a0, b0), rot(cx, cy, ang, a1, b0), rot(cx, cy, ang, a1, b1), rot(cx, cy, ang, a0, b1)],
            z0, z1, top, side, bottom=side)


def ngon(cx, cy, r, n=8, ph=0.0):
    return [(cx + r * math.cos(ph + 2 * math.pi * i / n), cy + r * math.sin(ph + 2 * math.pi * i / n)) for i in range(n)]


def face_axe(verts, tex, o, ua, lu=None, lv=None):
    """Face texturée le long d'un axe quelconque (u horizontal = ua, v vers le bas), taille réelle (1 texel = 1 u)."""
    return R.face(verts, tex, 'fit', (o, ua, (0, 0, -1), 1.0, 1.0), 1, 1)


def secteur(cx, cy, r0, r1, t0, t1, z0, z1, top, side, n=None):
    """Couronne de cx, cy entre les rayons r0 et r1, angles t0 → t1 (radians), découpée en brosses convexes."""
    n = n or max(1, int(abs(t1 - t0) / math.radians(7.5) + 0.5))
    for i in range(n):
        a, b = t0 + (t1 - t0) * i / n, t0 + (t1 - t0) * (i + 1) / n
        p = lambda r, t: (cx + r * math.cos(t), cy + r * math.sin(t))
        poly = [p(r0, a), p(r1, a), p(r1, b), p(r0, b)] if r0 > 0 else [(cx, cy), p(r1, a), p(r1, b)]
        R.prism(poly, z0, z1, top, side, bottom=side)


def lan_can(p0, p1, z0, z1):
    """Lan can mỏng (2 u) de p0 à p1 (côté terre à gauche), texture {R4_LRAIL répétée le long du segment."""
    (x0, y0), (x1, y1) = p0, p1
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 1: return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L; nx, ny = uy, -ux      # n : vers l'eau (à droite en avançant)
    q = lambda x, y, d: (x + nx * d, y + ny * d)
    A, B, C, D = q(x0, y0, -1), q(x0, y0, 1), q(x1, y1, 1), q(x1, y1, -1)
    fs = [R.face([(*A, z1), (*B, z1), (*C, z1), (*D, z1)], 'NULL'), R.face([(*A, z0), (*D, z0), (*C, z0), (*B, z0)], 'NULL'),
          # côté eau (B→C) et côté terre (D→A)
          face_axe([(*B, z0), (*C, z0), (*C, z1), (*B, z1)], '{R4_LRAIL', (*B, z1), (ux, uy, 0)),
          face_axe([(*D, z0), (*A, z0), (*A, z1), (*D, z1)], '{R4_LRAIL', (*D, z1), (-ux, -uy, 0)),
          R.face([(*A, z0), (*B, z0), (*B, z1), (*A, z1)], 'NULL'), R.face([(*C, z0), (*D, z0), (*D, z1), (*C, z1)], 'NULL')]
    R.BR.append(dict(ent=None, faces=fs))


def ent(model, x, y, z=GROUND, yaw=None, scale=1.0, cls='cycler'):
    kv = {'model': model, 'angles': '0 %d 0' % (RNG.randrange(360) if yaw is None else yaw)}
    if scale != 1.0: kv['scale'] = '%.2f' % scale
    R.NEWENT.append(dict(classname=cls, flags=0, kv=kv, origin=(x, y, z)))


# ---------------------------------------------------------------- ghế đá các kiểu (z = sol)
def ghe_phang(x, y, ang, t='R14_GRANIT', z=GROUND):
    """Ghế đá phẳng không tựa : mặt 1,7 m × 0,4 m sur deux pieds pleins."""
    rbox(x, y, ang, -8, 8, -34, 34, z + 14, z + 18, t, t)
    for b in (-29, 25): rbox(x, y, ang, -7, 7, b, b + 4, z, z + 14, t, t)


def ghe_tua(x, y, ang, i, t='R14_DAMAIW', z=GROUND):
    """Ghế đá mài có tựa lưng, chữ sơn đỏ trên lưng ghế (mặt trước)."""
    rbox(x, y, ang, -9, 7, -34, 34, z + 14, z + 18, t, t)
    for b in (-30, 26): rbox(x, y, ang, -8, 6, b, b + 4, z, z + 14, t, t)
    n = tua(i, t)
    # lưng ghế : a de -12 à -9, b de -34 à 34, z+18 → z+36 ; mặt trước (a = -9) mang chữ
    P = lambda a, b, zz: (*rot(x, y, ang, a, b), zz)
    za, zb = z + 18, z + 36
    c, s = math.cos(ang), math.sin(ang)
    v = (-s, c, 0)                                            # axe b (gauche de la personne assise = droite du spectateur)
    fs = [R.face([P(-12, -34, zb), P(-9, -34, zb), P(-9, 34, zb), P(-12, 34, zb)], t),
          R.face([P(-12, -34, za), P(-12, 34, za), P(-9, 34, za), P(-9, -34, za)], t),
          R.face([P(-9, -34, za), P(-9, 34, za), P(-9, 34, zb), P(-9, -34, zb)], n, 'fit', (P(-9, -34, zb), v, (0, 0, -1), 68, 18), 256, 64),
          R.face([P(-12, 34, za), P(-12, -34, za), P(-12, -34, zb), P(-12, 34, zb)], t),
          R.face([P(-12, -34, za), P(-9, -34, za), P(-9, -34, zb), P(-12, -34, zb)], t),
          R.face([P(-9, 34, za), P(-12, 34, za), P(-12, 34, zb), P(-9, 34, zb)], t)]
    R.BR.append(dict(ent=None, faces=fs))


def ghe_khoi(x, y, ang, t='R14_GRANITR', z=GROUND):
    """Ghế đá liền khối (khối đá đặc, cạnh vát)."""
    R.prism([rot(x, y, ang, a, b) for a, b in ((-9, -28), (-7, -32), (7, -32), (9, -28), (9, 28), (7, 32), (-7, 32), (-9, 28))],
            z, z + 17, t, t, bottom=t)


def ghe_cong(cx, cy, r, t0, t1, t='R14_GRANIT', z=GROUND):
    """Ghế đá cong (bancs en arc) : khối cong cao 0,43 m, sâu 0,4 m."""
    secteur(cx, cy, r, r + 16, t0, t1, z, z + 17, t, t, n=max(2, int(abs(t1 - t0) / math.radians(8))))


def ban_tron(x, y, t='R14_DAMAIW', z=GROUND):
    """Bộ bàn đá tròn + 4 ghế đôn."""
    R.prism(ngon(x, y, 5), z, z + 27, t, t, bottom=t)
    R.prism(ngon(x, y, 16, 12), z + 27, z + 30, t, t, bottom=t)
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        R.prism(ngon(x + 30 * math.cos(a), y + 30 * math.sin(a), 7, 8, math.pi / 8), z, z + 17, t, t, bottom=t)


# ---------------------------------------------------------------- le rivage
def build():
    LIEU.clear(); RNG.seed(14)
    tex()
    # tranches en y (bords alignés sur les lối đi et sur le bán đảo)
    cuts = {Y0, Y1, YC - RAD, YC + RAD, *PATH, *[v for p in PATHS2 for v in p]}
    ys = sorted(set(list(range(Y0, Y1, 96)) + list(cuts)))
    ys = [y for i, y in enumerate(ys) if i == 0 or y - ys[i - 1] >= 20 or y in cuts]
    pen = lambda a, b: a >= YC - RAD and b <= YC + RAD
    for a, b in zip(ys, ys[1:]):
        m = (a + b) / 2
        if pen(a, b):
            # dans l'emprise du bán đảo : parc + bande pavée jusqu'à la corde (le reste est en couronnes)
            xw = XC - PROM
            if PATH[0] <= a and b <= PATH[1]:
                R.prism([(XPARK, a), (XC, a), (XC, b), (XPARK, b)], 0, GROUND, 'R14_PAVE', 'R14_PAVE')
            else:
                R.prism([(XPARK, a), (xw, a), (xw, b), (XPARK, b)], 0, GROUND, 'MILGROUND002', 'MILGROUND002')
                R.prism([(xw, a), (XC, a), (XC, b), (xw, b)], 0, GROUND, 'R14_PAVE', 'R14_PAVE')
            continue
        sa, sb = shore(a), shore(b)
        L = lambda d: [(sa - d[1], a), (sa - d[0], a), (sb - d[0], b), (sb - d[1], b)]
        R.prism(L((0, K)), R.Z_WATER - 40, 40, 'R14_KE', 'R14_KE')                           # kè
        R.prism(L((K, K + STRIP)), 0, GROUND, 'MILGROUND002', 'MILGROUND002')                # dải cỏ trồng liễu
        R.prism(L((K + STRIP, K + STRIP + PROM)), 0, GROUND, 'R14_GACH', 'R14_GACH')         # đường dạo
        w = K + STRIP + PROM
        lot = any(p[0] <= a and b <= p[1] for p in PATHS2)
        R.prism([(XPARK, a), (sa - w, a), (sb - w, b), (XPARK, b)], 0, GROUND,
                'R14_GACH' if lot else 'MILGROUND002', 'MILGROUND002')
        R.prism([(sa, a), (X_EAU, a), (X_EAU, b), (sb, b)], R.Z_WATER - 32, R.Z_WATER, 'R4_WATER', 'NULL', top_scale=4.0)
        lan_can((sa - 8, a), (sb - 8, b), 40, 88)
        R.prism([(sa - 6, a), (sa + 26, a), (sb + 26, b), (sb - 6, b)], 0, 1000, 'CLIP', 'CLIP')   # tường vô hình, lượn theo bờ
    # bán đảo nửa hình tròn : couronnes kè / cỏ, quảng trường en éventail, eau autour
    t0, t1 = -math.pi / 2, math.pi / 2
    secteur(XC, YC, RAD - K, RAD, t0, t1, R.Z_WATER - 40, 40, 'R14_KE', 'R14_KE', n=24)
    secteur(XC, YC, RAD - K - STRIP, RAD - K, t0, t1, 0, GROUND, 'MILGROUND002', 'MILGROUND002', n=24)
    secteur(XC, YC, 0, RAD - K - STRIP, t0, t1, 0, GROUND, 'R14_PAVE', 'R14_PAVE', n=24)
    n = 24
    for i in range(n):
        a, b = t0 + (t1 - t0) * i / n, t0 + (t1 - t0) * (i + 1) / n
        pa = (XC + RAD * math.cos(a), YC + RAD * math.sin(a)); pb = (XC + RAD * math.cos(b), YC + RAD * math.sin(b))
        R.prism([pa, (X_EAU, pa[1]), (X_EAU, pb[1]), pb], R.Z_WATER - 32, R.Z_WATER, 'R4_WATER', 'NULL', top_scale=4.0)
        r8 = RAD - 8
        lan_can((XC + r8 * math.cos(a), YC + r8 * math.sin(a)), (XC + r8 * math.cos(b), YC + r8 * math.sin(b)), 40, 88)
        ri, ro = RAD - 6, RAD + 26
        R.prism([(XC + ri * math.cos(a), YC + ri * math.sin(a)), (XC + ro * math.cos(a), YC + ro * math.sin(a)),
                 (XC + ro * math.cos(b), YC + ro * math.sin(b)), (XC + ri * math.cos(b), YC + ri * math.sin(b))], 0, 1000, 'CLIP', 'CLIP')
    # bồn cây tròn giữa quảng trường
    BX = XC + 250
    R.prism(ngon(BX, YC, 100, 20), 0, 40, 'R14_KE', 'R14_KE')
    R.prism(ngon(BX, YC, 90, 20), 0, 39, 'MILGROUND002', 'R14_KE')
    ent('models/rue/bang_lang.mdl', BX, YC, 39, scale=0.62)
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        ent('models/rue3/' + ('fleurs_rose_v7.mdl' if k % 2 else 'fleurs_jaune_v7.mdl'),
            BX + 64 * math.cos(a), YC + 64 * math.sin(a), 39, yaw=int(math.degrees(a)) % 360, cls='cycler_sprite')
    # ghế cong quanh bồn cây (quay vào bồn), lối vào từ phía tây để trống
    for c in (0, 115, 245):
        ghe_cong(BX, YC, 150, math.radians(c - 26), math.radians(c + 26), 'R14_GRANIT' if c else 'R14_DAMAIX')
    # ghế nhìn ra hồ trên bán đảo
    for i, th in enumerate((-62, -28, 28, 62)):
        r = RAD - K - STRIP - 26; t = math.radians(th)
        x, y = XC + r * math.cos(t), YC + r * math.sin(t)
        if i % 2 == 0: ghe_tua(x, y, t, 20 + i, 'R14_DAMAIW')
        else: ghe_phang(x, y, t, 'R14_GRANIT')
    # liễu sur la couronne de cỏ du bán đảo (penchés vers l'eau)
    for th, f in ((-78, 'cay_lieu_ho_v2_6k_gio'), (-42, 'cay_lieu_v2_6k_gio'), (8, 'cay_lieu_tron_v2_6k_gio'),
                  (45, 'cay_lieu_tripo_B_6k_gio'), (80, 'cay_lieu_ho_tripo_6k_gio')):
        t = math.radians(th); r = RAD - K - STRIP / 2
        LIEU.append(dict(f=f, x=XC + r * math.cos(t), y=YC + r * math.sin(t), yaw=th + RNG.uniform(-10, 10), s=RNG.uniform(0.92, 1.08)))
    # liễu le long de la rive
    fs = ['cay_lieu_v2_6k_gio', 'cay_lieu_ho_v2_6k_gio', 'cay_lieu_tripo_B_6k_gio', 'cay_lieu_ho_tripo_6k_gio', 'cay_lieu_tron_v2_6k_gio']
    for k, y in enumerate((-690, -420, -150, 1330, 1690, 2050, 2420)):
        s = shore(y); dy = (shore(y + 20) - shore(y - 20)) / 40
        yaw = math.degrees(math.atan2(-dy, 1))                               # normale vers l'eau
        LIEU.append(dict(f=fs[k % 5], x=s - K - STRIP / 2, y=y, yaw=yaw + RNG.uniform(-12, 12), s=RNG.uniform(0.92, 1.1)))
    # ghế dọc đường dạo, nhìn ra hồ (entre les saules)
    kinds = [lambda x, y, a, i: ghe_tua(x, y, a, i, 'R14_DAMAIW'), lambda x, y, a, i: ghe_phang(x, y, a, 'R14_GRANIT'),
             lambda x, y, a, i: ghe_khoi(x, y, a), lambda x, y, a, i: ghe_tua(x, y, a, i, 'R14_DAMAIX'),
             lambda x, y, a, i: ghe_phang(x, y, a, 'R14_GRANITR')]
    for i, y in enumerate((-555, -40, 1150, 1510, 1870, 2235, 2540)):
        s = shore(y); dy = (shore(y + 20) - shore(y - 20)) / 40
        a = math.atan2(-dy, 1)
        x = s - K - STRIP - PROM + 16
        kinds[i % len(kinds)](x, y, a, i)
        ent('models/rue/buisson.mdl', x - 6, y + 50, GROUND, cls='cycler_sprite')
        ent('models/rue/buisson.mdl', x - 6, y - 50, GROUND, cls='cycler_sprite')
    # bàn đá tròn trong công viên
    ban_tron(2010, -470); ban_tron(2035, 1300, 'R14_GRANIT'); ban_tron(1990, 2380, 'R14_DAMAIX')
    # ghế đá hai bên lối vào bán đảo (quay vào lối đi)
    for x in (1800, 1980, 2160):
        ghe_phang(x, PATH[0] - 26, math.pi / 2, 'R14_GRANIT') if x != 1980 else ghe_khoi(x, PATH[0] - 26, math.pi / 2)
        ghe_tua(x, PATH[1] + 26, -math.pi / 2, 40 + x // 100, 'R14_DAMAIW')
    # cây nhỏ : mô hình có sẵn, thu nhỏ
    for x, y, m, sc in ((1900, -620, 'rue/bang_lang2.mdl', .55), (2060, -260, 'pi_tree2.mdl', .5), (1890, 860, 'rue/cay_bang.mdl', .5),
                        (2080, 980, 'rue/bang_lang.mdl', .5), (2010, 1660, 'pi_tree3.mdl', .42), (1880, 2480, 'rue/bang_lang2.mdl', .5),
                        (2110, 2140, 'pi_tree2.mdl', .45), (1840, 1760, 'rue/bang_lang.mdl', .55), (2120, 420, 'rue/cay_bang.mdl', .45),
                        (2120, 860, 'rue/bang_lang2.mdl', .45)):
        ent('models/' + m, x, y, scale=sc)
    # luống hoa dọc lối vào
    for x in range(1740, XC - 40, 70):
        for yy, f in ((PATH[0] - 6, 'fleurs_jaune_v7.mdl'), (PATH[1] + 6, 'fleurs_rose_v7.mdl')):
            if abs(x - 1980) > 60 and abs(x - 1800) > 50 and abs(x - 2160) > 50:
                ent('models/rue3/' + f, x, yy, yaw=90, cls='cycler_sprite')
    # bụi cây dọc mép trong đường dạo
    for y in range(Y0 + 120, Y1 - 60, 230):
        if YC - RAD - 60 < y < YC + RAD + 60 or any(p[0] - 40 < y < p[1] + 40 for p in PATHS2): continue
        ent('models/vegetation/buisson_fleurs_blanches_75.mdl', shore(y) - K - STRIP - PROM - 14, y, cls='cycler_sprite')


# brosses d'origine retirées : parc (remplacé) et tường trong suốt (mur x 2048..2112, face ouest SKY)
DROP = ((1696, -768, 0, 2048, 2624, 32), (2048, -768, -64, 2112, 2688, 136))


def ent_pred(e):
    """Entités d'origine retirées : fougères / herbes sur le lối vào et dans la bande de l'đường dạo."""
    o = e.get('origin')
    if not o: return False
    m = str(e['kv'].get('model', '')).lower()
    if not any(k in m for k in ('fern', 'grass', 'bush')): return False
    x, y = o[0], o[1]
    if XPARK <= x and PATH[0] - 50 <= y <= PATH[1] + 50: return True
    if Y0 <= y <= Y1 and x > shore(y) - K - STRIP - PROM - 30: return True
    return any(p[0] - 40 <= y <= p[1] + 40 for p in PATHS2) and x > XPARK


def ecrire_lieu(path):
    json.dump([dict(f=l['f'], x=round(l['x'], 1), y=round(l['y'], 1), z=GROUND, yaw=round(l['yaw'], 1), s=round(l['s'], 2)) for l in LIEU],
              open(path, 'w'), ensure_ascii=False)
