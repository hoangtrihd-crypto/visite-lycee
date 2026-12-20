#!/usr/bin/env python3
"""Cây nhãn (Dimocarpus longan) procédural -> GLB (mètres, Y vers le haut).
Usage : python3 nhan.py sortie.glb [graine] [--vent] [--qua=0.5] [--lato=1] [--phang] [--nhe]

Photo de LE (cây nhãn devant le n° 16 Thanh Niên, TP Hải Dương) : tronc droit gris-brun
d'environ 3 m qui se divise en 2-3 charpentières montantes ; couronne ovale/ronde dense et
irrégulière (~10 m de haut, ~7-8 m de large) ; feuilles COMPOSÉES PENNÉES (4-5 paires de
folioles elliptiques-lancéolées 8-15 cm, vert foncé brillant ; jeunes pousses vert clair
jaunâtre, parfois bronze) groupées en bouquets au bout des rameaux, qui s'étalent puis
retombent un peu.
--qua=0.5 : chùm quả (grappes de petits fruits ronds brun clair, saison juillet-août) sous
une partie des bouquets (0 = pas de fruits).
--vent : clips « gio_nhe » (continu) et « gio_manh » (rafale) ; un os par branche
secondaire, frémissement des feuilles par 2 cibles de morphing.
--phang : feuille = 1 quad (2 triangles) au lieu de 2 ; --nhe : version légère (moins de
bouquets, feuilles plus grandes, --phang).
"""
import sys, io, json, struct, math
import numpy as np
from PIL import Image

args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = args[0] if args else 'cay_nhan.glb'
seed = int(args[1]) if len(args) > 1 else 3
VENT = '--vent' in sys.argv
opt = lambda n, d: next((float(a.split('=', 1)[1]) for a in sys.argv[1:] if a.startswith('--' + n + '=')), d)
NHE = '--nhe' in sys.argv
PHANG = '--cong' not in sys.argv
LATO = opt('lato', 1.0 if NHE else 1.25)
QUA = opt('qua', 0.0)
NLA = opt('nla', 0.55 if NHE else 1.0)        # densité de feuilles par bouquet
SUPPORT = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--support=')), None)
CAO = opt('cao', 9.0); ETIRE = opt('etire', 1.0); PAS = opt('pas', 0.32)
R = np.random.default_rng(seed)
TBOUCLE = 12.0

# ---------------- texture des feuilles : atlas 1024×768, 4×2 feuilles composées ----------------
SAU = '--sau' in sys.argv
PHUONG = '--phuong' in sys.argv   # phượng vĩ (Delonix regia) : lá kép lông chim 2 lần, chùm hoa đỏ cam
HOA = opt('hoa', 0.0)     # cây sấu (Dracontomelon duperreanum) : lá kép lẻ 6-7 cặp + 1 lá chét ngọn
NCOL, NLIG, CW, CH = 4, 2, 256, (448 if SAU else (384 if PHUONG else 320))
TEINTES = [  # (limbe, nervure)
    ((40, 92, 34), (96, 132, 62)), ((46, 100, 36), (104, 140, 66)), ((36, 84, 32), (90, 124, 58)),
    ((54, 110, 40), (112, 148, 72)), ((92, 150, 52), (150, 186, 96)),      # vert moyen, vert clair
    ((120, 172, 58), (172, 204, 110)),     # jeune pousse vert-jaune (nombreuses sur la photo)
    ((138, 120, 56), (176, 160, 96)),      # jeune pousse bronze
    ((126, 122, 48), (168, 160, 86))]      # vieille feuille jaunissante
PROBA = np.array([0.2, 0.18, 0.15, 0.15, 0.13, 0.13, 0.015, 0.015]); PROBA /= PROBA.sum()
NPAIRES = [5, 5, 6, 5, 6, 5, 5, 5]          # 10 ou 12 folioles par feuille (photo de LE)
if PHUONG:
    TEINTES = [((52, 120, 36), (90, 140, 60)), ((60, 132, 40), (96, 150, 64)), ((46, 108, 32), (84, 130, 56)),
               ((70, 144, 46), (110, 164, 72)), ((90, 160, 56), (128, 180, 84)), ((112, 176, 62), (150, 196, 96)),
               ((64, 126, 40), (100, 146, 64)), ((128, 150, 56), (160, 170, 90))]
    PROBA = np.array([0.2, 0.18, 0.15, 0.15, 0.12, 0.08, 0.1, 0.02]); PROBA /= PROBA.sum()
if SAU:
    NPAIRES = [6, 7, 6, 7, 6, 6, 7, 6]
    TEINTES = [((44, 98, 36), (100, 136, 66)), ((52, 108, 40), (108, 146, 70)), ((40, 90, 34), (94, 128, 62)),
               ((60, 118, 44), (118, 156, 76)), ((84, 140, 50), (142, 178, 92)), ((108, 160, 60), (164, 196, 108)),
               ((196, 92, 34), (226, 150, 80)),    # vieille feuille orange
               ((170, 44, 30), (206, 100, 64))]    # rouge (le sấu rougit avant de perdre ses feuilles)
    PROBA = np.array([0.22, 0.2, 0.16, 0.16, 0.1, 0.1, 0.012, 0.008]); PROBA /= PROBA.sum()

def folioles(np_, rng):
    """(position sur le rachis 0..1, côté, angle depuis l'axe en degrés, longueur relative) :
    folioles subopposées presque perpendiculaires au rachis, la paire du bas plus petite,
    la paire du haut plus courte et plus dressée (feuille paripennée)."""
    F = []
    if SAU:      # alternes, plus dressées, + foliole terminale
        for k in range(np_):
            f = k / (np_ - 1)
            t = 0.08 + 0.70 * f
            ang = 66 - 22 * f + rng.normal(0, 3)
            lg = (0.75 + 0.25 * math.sin(math.pi * min(1, 0.3 + 0.8 * f))) * rng.uniform(0.93, 1.03)
            F.append((t, -1, ang, lg)); F.append((t + rng.uniform(0.03, 0.06), 1, ang + rng.normal(0, 4), lg * rng.uniform(0.94, 1.02)))
        F.append((0.82, 0, 0.0, 0.85))
        return F
    for k in range(np_):
        f = k / (np_ - 1)
        t = 0.10 + 0.70 * f
        ang = 74 - 30 * f ** 2 + rng.normal(0, 3)
        lg = (0.72 + 0.28 * math.sin(math.pi * min(1, 0.25 + 0.9 * f))) * rng.uniform(0.93, 1.03)
        dec = rng.uniform(0.01, 0.04)
        F.append((t, -1, ang, lg)); F.append((t + dec, 1, ang + rng.normal(0, 4), lg * rng.uniform(0.94, 1.02)))
    return F

