# Fiche d'analyse (modèle A_189_v4) de la maison verte : photo redressée + coupe de profil + légende
from PIL import Image, ImageDraw, ImageFont
SRC = '/mnt/project-files/Map-ecole/releve/maison_hong/facade_chatgpt.png'
OUT = '/mnt/project-files/Map-ecole/releve/maison_hong/fiche_maison_hong.png'
PPM = 182.0            # px par mètre (étage 3,3 m = 600 px mesurés)
PPMX = 182.0
X0 = 55                # bord gauche du mur dans l'image (px) ; mur 55..670 = 3,38 m
H_IMG = 2170
Z0PX = 2170
def zpx(z): return Z0PX - z * PPM
def xpx(x): return X0 + x * PPMX
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
# éléments : code, couleur, type, (x0,z0,x1,z1) en m, saillie, note
EL = [
 ('1', (220, 60, 120), 'Fronton sculpté', (0, 10.77, 3.38, 11.92), '0', 'panneau à ciel transparent au-dessus de la corniche'),
 ('2', (90, 90, 90), 'Corniche', (0, 10.38, 3.38, 10.77), '+0,30 m', 'dalle sur toute la largeur'),
 ('3', (30, 110, 170), 'Colonnes de la loggia (2)', (.1, 8.08, .45, 10.38), '0 (Ø 0,30)', 'au nu de la façade'),
 ('4', (40, 160, 90), 'Loggia du dernier niveau', (.44, 8.08, 2.97, 10.38), '-1,50 m', 'fond et plafond enduit rose clair'),
 ('5', (240, 150, 30), 'Dalle de terrasse + balustres', (0, 7.75, 3.38, 9.0), '+0,30 m', 'dalle 0,33 m à 8,08 m, balustres 0,9 m (photo réelle)'),
 ('6', (200, 40, 40), 'Portes-fenêtres (2)', (.58, 4.84, 2.97, 7.25), '-0,20 m', 'imposte comprise'),
 ('7', (240, 150, 30), 'Balconnets en fer (2)', (.53, 4.84, 3.02, 5.75), '+0,30 m', 'dalle 0,12 m + grille 0,9 m (photo réelle)'),
 ('8', (140, 60, 200), 'Frise ornée', (0, 3.19, 3.38, 4.78), 'texture', '< 5 cm : reste dans le dessin'),
 ('9', (40, 160, 90), 'Imposte verte RDC', (.58, 2.58, 2.83, 2.91), '-0,10 m', ''),
 ('10', (200, 40, 40), 'Grille accordéon RDC', (.58, 0, 2.83, 2.58), '-0,30 m', 'plan en retrait, même texture'),
 ('11', (120, 120, 120), 'Pilastres, encadrements', (0, 0, .58, 3.19), 'texture', '< 5 cm'),
]
im = Image.open(SRC).convert('RGB')
W, H = 725 + 1000 + 1120, H_IMG + 300
fi = Image.new('RGB', (W, H), (250, 250, 248)); d = ImageDraw.Draw(fi)
d.text((30, 20), 'Fiche façade — maison rose (dessin ChatGPT + photo réelle pour la loggia et les balcons) — 182 px/m, mur 3,38 m', font=F(34, True), fill=(20, 20, 20))
d.text((30, 64), 'Photo redressée (gauche) · coupe de profil à la même échelle (milieu) · légende (droite). Hauteurs en m depuis le trottoir.', font=F(26), fill=(70, 70, 70))
OY = 150
fi.paste(im, (0, OY))
for code, col, typ, (x0, z0, x1, z1), sa, note in EL:
    bb = [xpx(x0), OY + zpx(z1), xpx(x1), OY + zpx(z0)]
    bb = [max(0, bb[0]), max(OY, bb[1]), min(724, bb[2]), min(OY + H_IMG, bb[3])]
    d.rectangle(bb, outline=col, width=5)
    d.rectangle([bb[0], bb[1], bb[0] + 52, bb[1] + 40], fill=col)
    d.text((bb[0] + 8, bb[1] + 4), code, font=F(30, True), fill='white')
# ---- coupe de profil
SX = 725 + 80; nu = SX + 300
def px(dm): return nu + dm * PPM
for z, lab in [(0, '0,00'), (4.84, '4,84'), (8.08, '8,08'), (10.77, '10,77'), (11.92, '11,92')]:
    y = OY + zpx(z); d.line([(SX, y), (SX + 900, y)], fill=(200, 200, 200), width=2); d.text((SX, y - 34), lab + ' m', font=F(26), fill=(60, 60, 60))
