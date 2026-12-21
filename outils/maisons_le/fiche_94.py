# Fiche d'analyse (modèle A_189_v4) de la maison verte : photo redressée + coupe de profil + légende
from PIL import Image, ImageDraw, ImageFont
SRC = '/mnt/project-files/Map-ecole/releve/maison_94/facade_chatgpt.png'
OUT = '/mnt/project-files/Map-ecole/releve/maison_94/fiche_maison_94.png'
PPM = 136.0            # px par mètre (RDC 3,6 m = 490 px mesurés)
PPMX = 136.0
X0 = 40                # bord gauche du mur dans l'image (px) ; mur 40..810 = 5,66 m
H_IMG = 1864
Z0PX = 1770            # sol (haut du carrelage dessiné)
def zpx(z): return Z0PX - z * PPM
def xpx(x): return X0 + x * PPMX
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
# éléments : code, couleur, type, (x0,z0,x1,z1) en m, saillie, note
EL = [
 ('1', (220, 60, 120), 'Pignon / toit', (0, 11.5, 5.66, 13.0), '0', 'panneau à ciel transparent au-dessus de la corniche'),
 ('2', (90, 90, 90), 'Corniche', (0, 11.06, 5.66, 11.5), '+0,30 m', 'dalle 0,44 m sur toute la largeur'),
 ('3', (30, 110, 170), 'Colonnes (2)', (2.0, 0, 2.35, 11.45), '+0,50 m', 'rondes 0,30 m, sur toute la hauteur, au nu des balcons'),
 ('4', (240, 150, 30), 'Balcon étage 2 cintré', (1.91, 7.0, 5.04, 8.2), '+0,70 m', 'dalle 0,18 m à 7,13 m, chanfreins 0,45 m, balustres 0,9 m'),
 ('5', (240, 150, 30), 'Balcon étage 1 cintré', (1.91, 3.45, 5.04, 4.7), '+0,70 m', 'dalle 0,18 m à 3,60 m, idem'),
 ('6', (140, 60, 200), 'Entablement du fronton', (1.54, 3.55, 5.66, 3.75), '+0,25 m', 'le fronton triangulaire reste en texture'),
 ('7', (40, 160, 90), 'Fenêtres entre colonnes', (2.32, 4.8, 4.78, 9.49), '-0,15 m', '3 par étage (arc central)'),
 ('8', (40, 160, 90), 'Fenêtres de gauche', (.37, 4.93, 1.36, 10.0), '-0,10 m', '2 fenêtres en arc'),
 ('9', (200, 40, 40), 'Porte en arc + porte de gauche', (.37, 0, 4.63, 3.3), '-0,25 / -0,20 m', 'plans en retrait, même texture'),
 ('10', (200, 90, 40), 'Auvents de tuiles (2)', (.15, 3.2, 1.47, 7.1), '+0,50 m', 'pente 0,35 m, tuiles'),
 ('11', (120, 120, 120), 'Bandeaux de brique, pilastres', (0, 0, .35, 11.0), 'texture', '< 5 cm'),
 ('12', (60, 60, 60), 'Cour + clôture (photo réelle)', (0, 0, 5.66, 2.2), 'recul 2,0 m', '3 piliers 0,4 m h 2,0 m à chapeau de tuiles, portails à barreaux 1,7 m, sol carrelé, 2 buissons'),
]
im = Image.open(SRC).convert('RGB')
W, H = 851 + 1000 + 1120, H_IMG + 300
fi = Image.new('RGB', (W, H), (250, 250, 248)); d = ImageDraw.Draw(fi)
d.text((30, 20), 'Fiche façade — maison n° 94 (dessin ChatGPT + photo réelle pour les balcons et la cour) — 136 px/m, mur 5,66 m', font=F(34, True), fill=(20, 20, 20))
d.text((30, 64), 'Photo redressée (gauche) · coupe de profil à la même échelle (milieu) · légende (droite). Hauteurs en m depuis le trottoir.', font=F(26), fill=(70, 70, 70))
OY = 150
fi.paste(im, (0, OY))
for code, col, typ, (x0, z0, x1, z1), sa, note in EL:
    bb = [xpx(x0), OY + zpx(z1), xpx(x1), OY + zpx(z0)]
    bb = [max(0, bb[0]), max(OY, bb[1]), min(842, bb[2]), min(OY + H_IMG, bb[3])]
    d.rectangle(bb, outline=col, width=5)
    d.rectangle([bb[0], bb[1], bb[0] + 52, bb[1] + 40], fill=col)
    d.text((bb[0] + 8, bb[1] + 4), code, font=F(30, True), fill='white')
# ---- coupe de profil : x = 0 au nu de la façade (en retrait de 2 m), rue à droite
SX = 725 + 80; nu = SX + 300
def px(dm): return nu + dm * PPM
for z, lab in [(0, '0,00'), (3.6, '3,60'), (7.13, '7,13'), (11.5, '11,50'), (13.0, '13,00')]:
    y = OY + zpx(z); d.line([(SX, y), (SX + 900, y)], fill=(200, 200, 200), width=2); d.text((SX, y - 34), lab + ' m', font=F(26), fill=(60, 60, 60))