def tex_feuilles_phuong():
    """Lá phượng : kép lông chim 2 lần (10-14 cặp lông chim, mỗi cái 12-18 cặp lá chét nhỏ li ti),
    nhìn như lông chim / lá dương xỉ, xanh tươi."""
    rng = np.random.default_rng(13)
    S = 2; W, H = CW * S, CH * S
    img = np.zeros((CH * NLIG, CW * NCOL, 4), np.float32)
    for i, (lim, ner) in enumerate(TEINTES):
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        from PIL import ImageDraw
        dr = ImageDraw.Draw(im)
        lim = np.array(lim); ner = tuple(int(v) for v in ner) + (255,)
        cx, yb, yt = W / 2, H - 3 * S, 6 * S
        dr.line([(cx, yb), (cx, yt)], fill=ner, width=int(2 * S))
        npi = int(rng.integers(8, 11))
        for k in range(npi):
            f = (k + 0.5) / npi
            y0 = yb - (yb - yt) * (0.10 + 0.86 * f)
            Lp = (W / 2 - 4 * S) * (0.55 + 0.45 * math.sin(math.pi * min(1, 0.15 + 0.9 * f))) * (0.75 if f > 0.85 else 1)
            for sd in (-1, 1):
                ang = math.radians(78 - 25 * f + rng.normal(0, 3))
                dx, dy = sd * math.sin(ang), -math.cos(ang)
                x1, y1 = cx + dx * Lp, y0 + dy * Lp
                dr.line([(cx, y0), (x1, y1)], fill=ner, width=max(1, int(1.0 * S)))
                nl = int(Lp / (3.6 * S))
                for j in range(nl):
                    t = (j + 0.7) / nl
                    px, py = cx + dx * Lp * t, y0 + dy * Lp * t
                    ll = 7.5 * S * (1 - 0.3 * t); lw = 1.9 * S
                    sh = 0.85 + 0.3 * rng.random()
                    col = tuple(int(min(255, c * sh)) for c in lim) + (255,)
                    for sg in (-1, 1):       # lá chét de part et d'autre, inclinées vers la pointe
                        a2 = ang + sd * 0 
                        ox, oy = -dy * sg, dx * sg   # perpendiculaire
                        ux, uy = ox * 0.8 + dx * 0.6, oy * 0.8 + dy * 0.6
                        nrm = math.hypot(ux, uy); ux, uy = ux / nrm, uy / nrm
                        poly = []
                        for q in range(10):      # foliole oblongue
                            th = 2 * math.pi * q / 10
                            a_, b_ = (0.5 + 0.5 * math.cos(th)) * ll, math.sin(th) * lw
                            poly.append((px + ux * a_ - uy * b_, py + uy * a_ + ux * b_))
                        dr.polygon(poly, fill=col)
        a = np.asarray(im, np.float32)
        cell = a.reshape(CH, S, CW, S, 4).mean((1, 3))
        img[(i // NCOL) * CH:(i // NCOL + 1) * CH, (i % NCOL) * CW:(i % NCOL + 1) * CW] = cell
    a = img[..., 3] > 127
    img[~a, :3] = img[a][:, :3].mean(0) * 0.8
    img[..., 3] = np.where(img[..., 3] > 60, 255, 0)
    return Image.fromarray(img.clip(0, 255).astype(np.uint8), 'RGBA')

def tex_hoa():
    """Atlas 512×256 : 2 chùm hoa phượng (ngù) vues d'en haut : 9-14 fleurs à 5 pétales
    rouge-orangé en cuillère, 1 pétale (cờ) blanc-jaune strié de rouge, étamines rouges."""
    rng = np.random.default_rng(41)
    from PIL import ImageDraw
    out = Image.new('RGBA', (512, 256), (0, 0, 0, 0))
    for c in range(2):
        S = 2; im = Image.new('RGBA', (256 * S, 256 * S), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        nf = int(rng.integers(16, 22))
        pts = []
        for k in range(nf):
            r = 92 * S * math.sqrt(rng.random()); a = rng.uniform(0, 2 * math.pi)
            pts.append((128 * S + r * math.cos(a), 128 * S + r * math.sin(a)))
        for (fx, fy) in pts:
            R0 = rng.uniform(16, 21) * S; a0 = rng.uniform(0, 2 * math.pi)
            base = np.array([214, 40, 24]) * rng.uniform(0.85, 1.05)
            for p in range(5):
                a = a0 + p * 2 * math.pi / 5
                cxp, cyp = fx + math.cos(a) * R0 * 0.5, fy + math.sin(a) * R0 * 0.5
                rr = R0 * 0.5
                if p == 0:
                    col = (240, 226, 170, 255)
                else:
                    col = tuple(int(v) for v in np.clip(base * rng.uniform(0.9, 1.1), 0, 255)) + (255,)
                poly = []
                for q in range(14):          # pétale en cuillère, allongé vers l'extérieur
                    th = 2 * math.pi * q / 14
                    ra, rb = rr * math.cos(th), rr * 0.62 * math.sin(th) * (1.15 if math.cos(th) > 0 else 0.75)
                    poly.append((cxp + math.cos(a) * ra - math.sin(a) * rb, cyp + math.sin(a) * ra + math.cos(a) * rb))
                dr.polygon(poly, fill=col)
                if p == 0:
                    for st in range(4):
                        b = a + rng.uniform(-0.4, 0.4)
                        dr.line([(fx, fy), (fx + math.cos(b) * R0 * 0.9, fy + math.sin(b) * R0 * 0.9)], fill=(200, 40, 30, 255), width=S)
            for st in range(8):
                b = rng.uniform(0, 2 * math.pi); L = R0 * rng.uniform(0.5, 0.9)
                ex, ey = fx + math.cos(b) * L, fy + math.sin(b) * L
                dr.line([(fx, fy), (ex, ey)], fill=(170, 20, 20, 255), width=S)
                dr.ellipse([ex - 1.5 * S, ey - 1.5 * S, ex + 1.5 * S, ey + 1.5 * S], fill=(110, 40, 20, 255))
        out.paste(im.resize((256, 256), Image.LANCZOS), (c * 256, 0))
    arr = np.asarray(out).astype(np.float32)
    a = arr[..., 3] > 127
    arr[~a, :3] = (200, 50, 30)
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8), 'RGBA')

def tex_feuilles():
    if PHUONG: return tex_feuilles_phuong()
    rng = np.random.default_rng(11)
    S = 2                                         # sur-échantillonnage
    W, H = CW * S, CH * S
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    bruit = np.asarray(Image.fromarray((rng.random((H // 16, W // 16)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255
    img = np.zeros((CH * NLIG, CW * NCOL, 4), np.float32)
    for i, (lim, ner) in enumerate(TEINTES):
        cx, ybas, yhaut = W / 2, H - 3 * S, 4 * S
        span = ybas - yhaut
        LMAX = (W / 2 - 3 * S) / math.sin(math.radians(76)) * (1.15 if SAU else 1)
        FOL = folioles(NPAIRES[i], rng)
        alpha = np.zeros((H, W), np.float32); nerv = np.zeros((H, W), np.float32)
        s_lim = np.ones((H, W), np.float32); cote = np.zeros((H, W), np.float32); idf = np.full((H, W), -1, np.int32)
        tmax = max(f[0] for f in FOL)
        rach = (np.abs(xx - cx) < 1.5 * S) & (yy > ybas - span * tmax) & (yy < ybas)
        for f, (t, sd, ang, lg) in enumerate(FOL):
            ay = ybas - span * t
            a = math.radians(ang)
            d = np.array([sd * math.sin(a), -math.cos(a)])
            p = np.array([-d[1], d[0]])
            L = LMAX * lg
            # tenir dans la cellule (en haut)
            L = min(L, (ay - yhaut) / max(math.cos(a), 0.2) * 0.98, (W / 2 - 3 * S) / max(math.sin(a), 1e-3) / 1.02)
            rx, ry = xx - cx, yy - ay
            u = (rx * d[0] + ry * d[1]) / L
            v = rx * p[0] + ry * p[1]
            v = v - 0.05 * L * np.sin(np.clip(u, 0, 1) * math.pi) * sd      # foliole un peu arquée
            uu = np.clip(u, 0, 1)
            # elliptique-oblong, plus large au milieu, base un peu asymétrique, sommet obtus
            if SAU:   # lancéolé, sommet acuminé, base asymétrique
                hw = L * 0.13 * np.clip(np.sin(math.pi * uu ** 0.75), 0, 1) ** 0.8 * (1 - 0.35 * np.clip((uu - 0.7) / 0.3, 0, 1) ** 1.5) * (1 + 0.2 * np.sign(v) * sd * (1 - uu) ** 3)
            else:
                hw = L * 0.165 * np.clip(np.sin(math.pi * uu ** 0.9), 0, 1) ** 0.6 * (1 + 0.12 * np.sign(v) * sd * (1 - uu) ** 2)
            ok = (u > 0.03) & (u < 1)
            a_ = np.clip((hw - np.abs(v)) * 0.8 / S + 0.5, 0, 1) * ok
            m = a_ > alpha
            alpha = np.where(m, a_, alpha)
            s = np.clip(np.abs(v) / np.maximum(hw, 1e-3), 0, 1)
            s_lim = np.where(m, s, s_lim); cote = np.where(m, (v * sd > 0).astype(np.float32), cote)
            n = np.clip(1.4 - np.abs(v) / (0.9 * S), 0, 1) * (u < 0.93)
            for k in range(8):                                     # nervures secondaires fines
                lig = 0.08 + k * 0.11 + 0.12 * s
                n = np.maximum(n, np.clip(1 - np.abs(u - lig) * L / (0.7 * S), 0, 1) * 0.3 * (s < 0.85))
            nerv = np.where(m, n, nerv); idf = np.where(m, f, idf)
            pt = (u > -0.03) & (u < 0.05) & (np.abs(v) < 1.3 * S)
            alpha = np.maximum(alpha, pt.astype(np.float32)); nerv = np.where(pt, 1, nerv)
        alpha = np.maximum(alpha, rach.astype(np.float32)); nerv = np.where(rach, 1, nerv)
        c, r = i % NCOL, i // NCOL
        lim = np.array(lim, np.float32); ner = np.array(ner, np.float32)
        ombre = 0.80 + 0.26 * (1 - s_lim) ** 0.5 + 0.14 * cote + 0.10 * (bruit - 0.5)
        ombre += 0.05 * ((idf * 37 + i * 11) % 5 - 2) / 2
        if i >= 6: ombre += 0.15 * (bruit - 0.5) - 0.10 * s_lim ** 3
        col = lim[None, None] * ombre[..., None]
        col = col * (1 - nerv[..., None] * 0.8) + ner[None, None] * nerv[..., None] * 0.8
        cell = np.concatenate([col, alpha[..., None] * 255], -1)
        img[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] = cell.reshape(CH, S, CW, S, 4).mean((1, 3))
    a = img[..., 3] > 127
    img[~a, :3] = img[a][:, :3].mean(0) * 0.8
    return Image.fromarray(img.clip(0, 255).astype(np.uint8), 'RGBA')

def tex_qua():
    """Atlas 512×512 : 2 chùm quả nhãn (256×512 chacune) vues de côté : rafle ramifiée,
    20-35 fruits ronds brun clair (vỏ nhãn) ombrés, sur fond transparent."""
    rng = np.random.default_rng(21)
    S = 2; W, H = 256 * S, 512 * S
    img = np.zeros((512, 512, 4), np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    for c in range(2):
        col = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32); z = np.full((H, W), -1e9, np.float32)
        def trait(x0, y0, x1, y1, w):
            d = np.array([x1 - x0, y1 - y0]); L = np.hypot(*d); d = d / L
            t = np.clip(((xx - x0) * d[0] + (yy - y0) * d[1]) / L, 0, 1)
            dist = np.hypot(xx - (x0 + t * L * d[0]), yy - (y0 + t * L * d[1]))
            m = dist < w
            col[m] = (96, 84, 52); al[m] = 1
        top = (W / 2, 4 * S); bas = (W / 2 + rng.normal(0, 10 * S), H * 0.86)
        trait(*top, *bas, 2.2 * S)
        fruits = []
        for k in range(int(rng.integers(6, 9))):          # rameaux latéraux de la grappe
            t = 0.15 + 0.7 * k / 8
            px = top[0] + (bas[0] - top[0]) * t; py = top[1] + (bas[1] - top[1]) * t
            sd = 1 if k % 2 else -1
            lg = (1 - t) ** 0.5 * W * 0.25
            trait(px, py, px + sd * lg, py + lg * 0.6, 1.3 * S)
        nf = int(rng.integers(45, 65))
        for j in range(nf):                                 # grappe dense, plus large en haut
            t = rng.uniform(0.08, 0.92) ** 0.8
            cy = top[1] + (bas[1] - top[1]) * t + 14 * S
            half = (W * 0.36) * (1 - 0.75 * t) ** 0.8
            fruits.append((W / 2 + rng.uniform(-1, 1) * half, cy))
        for (fx, fy) in fruits:
            r = rng.uniform(12, 14.5) * S
            d2 = ((xx - fx) ** 2 + (yy - fy) ** 2) / r ** 2
            m = d2 < 1
            h = np.sqrt(np.clip(1 - d2, 0, 1))
            depth = h * r + rng.uniform(0, 3 * S)
            m = m & (depth > z)
            lum = 0.55 + 0.45 * np.clip((-(xx - fx) * 0.5 - (yy - fy) * 0.6) / r * 0.7 + h * 0.6, 0, 1)
            base = np.array([196, 154, 86]) * rng.uniform(0.88, 1.08)
            cc = base[None, None] * lum[..., None]
            cc += 30 * np.exp(-(((xx - fx + 0.35 * r) ** 2 + (yy - fy + 0.4 * r) ** 2) / (0.18 * r) ** 2))[..., None]
            col[m] = cc[m]; al[m] = 1; z = np.where(m, depth, z)
        cell = np.concatenate([col, al[..., None] * 255], -1).reshape(512, S, 256, S, 4).mean((1, 3))
        img[:, c * 256:(c + 1) * 256] = cell
    a = img[..., 3] > 127
    img[~a, :3] = (150, 120, 70)
    return Image.fromarray(img.clip(0, 255).astype(np.uint8), 'RGBA')

def tex_bouquets(feu):
    """Atlas 1024×1024 : 4 bouquets (512×512) de 7-9 feuilles composées vues d'en haut,
    rayonnant depuis le centre (le pétiole au centre) ; pour la version légère."""
    rng = np.random.default_rng(31)
    out = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    cells = [feu.crop(((i % NCOL) * CW, (i // NCOL) * CH, (i % NCOL + 1) * CW, (i // NCOL + 1) * CH)) for i in range(8)]
    proba_b = PROBA.copy(); proba_b[6:] *= 0.5; proba_b /= proba_b.sum()
    for b in range(4):
        cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
        n = int(rng.integers(7, 10)); a0 = rng.uniform(0, 360)
        jeune = b == 3
        for k in range(n):
            i = int(rng.choice(8, p=proba_b))
            if jeune and k % 2 == 0: i = int(rng.choice([4, 5]))
            if not jeune and i in (4, 5) and rng.random() < 0.6: i = int(rng.integers(0, 4))
            Lp = int(250 * rng.uniform(0.85, 1.0)); Wp = int(Lp * CW / CH)
            ecr = rng.uniform(0.7, 1.0)                     # raccourci (feuille qui retombe)
            f = cells[i].resize((Wp, max(8, int(Lp * ecr))), Image.LANCZOS)
            can = Image.new('RGBA', (600, 600), (0, 0, 0, 0))
            can.paste(f, (300 - Wp // 2, 300 - f.size[1]), f)   # base au centre, pointe vers le haut
            can = can.rotate(a0 + k * 360 / n + rng.normal(0, 10), resample=Image.BICUBIC)
            cell.alpha_composite(can.crop((44, 44, 556, 556)))
        out.paste(cell, ((b % 2) * 512, (b // 2) * 512))
    arr = np.asarray(out).astype(np.float32)
    a = arr[..., 3] > 127
    arr[~a, :3] = arr[a][:, :3].mean(0) * 0.8
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8), 'RGBA')

def tex_ecorce(w=256, h=512):
    """Écorce de nhãn : gris-brun, rugueuse, petites plaques / fissures longitudinales irrégulières."""
    rng = np.random.default_rng(5)
    base = rng.normal(0, 1, (h // 4, w // 6))
    a = np.asarray(Image.fromarray(((base - base.min()) / np.ptp(base) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255
    b = rng.normal(0, 1, (h // 24, w // 10))
    b = np.asarray(Image.fromarray(((b - b.min()) / np.ptp(b) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255
    x = np.arange(w)[None, :]
    fiss = np.abs(np.sin(x / w * 2 * math.pi * 9 + 4 * b))
    v = 0.45 * a + 0.35 * fiss ** 0.4 + 0.2 * b
    c0 = np.array([70, 62, 54], np.float32); c1 = np.array([150, 140, 126], np.float32)
    rgb = c0 + (c1 - c0) * v[..., None]
    return Image.fromarray(rgb.clip(0, 255).astype(np.uint8), 'RGB')

# ---------------- géométrie ----------------
class Mesh:
    def __init__(s): s.p, s.n, s.uv, s.i, s.os, s.w, s.m = [], [], [], [], [], [], []
    def add(s, P, N, UV, I, os_=0, W=None, M=None):
        b = sum(len(x) for x in s.p)
        s.p.append(np.asarray(P, np.float32)); s.n.append(np.asarray(N, np.float32))
        s.uv.append(np.asarray(UV, np.float32)); s.i.append(np.asarray(I, np.uint32) + b)
        s.os.append(np.full(len(P), os_, np.int32))
        s.w.append(np.zeros(len(P), np.float32) if W is None else np.asarray(W, np.float32))
        s.m.append(np.zeros((len(P), 2, 3), np.float32) if M is None else np.asarray(M, np.float32))
    def arrays(s):
        c = np.concatenate
        return c(s.p), c(s.n), c(s.uv), c(s.i), c(s.os), c(s.w), c(s.m)

bark, leaves, fruits, than = Mesh(), Mesh(), Mesh(), Mesh()
TEX_THAN = None; THAN_COL = None
OS = []     # par branche secondaire : pivot, direction horizontale, portée

def unit(v): return np.asarray(v, float) / max(np.linalg.norm(v), 1e-9)

def poids(P, os_):
    if os_ == 0: return np.zeros(len(P))
    piv, _, port = OS[os_ - 1]
    d = np.linalg.norm(np.asarray(P) - piv, axis=1)
    return np.clip(d / port, 0, 1) ** 1.2

def frame(t):
    t = unit(t)
    a = np.array([0, 0, 1.]) if abs(t[2]) < 0.9 else np.array([1., 0, 0])
    u = unit(np.cross(t, a)); v = np.cross(t, u)
    return u, v

def tube(pts, radii, sides, os_=0):
    pts = np.asarray(pts, float); P, N, UV, I = [], [], [], []
    vlen = 0
    for k, (c, r) in enumerate(zip(pts, radii)):
        t = pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]
        u, v = frame(t)
        if k: vlen += np.linalg.norm(pts[k] - pts[k - 1]) / (2 * math.pi * max(radii[0], 0.05))
        for j in range(sides + 1):
            a = 2 * math.pi * j / sides
            nn = math.cos(a) * u + math.sin(a) * v
            P.append(c + r * nn); N.append(nn); UV.append((j / sides, vlen * 0.5))
    for k in range(len(pts) - 1):
        for j in range(sides):
            a = k * (sides + 1) + j; b = a + sides + 1
            I += [a, b, a + 1, a + 1, b, b + 1]
    bark.add(P, N, UV, I, os_, poids(P, os_))

# couronne : ovale irrégulier (sert à limiter la croissance et à orienter l'éclairage des feuilles)
C_COUR = np.array([0.0, 6.9, 0.0]); R_COUR = np.array([4.2, 3.6, 4.0])
BOSSES = [(unit(R.normal(0, 1, 3)), R.uniform(-0.12, 0.16)) for _ in range(7)]
def dans_couronne(p):
    q = (p - C_COUR) / R_COUR
    r = np.linalg.norm(q)
    d = q / max(r, 1e-9)
    lim = 1 + sum(b * max(0, np.dot(d, ax)) ** 3 for ax, b in BOSSES)
    return r / lim

def feuille(base, e, os_, L):
    """Une feuille composée : quad (ou 2 quads pliés) texturé, rachis le long de e,
    qui s'étale puis retombe ; face supérieure tournée vers le ciel."""
    h = unit(np.array([e[0], 0, e[2]])) if np.hypot(e[0], e[2]) > 1e-3 else np.array([1.0, 0, 0])
    cote = np.array([-h[2], 0, h[0]])
    roul = math.radians(R.uniform(-22, 22))
    cs = unit(cote * math.cos(roul) + np.array([0, math.sin(roul), 0]))
    e1 = unit(e)
    e2 = unit(e1 + np.array([0, -R.uniform(0.25, 0.6) * (1.5 if SAU else 1), 0]))           # le bout retombe
    mil = base + e1 * L * 0.5; bout = mil + e2 * L * 0.5
    lw = L * (CW / CH) * 0.5
    cell = int(R.choice(len(TEINTES), p=PROBA))
    # les jeunes pousses claires sont au sommet et sur le pourtour de la couronne
    if cell >= 4 and base[1] < C_COUR[1] - 1.0 and R.random() < 0.6: cell = int(R.integers(0, 4))
    c, r = cell % NCOL, cell // NCOL
    u0, u1 = (c + 0.005) / NCOL, (c + 0.995) / NCOL
    vb, vm, vt = (r + 1) / NLIG, (r + 0.5) / NLIG, (r + 0.005) / NLIG
    nf = unit(np.cross(e1, cs))
    if nf[1] < 0: nf = -nf; cs = -cs
    o = unit(base - C_COUR)
    nn = unit(0.55 * nf + 0.45 * o)
    if PHANG:
        P = [base - cs * lw, base + cs * lw, bout - cs * lw, bout + cs * lw]
        UV = [(u0, vb), (u1, vb), (u0, vt), (u1, vt)]; I = [0, 2, 1, 1, 2, 3]
        f = np.array([0, 0, 1, 1])[:, None]
    else:
        P = [base - cs * lw, base + cs * lw, mil - cs * lw, mil + cs * lw, bout - cs * lw, bout + cs * lw]
        UV = [(u0, vb), (u1, vb), (u0, vm), (u1, vm), (u0, vt), (u1, vt)]
        I = [0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5]
        f = np.array([0, 0, 0.5, 0.5, 1, 1])[:, None]
    M = np.zeros((len(P), 2, 3), np.float32)
    for k in range(2):
        M[:, k] = f * nf * R.uniform(-1, 1) * L * 0.3
    leaves.add(P, [nn] * len(P), UV, I, os_, poids(P, os_), M)

def bouquet(p, d, os_):
    """Bouquet de feuilles composées alternes serrées sur les 25 derniers cm du rameau."""
    if NHE:
        carte(p, d, os_); carte(p + R.normal(0, 0.15, 3), d, os_, False); return
    d = unit(d)
    n = max(2, int(round(R.integers(6, 11) * NLA)))
    u, v = frame(d)
    a0 = R.uniform(0, 2 * math.pi)
    for i in range(n):
        s = 0.25 * (1 - i / max(n - 1, 1))                 # du bas vers le bout
        base = p - d * s
        az = a0 + i * math.radians(137.5)
        rad = math.cos(az) * u + math.sin(az) * v
        incl = math.radians(R.uniform(40, 70) if i < n - 1 else R.uniform(5, 25))
        e = unit(d * math.cos(incl) + rad * math.sin(incl))
        e = unit(e + np.array([0, -0.25, 0]) + unit(base - C_COUR) * 0.25)  # s'étale vers l'extérieur
        L = R.uniform(0.30, 0.42) * LATO * (1.3 if SAU else (1.25 if PHUONG else 1))
        feuille(base, e, os_, L)
    if QUA > 0 and R.random() < QUA * (0.5 + 0.8 * max(0, unit(p - C_COUR)[1] + 0.2)):
        chum_qua(p, os_)
    if HOA > 0 and R.random() < HOA * (0.4 + 0.9 * max(0, unit(p - C_COUR)[1] + 0.3)):
        chum_hoa(p, d, os_)

def chum_qua(p, os_):
    """Grappe de nhãn = 2 cartes verticales croisées (4 triangles), texture tex_qua()."""
    w = R.uniform(0.26, 0.34); h = w * 2
    top = p + np.array([0, -0.03, 0])
    az = R.uniform(0, math.pi)
    c = int(R.integers(0, 2)); u0, u1 = c * 0.5 + 0.004, c * 0.5 + 0.496
    for k in range(2):
        e = np.array([math.cos(az + k * math.pi / 2), 0, math.sin(az + k * math.pi / 2)]) * w / 2
        P = [top - e, top + e, top - e - [0, h, 0], top + e - [0, h, 0]]
        nn = unit(np.cross(e, [0, 1, 0]))
        fruits.add(P, [nn] * 4, [(u0, 0), (u1, 0), (u0, 1), (u1, 1)], [0, 2, 1, 1, 2, 3], os_, poids(P, os_))

def chum_hoa(p, d, os_):
    """Chùm hoa phượng = 2 cartes (une presque horizontale sur le dessus, une inclinée)."""
    o = unit(np.array([d[0], 0, d[2]]) + 1e-6)
    sz = R.uniform(0.6, 0.9) * (1.6 if NHE else 1)
    c0 = int(R.integers(0, 2)); u0 = c0 * 0.5
    UV = [(u0 + 0.004, 0.004), (u0 + 0.496, 0.004), (u0 + 0.004, 0.996), (u0 + 0.496, 0.996)]
    c = p + o * (0.3 if NHE else 0.12) + np.array([0, 0.35 if NHE else 0.12, 0])
    for t in (R.uniform(0, 25), R.uniform(45, 70)):
        n = unit(np.array([0, math.cos(math.radians(t)), 0]) + o * math.sin(math.radians(t)))
        a, b = frame(n); r = R.uniform(0, 2 * math.pi)
        a, b = math.cos(r) * a + math.sin(r) * b, -math.sin(r) * a + math.cos(r) * b
        P = [c - a * sz / 2 - b * sz / 2, c + a * sz / 2 - b * sz / 2, c - a * sz / 2 + b * sz / 2, c + a * sz / 2 + b * sz / 2]
        fruits.add(P, [n] * 4, UV, [0, 2, 1, 1, 2, 3], os_, poids(P, os_))
        if NHE: break

def carte(p, d, os_, fruit=True):
    """Version légère : un bouquet = 1 carte (2 triangles) texturée par tex_bouquets()."""
    o = unit(np.array([d[0], 0, d[2]]) + 1e-6)
    t = math.radians(R.uniform(10, 75))
    n = unit(np.array([0, math.cos(t), 0]) + o * math.sin(t))
    a, b = frame(n); r = R.uniform(0, 2 * math.pi)
    a, b = math.cos(r) * a + math.sin(r) * b, -math.sin(r) * a + math.cos(r) * b
    sz = R.uniform(0.75, 1.0) * (1.35 if SAU else (1.2 if PHUONG else 1.0)) * LATO
    c = p + o * 0.1
    P = [c - a * sz / 2 - b * sz / 2, c + a * sz / 2 - b * sz / 2, c - a * sz / 2 + b * sz / 2, c + a * sz / 2 + b * sz / 2]
    k = int(R.integers(0, 4)) if R.random() < 0.85 or SAU else 3
    if SAU and k == 3 and R.random() < 0.5: k = int(R.integers(0, 3))
    u0, v0 = (k % 2) * 0.5, (k // 2) * 0.5
    UV = [(u0 + 0.002, v0 + 0.002), (u0 + 0.498, v0 + 0.002), (u0 + 0.002, v0 + 0.498), (u0 + 0.498, v0 + 0.498)]
    nn = unit(0.6 * n + 0.4 * unit(c - C_COUR))
    M = np.zeros((4, 2, 3), np.float32)
    for j in range(2):
        M[:, j] = n * R.uniform(-1, 1, 4)[:, None] * sz * 0.12
    leaves.add(P, [nn] * 4, UV, [0, 2, 1, 1, 2, 3], os_, poids(P, os_), M)
    if fruit and HOA > 0 and R.random() < 0.8 * HOA * (0.4 + 0.9 * max(0, unit(p - C_COUR)[1] + 0.3)):
        chum_hoa(p, d, os_)
    if fruit and QUA > 0 and not SAU and R.random() < 0.6 * QUA * (0.5 + 0.8 * max(0, unit(p - C_COUR)[1] + 0.2)):
        chum_qua(p + o * 0.15, os_)

def branche(p0, d, L, r0, prof, os_):
    """Branche montante qui s'étale vers l'extérieur de la couronne ; rameaux latéraux,
    fourche au bout ; bouquet de feuilles au bout des rameaux fins."""
    if prof == 1 and VENT_OS:
        OS.append((p0.copy(), unit(np.array([d[0], 0, d[2]]) + 1e-6), L * 2.2 + 0.5)); os_ = len(OS)
    nseg = ([3, 3, 2, 2, 1, 1] if NHE else [5, 4, 3, 2, 2, 2])[prof]
    pts, rad = [p0.copy()], [r0]
    p = p0.copy(); dd = unit(d)
    for k in range(1, nseg + 1):
        f = k / nseg
        out_ = unit(np.array([p[0], 0, p[2]]) + 1e-6)
        trop = np.array([0, [0.05, 0.03, -0.02, -0.06, -0.09, -0.1][prof], 0]) + out_ * [0.06, 0.06, 0.04, 0.02, 0, 0][prof]
        if dans_couronne(p) > 0.9:                         # près du bord : se recourbe
            trop = trop + unit(C_COUR - p) * 0.12
        dd = unit(dd + trop + R.normal(0, 0.07, 3))
        p = p + dd * L / nseg
        pts.append(p.copy()); rad.append(max(r0 * (1 - 0.4 * f), 0.006))
    if not (NHE and prof >= 4): tube(pts, rad, ([6, 4, 3, 3, 3, 3] if NHE else [8, 6, 4, 3, 3, 3])[prof], os_)
    if NHE and prof >= 2:
        for q in pts[1:]: bouquet(q, dd, os_)
    fin = dans_couronne(p) > 1.0 or prof >= PROF_MAX
    if prof >= 2 or fin:
        bouquet(p, dd, os_)
    if fin: return
    # rameaux latéraux le long de la branche (remplissent l'intérieur de la couronne)
    for k in range(1, nseg):
        if R.random() < [0.7, 0.85, 0.85, 0.75, 0.5, 0][prof] and pts[k][1] > 3.6:
            side = unit(np.cross(dd, R.normal(0, 1, 3)))
            sd = unit(dd * 0.45 + side + np.array([0, 0.1, 0]))
            branche(pts[k], sd, L * R.uniform(0.35, 0.55), rad[k] * 0.55, min(prof + 2, PROF_MAX), os_)
    nb = 3 if R.random() < 0.45 else 2
    u, v = frame(dd); az0 = R.uniform(0, 2 * math.pi)
    for b in range(nb):
        az = az0 + 2 * math.pi * b / nb
        ang = math.radians(R.uniform(22, 40))
        nd = unit(dd * math.cos(ang) + (math.cos(az) * u + math.sin(az) * v) * math.sin(ang))
        branche(p, nd, L * R.uniform(0.62, 0.8), rad[-1] * 0.78, prof + 1, os_)

VENT_OS = True
PROF_MAX = 5
if SUPPORT:
    # tronc + charpente faits par Tripo (GLB sans feuilles) : mis à l'échelle (CAO m de haut), pied en (0,0,0),
    # couronne élargie de ETIRE au-dessus de la fourche ; bouquets de feuilles sur les sommets des rameaux
    import trimesh
    sc_ = trimesh.load(SUPPORT)
    g = sc_.to_geometry() if hasattr(sc_, 'to_geometry') else sc_
    V = np.asarray(g.vertices, float); F = np.asarray(g.faces)
    COLT = None
    if hasattr(g.visual, 'uv') and g.visual.uv is not None:
        UVt = np.asarray(g.visual.uv, float) * [1, -1] + [0, 1];   # trimesh retourne v
        TEX_THAN = g.visual.material.baseColorTexture
    else:        # tronc allégé (than_nhe.py) : couleurs de sommets
        COLT = np.asarray(g.visual.vertex_colors)[:, :4].astype(float); COLT[:, :3] = (COLT[:, :3] / 255) ** 2.2 * 255; COLT = COLT.round().astype(np.uint8);   # sRGB -> linéaire (COLOR_0)
        UVt = np.zeros((len(g.vertices), 2))
    V -= [0, V[:, 1].min(), 0]
    V *= CAO / V[:, 1].max()
    pied = V[V[:, 1] < 0.3]; V -= [pied[:, 0].mean(), 0, pied[:, 2].mean()]
    y = V[:, 1] / CAO
    k = 1 + (ETIRE - 1) * np.clip((y - 0.25) / 0.3, 0, 1) ** 2
    V[:, 0] *= k; V[:, 2] *= k
    V[:, 1] -= 0.05                     # pied un peu enterré
    tm = trimesh.Trimesh(V, F, process=False)
    N = np.asarray(tm.vertex_normals, float)
    rr = np.hypot(V[:, 0], V[:, 2]); H = V[:, 1].max()
    C_COUR = np.array([0, 0.62 * H, 0]); R_COUR = np.array([rr.max(), 0.4 * H, rr.max()])
    # sommets des rameaux : loin de l'axe ou en haut, pas sur le tronc
    PTS = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--points=')), None)
    if PTS:      # points d'accroche pris sur le tronc complet (le tronc allégé a trop peu de sommets)
        g2 = trimesh.load(PTS); g2 = g2.to_geometry() if hasattr(g2, 'to_geometry') else g2
        V2 = np.asarray(g2.vertices, float); V2 -= [0, V2[:, 1].min(), 0]; V2 *= CAO / V2[:, 1].max()
        p2 = V2[V2[:, 1] < 0.3]; V2 -= [p2[:, 0].mean(), 0, p2[:, 2].mean()]
        k2 = 1 + (ETIRE - 1) * np.clip((V2[:, 1] / CAO - 0.25) / 0.3, 0, 1) ** 2
        V2[:, 0] *= k2; V2[:, 2] *= k2; V2[:, 1] -= 0.05
    else:
        V2 = V
    rr2 = np.hypot(V2[:, 0], V2[:, 2])
    cand = V2[((rr2 > 0.33 * rr.max()) | (V2[:, 1] > 0.80 * H)) & (rr2 > 0.8) & (V2[:, 1] > 0.38 * H)]
    _ = V[((rr > 0.33 * rr.max()) | (V[:, 1] > 0.80 * H)) & (rr > 0.8) & (V[:, 1] > 0.38 * H)]
    R.shuffle(cand)
    choisis, grille = [], set()
    for q in cand:
        key = tuple((q // PAS).astype(int))
        if key in grille: continue
        grille.add(key); choisis.append(q)
    choisis = np.array(choisis)
    X = choisis * [1, 0.5, 1]; NBO = 12
    Cc = X[R.choice(len(X), NBO, replace=False)]
    for _ in range(25):
        lab = np.argmin(((X[:, None] - Cc[None]) ** 2).sum(-1), 1)
        Cc = np.array([X[lab == j].mean(0) if np.any(lab == j) else Cc[j] for j in range(NBO)])
    for j in range(NBO):
        gq = choisis[lab == j]
        if not len(gq): gq = choisis[:1]
        cg = gq.mean(0); piv = np.array([cg[0] * 0.25, cg[1] * 0.75, cg[2] * 0.25])
        OS.append((piv, unit(np.array([cg[0], 0, cg[2]]) + 1e-6), np.linalg.norm(cg - piv) * 1.3 + 0.5))
    # le bois suit l'os du groupe le plus proche (poids selon la distance au pivot)
    labv = np.argmin((((V * [1, 0.5, 1])[:, None] - Cc[None]) ** 2).sum(-1), 1)
    osv = labv + 1
    wv = np.zeros(len(V))
    for j in range(NBO):
        m = osv == j + 1
        wv[m] = poids(V[m], j + 1) * np.clip((V[m, 1] - 0.3 * H) / (0.2 * H), 0, 1)
    than.p.append(V.astype(np.float32)); than.n.append(N.astype(np.float32)); than.uv.append(UVt.astype(np.float32))
    than.i.append(F.ravel().astype(np.uint32)); than.os.append(osv.astype(np.int32)); than.w.append(wv.astype(np.float32))
    than.m.append(np.zeros((len(V), 2, 3), np.float32))
    THAN_COL = COLT
    for q, j in zip(choisis, lab):
        o = np.array([q[0], 0, q[2]]); o = unit(o + R.normal(0, 0.35, 3) * [1, 0, 1]) if np.linalg.norm(o) > 0.1 else unit(R.normal(0, 1, 3) * [1, 0, 1])
        bouquet(q + o * 0.12, o + np.array([0, R.uniform(0.2, 0.7), 0]), j + 1)
    print(f'support : {len(V)} sommets, {len(F)} triangles, {len(choisis)} bouquets, haut {H:.1f} m, large {2 * rr.max():.1f} m')
else:
    # tronc : droit, légère inclinaison, empattement au pied ; se divise vers 3 m
    H_TR = R.uniform(2.8, 3.3)
    tp, tr = [np.array([0, -0.3, 0.])], [0.30]
    lean = unit(np.array([R.normal(0, 1), 0, R.normal(0, 1)])) * 0.12
    for k in range(9):
        t = k / 8
        tp.append(np.array([0.0, H_TR * t, 0.0]) + lean * t * t + np.array([0.03 * math.sin(t * 5), 0, 0.03 * math.cos(t * 4)]))
        tr.append(0.17 * (1 - 0.25 * t) + (0.07 if k == 0 else 0))
    tube(tp, tr, 12, 0)
    top = tp[-1]
    # 2-3 charpentières montantes (55-72° au-dessus de l'horizontale)
    nch = 3 if R.random() < 0.6 else 2
    az0 = R.uniform(0, 2 * math.pi)
    for b in range(nch):
        az = az0 + 2 * math.pi * b / nch + R.normal(0, 0.25)
        el = math.radians(R.uniform(55, 72))
        d = np.array([math.cos(az) * math.cos(el), math.sin(el), math.sin(az) * math.cos(el)])
        branche(top - np.array([0, 0.05, 0]), d, R.uniform(2.3, 2.9), 0.12, 0, 0)
    # 1-2 branches basses latérales (comme sur la photo, côté gauche)
    for b in range(int(R.integers(1, 3))):
        y = R.uniform(2.3, 2.8)
        az = R.uniform(0, 2 * math.pi)
        el = math.radians(R.uniform(30, 45))
        d = np.array([math.cos(az) * math.cos(el), math.sin(el), math.sin(az) * math.cos(el)])
        k = min(int(y / H_TR * 8), 7)
        branche(tp[1 + k], d, R.uniform(1.6, 2.0), 0.06, 1, 0)

# ---------------- écriture GLB ----------------
def png(im):
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()
def jpg(im):
    b = io.BytesIO(); im.save(b, 'JPEG', quality=88); return b.getvalue()

bin_ = bytearray(); views = []; accs = []
def view(data, target=None):
    while len(bin_) % 4: bin_.append(0)
    off = len(bin_); bin_.extend(data)
    v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
    if target: v['target'] = target
    views.append(v); return len(views) - 1
def acc(arr, typ, ctype, target):
    v = view(arr.tobytes(), target)
    a = {'bufferView': v, 'componentType': ctype, 'count': len(arr), 'type': typ}
    if typ == 'VEC3': a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    accs.append(a); return len(accs) - 1

def quat(ax, a):
    ax = unit(ax)
    return np.concatenate([ax * math.sin(a / 2), [math.cos(a / 2)]])
def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return np.array([w1*x2 + x1*w2 + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2 + z1*x2,
                     w1*z2 + x1*y2 - y1*x2 + z1*w2, w1*w2 - x1*x2 - y1*y2 - z1*z2])

meshes = []; nodes = [{'name': 'cay_nhan', 'children': []}]; stats = {}
skins, anims = [], []
mesh_nodes = {}
NB = len(OS)
LISTE = [m for m in (('vo_cay', bark, 0), ('than', than, 3), ('la', leaves, 1), ('hoa' if PHUONG else 'qua', fruits, 2)) if m[1].p]
if VENT:
    jroot = 1 + len(LISTE)
for name, m, mat in LISTE:
    P, N, UV, I, OSV, W, MT = m.arrays()
    N = np.nan_to_num(N); nl = np.linalg.norm(N, axis=1, keepdims=True); N = np.where(nl > 1e-6, N / np.maximum(nl, 1e-9), [0, 1, 0])
    attr = {'POSITION': acc(P, 'VEC3', 5126, 34962), 'NORMAL': acc(N.astype(np.float32), 'VEC3', 5126, 34962)}
    if name == 'than' and THAN_COL is not None:
        attr['COLOR_0'] = acc(np.ascontiguousarray(THAN_COL), 'VEC4', 5121, 34962); accs[attr['COLOR_0']]['normalized'] = True
    else:
        attr['TEXCOORD_0'] = acc(UV, 'VEC2', 5126, 34962)
    prim = {'attributes': attr, 'indices': acc(I, 'SCALAR', 5125, 34963), 'material': mat}
    mesh = {'name': name, 'primitives': [prim]}
    node = {'name': name, 'mesh': len(meshes)}
    if VENT:
        J = np.zeros((len(P), 4), np.uint8); J[:, 1] = OSV
        w8 = np.round(W * 255).astype(np.uint8); w8[OSV == 0] = 0
        WT = np.zeros((len(P), 4), np.uint8); WT[:, 0] = 255 - w8; WT[:, 1] = w8
        attr['JOINTS_0'] = acc(J, 'VEC4', 5121, 34962); attr['WEIGHTS_0'] = acc(WT, 'VEC4', 5121, 34962)
        accs[attr['WEIGHTS_0']]['normalized'] = True
        node['skin'] = 0
        if name == 'la':
            prim['targets'] = [{'POSITION': acc(np.ascontiguousarray(MT[:, k]), 'VEC3', 5126, 34962)} for k in range(2)]
            mesh['weights'] = [0.0, 0.0]
            mesh['extras'] = {'targetNames': ['run_a', 'run_b']}
    mesh_nodes[name] = len(nodes)
    nodes[0]['children'].append(len(nodes)); nodes.append(node)
    meshes.append(mesh)
    stats[name] = len(I) // 3

if VENT:
    assert jroot == len(nodes)
    joints = [jroot] + [jroot + 1 + j for j in range(NB)]
    ibm = [np.eye(4, dtype=np.float32)]
    for piv, _, _ in OS:
        M = np.eye(4, dtype=np.float32); M[:3, 3] = -piv; ibm.append(M)
    ibm = np.array([M.T.ravel() for M in ibm], np.float32)
    skins.append({'joints': joints, 'skeleton': jroot, 'inverseBindMatrices': acc(ibm, 'MAT4', 5126, None)})
    nodes[0]['children'].append(jroot)
    nodes.append({'name': 'os_goc', 'children': joints[1:]})
    for j, (piv, dh, _) in enumerate(OS):
        nodes.append({'name': f'canh_{j+1:02d}', 'translation': [float(v) for v in piv]})
    times = np.arange(0, TBOUCLE + 1e-6, 0.2, dtype=np.float32)
    ta = acc(times, 'SCALAR', 5126, None); accs[ta]['min'] = [0.0]; accs[ta]['max'] = [float(TBOUCLE)]
    tf = np.arange(0, TBOUCLE + 1e-6, 0.04, dtype=np.float32)
    tfa = acc(tf, 'SCALAR', 5126, None); accs[tfa]['min'] = [0.0]; accs[tfa]['max'] = [float(TBOUCLE)]
    wd = unit([1.0, 0, 0.3])          # vent dominant
    par = []
    for j, (piv, dh, _) in enumerate(OS):
        par.append(dict(A1=math.radians(R.uniform(0.9, 1.6)), A2=math.radians(R.uniform(0.4, 0.8)),
                        A3=math.radians(R.uniform(0.5, 1.0)), A4=math.radians(R.uniform(0.5, 0.9)),
                        n=(int(R.integers(2, 4)), int(R.integers(4, 7)), int(R.integers(2, 5)), int(R.integers(10, 15))),
                        f=R.uniform(0, 2 * math.pi, 4), face=float(np.dot(dh, wd))))
    for nom, k, flutter, fw, (c1, c2) in (('gio_nhe', 1.0, 0.0, 0.45, (13, 17)), ('gio_manh', 3.0, 1.6, 1.3, (29, 37))):
        chans, samps = [], []
        for j, (P_, (piv, dh, _)) in enumerate(zip(par, OS)):
            n1, n2, n3, n4 = P_['n']; f1, f2, f3, f4 = P_['f']
            axb = np.cross([0, 1.0, 0], dh)
            if np.linalg.norm(axb) < 1e-6: axb = np.array([1.0, 0, 0])
            Q = []
            for t in times:
                u = 2 * math.pi * t / TBOUCLE
                raf = 0.7 + 0.3 * math.sin(u + 0.5 * j / max(NB, 1))
                a1 = k * raf * (P_['A1'] * (0.4 + 0.6 * math.sin(n1 * u + f1)) * (1 + 0.4 * P_['face']) + P_['A2'] * math.sin(n2 * u + f2))
                a1 += flutter * P_['A4'] * math.sin(n4 * u + f4)
                a2 = k * P_['A3'] * math.sin(n3 * u + f3)
                Q.append(qmul(quat(axb, a1), quat([0, 1.0, 0], a2)))
            qa = acc(np.array(Q, np.float32), 'VEC4', 5126, None)
            samps.append({'input': ta, 'output': qa, 'interpolation': 'LINEAR'})
            chans.append({'sampler': len(samps) - 1, 'target': {'node': jroot + 1 + j, 'path': 'rotation'}})
        if 'la' in mesh_nodes:
            u = 2 * math.pi * tf / TBOUCLE
            wa = fw * (0.6 + 0.4 * np.sin(u * 2)) * np.sin(c1 * u)
            wb = fw * (0.6 + 0.4 * np.cos(u * 3)) * np.sin(c2 * u + 1.3)
            wo = np.stack([wa, wb], 1).astype(np.float32).ravel()
            oa = view(wo.tobytes()); accs.append({'bufferView': oa, 'componentType': 5126, 'count': len(wo), 'type': 'SCALAR'})
            samps.append({'input': tfa, 'output': len(accs) - 1, 'interpolation': 'LINEAR'})
            chans.append({'sampler': len(samps) - 1, 'target': {'node': mesh_nodes['la'], 'path': 'weights'}})
        anims.append({'name': nom, 'channels': chans, 'samplers': samps})

FEU = tex_feuilles()
img_b = view(jpg(tex_ecorce())); img_f = view(png(tex_bouquets(FEU) if NHE else FEU))
img_q = view(png(tex_hoa() if PHUONG else tex_qua())) if fruits.p else img_b
img_t = view(jpg(TEX_THAN.convert('RGB'))) if TEX_THAN is not None else img_b
P_all = np.concatenate([m.arrays()[0] for _, m, _ in LISTE])
gl = {
    'asset': {'version': '2.0', 'generator': 'nhan.py (visite-lycee)'},
    'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': nodes, 'meshes': meshes,
    'materials': [
        {'name': 'vo_cay_nhan', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 1}},
        {'name': 'la_nhan', 'alphaMode': 'MASK', 'alphaCutoff': 0.3 if PHUONG else 0.5, 'doubleSided': True,
         'emissiveTexture': {'index': 1}, 'emissiveFactor': [0.22, 0.24, 0.18],
         'pbrMetallicRoughness': {'baseColorTexture': {'index': 1}, 'metallicFactor': 0, 'roughnessFactor': 0.5}},
        {'name': 'hoa_phuong' if PHUONG else 'qua_nhan', 'emissiveFactor': [0.25, 0.08, 0.05] if PHUONG else [0, 0, 0], 'emissiveTexture': {'index': 3}, 'alphaMode': 'MASK', 'alphaCutoff': 0.3 if PHUONG else 0.5, 'doubleSided': True,
         'pbrMetallicRoughness': {'baseColorTexture': {'index': 3}, 'metallicFactor': 0, 'roughnessFactor': 0.7}},
        ({'name': 'than_tripo', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 2}, 'metallicFactor': 0, 'roughnessFactor': 1}} if THAN_COL is None else
         {'name': 'than_tripo', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 1}})],
    'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497},
                 {'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
    'images': [{'bufferView': img_b, 'mimeType': 'image/jpeg'}, {'bufferView': img_f, 'mimeType': 'image/png'}, {'bufferView': img_t, 'mimeType': 'image/jpeg'}, {'bufferView': img_q, 'mimeType': 'image/png' if fruits.p else 'image/jpeg'}],
    'textures': [{'sampler': 0, 'source': 0}, {'sampler': 1, 'source': 1}, {'sampler': 1, 'source': 2}, {'sampler': 1, 'source': 3}],
    'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': 0}],
}
if skins: gl['skins'] = skins
if anims: gl['animations'] = anims
while len(bin_) % 4: bin_.append(0)
gl['buffers'][0]['byteLength'] = len(bin_)
js = json.dumps(gl, separators=(',', ':')).encode()
js += b' ' * ((4 - len(js) % 4) % 4)
with open(out, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bin_)))
    f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bin_)
ext = P_all.max(0) - P_all.min(0)
print(f'{out}: {stats} triangles, {len(leaves.p)} feuilles, {NB} os, taille {ext.round(1)} m, haut {P_all[:,1].max():.1f} m, {(12+8+len(js)+8+len(bin_))//1024} Ko')
if '--tex' in sys.argv:
    FEU.save(out.replace('.glb', '_tex.png')); (tex_hoa().save(out.replace('.glb', '_hoa.png')) if PHUONG else None); tex_bouquets(FEU).save(out.replace('.glb', '_bq.png')); tex_qua().save(out.replace('.glb', '_qua.png'))