d.rectangle([px(-.4), OY + zpx(10.77), px(0), OY + zpx(0)], fill=(240, 220, 214), outline=(40, 40, 40), width=3)
for y in range(int(OY + zpx(10.77)), int(OY + zpx(0)), 24): d.line([(px(-.4), y), (px(0), y - 24)], fill=(160, 130, 125), width=1)
d.rectangle([px(-1.5), OY + zpx(10.38), px(0), OY + zpx(8.08)], fill=(250, 250, 248), outline=(40, 160, 90), width=3)
d.text((px(-1.45), OY + zpx(9.3)), 'loggia 1,50 m', font=F(24), fill=(40, 160, 90))
d.rectangle([px(0), OY + zpx(8.08), px(.3), OY + zpx(7.75)], fill=(240, 150, 30), outline=(0, 0, 0), width=2)
d.rectangle([px(.22), OY + zpx(8.98), px(.3), OY + zpx(8.08)], fill=(255, 255, 255), outline=(0, 0, 0), width=2)
d.text((px(.4), OY + zpx(8.6)), 'balustres 0,9 m', font=F(24), fill=(0, 0, 0))
d.rectangle([px(-.15), OY + zpx(10.38), px(.15), OY + zpx(8.08)], fill=(30, 110, 170), outline=(0, 0, 0), width=2)
d.text((px(.4), OY + zpx(9.8)), 'colonne Ø 0,30', font=F(24), fill=(0, 0, 0))
d.rectangle([px(0), OY + zpx(10.77), px(.3), OY + zpx(10.38)], fill=(90, 90, 90), outline=(0, 0, 0), width=2)
d.text((px(.4), OY + zpx(10.6)), 'corniche 0,30 m', font=F(24), fill=(0, 0, 0))
d.rectangle([px(-.1), OY + zpx(11.92), px(0), OY + zpx(10.77)], fill=(220, 60, 120), outline=(0, 0, 0), width=2)
d.text((px(.4), OY + zpx(11.4)), 'fronton : panneau', font=F(24), fill=(0, 0, 0))
d.rectangle([px(0), OY + zpx(4.84), px(.3), OY + zpx(4.72)], fill=(240, 150, 30), outline=(0, 0, 0), width=2)
d.rectangle([px(.26), OY + zpx(5.74), px(.3), OY + zpx(4.84)], fill=(40, 40, 40))
d.text((px(.4), OY + zpx(5.3)), 'balconnet fer 0,30 m', font=F(24), fill=(0, 0, 0))
for z0, z1, dep, lab in [(4.84, 7.25, .2, 'retrait 0,20'), (0, 2.58, .3, 'retrait 0,30')]:
    d.rectangle([px(-dep), OY + zpx(z1), px(0), OY + zpx(z0)], fill=(250, 250, 248), outline=(200, 40, 40), width=3)
    d.text((px(-.4) - 190, OY + zpx((z0 + z1) / 2)), lab, font=F(24), fill=(200, 40, 40))
d.line([(SX, OY + zpx(0)), (SX + 900, OY + zpx(0))], fill=(0, 0, 0), width=4)
d.text((px(.6), OY + zpx(0) + 10), 'trottoir (continu)', font=F(24), fill=(0, 0, 0))
d.line([(px(.4), OY + zpx(1.6)), (px(1.4), OY + zpx(1.6))], fill=(0, 0, 0), width=4); d.text((px(.65), OY + zpx(1.6) - 36), '1 m', font=F(26, True), fill=(0, 0, 0))
d.text((SX, OY + 10), 'COUPE DE PROFIL', font=F(30, True), fill=(20, 20, 20))
# ---- légende
LX = 725 + 1000 + 20; y = OY + 10
d.text((LX, y), 'LÉGENDE', font=F(30, True), fill=(20, 20, 20)); y += 52
for code, col, typ, box, sa, note in EL:
    d.rectangle([LX, y, LX + 52, y + 40], fill=col); d.text((LX + 8, y + 4), code, font=F(28, True), fill='white')
    d.text((LX + 66, y + 2), '%s  —  saillie %s' % (typ, sa), font=F(26, True), fill=(20, 20, 20))
    if note: d.text((LX + 66, y + 38), note, font=F(23), fill=(80, 80, 80))
    y += 84
y += 20
d.text((LX, y), 'OPTIONS RETENUES (défauts du skill)', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['O1 trottoir : continu (rue Thanh Niên)', 'O2 petits reliefs : non', 'O3 casquette RDC : non',
          'O4 marches : aucune visible', 'O5 nettoyage : rien ; loggia, balustres et balconnets pris sur la photo réelle']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
y += 20
d.text((LX, y), 'À CONFIRMER', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['• largeur du mur : 3,38 m déduite (étage 3,3 m) ; RDC + frise = 4,84 m', '• profondeur de la loggia : 1,5 m (supposée)', '• emplacement supposé : maison « d » de Thanh Niên, juste après le restaurant coréen (capture Street View)',
          '• l’arbre qui était devant est déplacé devant la maison voisine']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
y += 20
d.text((LX, y), 'BUDGET BRUSHES', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['façade + retraits ≈ 16 · loggia : colonnes 2, dalle 1, balustres 3 · corniche 1', 'balconnets 2 × 4 = 8 · fronton 1  →  ≈ 32 brushes']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
fi.save(OUT); print(OUT, fi.size)