d.rectangle([px(-.4), OY + zpx(11.5), px(0), OY + zpx(0)], fill=(230, 230, 226), outline=(40, 40, 40), width=3)
for y in range(int(OY + zpx(11.5)), int(OY + zpx(0)), 24): d.line([(px(-.4), y), (px(0), y - 24)], fill=(140, 140, 140), width=1)
for z in (3.6, 7.13):
    d.rectangle([px(0), OY + zpx(z), px(.7), OY + zpx(z - .18)], fill=(240, 150, 30), outline=(0, 0, 0), width=2)
    d.rectangle([px(.62), OY + zpx(z + .9), px(.7), OY + zpx(z)], fill=(255, 255, 255), outline=(0, 0, 0), width=2)
    d.text((px(.78), OY + zpx(z + .5)), 'balustres 0,9 m', font=F(24), fill=(0, 0, 0))
d.rectangle([px(.35), OY + zpx(11.45), px(.65), OY + zpx(0)], fill=(30, 110, 170), outline=(0, 0, 0), width=2)
d.text((px(.78), OY + zpx(9.6)), 'colonne Ø 0,30 à +0,50 m', font=F(24), fill=(0, 0, 0))
d.rectangle([px(0), OY + zpx(11.5), px(.3), OY + zpx(11.06)], fill=(90, 90, 90), outline=(0, 0, 0), width=2)
d.text((px(.78), OY + zpx(11.3)), 'corniche 0,30 m', font=F(24), fill=(0, 0, 0))
d.rectangle([px(-.1), OY + zpx(13.0), px(0), OY + zpx(11.5)], fill=(220, 60, 120), outline=(0, 0, 0), width=2)
d.text((px(.78), OY + zpx(12.4)), 'pignon : panneau', font=F(24), fill=(0, 0, 0))
for z in (7.06, 3.53):
    d.polygon([(px(0), OY + zpx(z)), (px(.5), OY + zpx(z - .35)), (px(.5), OY + zpx(z - .45)), (px(0), OY + zpx(z - .1))], fill=(200, 90, 40), outline=(0, 0, 0))
d.text((px(.78), OY + zpx(3.3)), 'auvent tuiles 0,50 m (bai de gauche)', font=F(24), fill=(0, 0, 0))
# cour et clôture
d.rectangle([px(0), OY + zpx(0), px(2.0), OY + zpx(0) + 10], fill=(186, 96, 70))
d.rectangle([px(1.6), OY + zpx(2.0), px(2.0), OY + zpx(0)], fill=(222, 220, 214), outline=(0, 0, 0), width=2)
d.text((px(1.1), OY + zpx(2.6)), 'pilier 0,4 m', font=F(24), fill=(0, 0, 0))
d.text((px(.6), OY + zpx(.5)), 'cour 2,0 m', font=F(24), fill=(0, 0, 0))
d.line([(SX, OY + zpx(0)), (SX + 900, OY + zpx(0))], fill=(0, 0, 0), width=4)
d.text((px(2.1), OY + zpx(0) + 10), 'trottoir', font=F(24), fill=(0, 0, 0))
d.line([(px(.2), OY + zpx(1.0)), (px(1.2), OY + zpx(1.0))], fill=(0, 0, 0), width=4); d.text((px(.45), OY + zpx(1.0) - 36), '1 m', font=F(26, True), fill=(0, 0, 0))
d.text((SX, OY + 10), 'COUPE DE PROFIL', font=F(30, True), fill=(20, 20, 20))
# ---- légende
LX = 851 + 1000 + 20; y = OY + 10
d.text((LX, y), 'LÉGENDE', font=F(30, True), fill=(20, 20, 20)); y += 52
for code, col, typ, box, sa, note in EL:
    d.rectangle([LX, y, LX + 52, y + 40], fill=col); d.text((LX + 8, y + 4), code, font=F(28, True), fill='white')
    d.text((LX + 66, y + 2), '%s  —  saillie %s' % (typ, sa), font=F(26, True), fill=(20, 20, 20))
    if note: d.text((LX + 66, y + 38), note, font=F(23), fill=(80, 80, 80))
    y += 84
y += 20
d.text((LX, y), 'OPTIONS RETENUES (défauts du skill)', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['O1 trottoir : continu (rue Thanh Niên)', 'O2 petits reliefs : non', 'O3 casquette RDC : non (entablement du fronton seulement)',
          'O4 marches : aucune visible', 'O5 nettoyage : rien ; balcons, colonnes, cour et portail pris sur la photo réelle']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
y += 20
d.text((LX, y), 'À CONFIRMER', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['• largeur du mur : 5,66 m déduite (RDC 3,6 m) — à confirmer', '• profondeur de la cour : 2,0 m ; balcons 0,7 m', '• plantes de la cour : 2 buissons (modèle) ; numéro 94 : plaque non dessinée',
          '• emplacement : maison « w » de la rue Thanh Niên (villa à bandeaux saumon), parcelle élargie à 5,7 m']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
y += 20
d.text((LX, y), 'BUDGET BRUSHES', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['façade + retraits ≈ 22 · balcons 2 × 4 = 8 · colonnes 2 · corniche/entablement 2 · auvents 2', 'pignon 1 · cour : sol 1, murs 2, piliers 6, portails 2  →  ≈ 48 brushes']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
fi.save(OUT); print(OUT, fi.size)
