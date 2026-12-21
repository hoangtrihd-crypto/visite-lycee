# Fiche d'analyse (modèle A_189_v4) de la maison verte : photo redressée + coupe de profil + légende
from PIL import Image, ImageDraw, ImageFont
SRC = '/mnt/project-files/Map-ecole/releve/maison_verte/facade_chatgpt.png'
OUT = '/mnt/project-files/Map-ecole/releve/maison_verte/fiche_maison_verte.png'
PPM = 167.0            # px par mètre en hauteur (étage 3,3 m = 550 px mesurés)
PPMX = 605 / 4.5       # px par mètre en largeur (mur 4,5 m d'après LE)
X0 = 60                # bord gauche du mur dans l'image (px) ; mur 60..665 = 3,62 m
H_IMG = 2170
def zpx(z): return H_IMG - z * PPM
def xpx(x): return X0 + x * PPMX
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
# éléments : code, couleur, type, (x0,z0,x1,z1) en m, saillie, note
EL = [
 ('1', (220, 60, 120), 'Pignon / toit tuiles', (-0.45, 11.0, 4.94, 13.0), '+0,30 m', 'panneau à ciel transparent, débord 0,36 m de chaque côté'),
 ('2', (30, 110, 170), 'Casquette métal', (-0.12, 10.1, 4.62, 10.4), '+0,60 m', 'dalle fine, dessous sombre'),
 ('3', (240, 150, 30), 'Balcon étage 2', (0.12, 6.9, 4.37, 8.1), '+1,00 m', 'dalle 0,18 m à 7,07 m + garde-corps 1,0 m (texture LE)'),
 ('4', (240, 150, 30), 'Balcon étage 1', (0.12, 3.6, 4.37, 4.8), '+1,00 m', 'dalle 0,18 m à 3,77 m + garde-corps 1,0 m (texture LE)'),
 ('5', (40, 160, 90), 'Porte-fenêtre ét. 2', (1.53, 7.07, 2.91, 10.03), '-0,20 m', 'menuiserie en retrait, imposte comprise'),
 ('6', (40, 160, 90), 'Fenêtres ét. 2', (0.52, 7.72, 3.90, 10.03), '-0,10 m', 'deux fenêtres latérales'),
 ('7', (40, 160, 90), 'Porte-fenêtre ét. 1', (1.53, 3.77, 2.91, 6.77), '-0,20 m', ''),
 ('8', (40, 160, 90), 'Fenêtres ét. 1', (0.52, 4.49, 3.90, 6.77), '-0,10 m', ''),
 ('9', (140, 60, 200), 'Cadre RDC', (0.63, 0, 3.71, 3.56), '0', 'encadrement texturé, tableaux béton'),
 ('10', (200, 40, 40), 'Porte RDC (4 vantaux)', (0.93, .15, 3.42, 3.08), '-0,20 m', 'plan en retrait de 8 u, même texture'),
 ('11', (120, 120, 120), 'Seuil / marche', (0.75, 0, 3.60, .15), '+0,30 m', '1 marche : 6 u de haut, giron 12 u'),
 ('12', (90, 90, 90), 'Bandeau / panneaux attique', (0.00, 10.4, 4.50, 11.0), 'texture', '< 5 cm : reste dans le dessin'),
]
im = Image.open(SRC).convert('RGB')
W, H = 725 + 980 + 1120, H_IMG + 300
fi = Image.new('RGB', (W, H), (250, 250, 248)); d = ImageDraw.Draw(fi)
d.text((30, 20), 'Fiche façade — maison verte (dessin ChatGPT d’après la photo Street View) — hauteur 167 px/m, largeur 134 px/m (mur 4,5 m)', font=F(34, True), fill=(20, 20, 20))
d.text((30, 64), 'Photo redressée (gauche) · coupe de profil à la même échelle (milieu) · légende (droite). Hauteurs en m depuis le trottoir.', font=F(26), fill=(70, 70, 70))
OY = 150
fi.paste(im, (0, OY))
for code, col, typ, (x0, z0, x1, z1), sa, note in EL:
    bb = [xpx(x0), OY + zpx(z1), xpx(x1), OY + zpx(z0)]
    bb = [max(0, bb[0]), max(OY, bb[1]), min(724, bb[2]), min(OY + H_IMG, bb[3])]
    d.rectangle(bb, outline=col, width=5)
    d.rectangle([bb[0], bb[1], bb[0] + 52, bb[1] + 40], fill=col)
    d.text((bb[0] + 8, bb[1] + 4), code, font=F(30, True), fill='white')
# ---- coupe de profil : x = 0 au nu de la façade, rue à droite
SX = 725 + 80; nu = SX + 420   # px du nu de façade
def px(dm): return nu + dm * PPM
# niveaux
for z, lab in [(0, '0,00'), (3.77, '3,77'), (7.07, '7,07'), (10.3, '10,30'), (11.0, '11,00'), (13.0, '13,00')]:
    y = OY + zpx(z); d.line([(SX, y), (SX + 760, y)], fill=(200, 200, 200), width=2); d.text((SX, y - 34), lab + ' m', font=F(26), fill=(60, 60, 60))
# mur plein (hachuré) : de -0,4 m à 0
d.rectangle([px(-.4), OY + zpx(11.0), px(0), OY + zpx(0)], fill=(225, 240, 232), outline=(40, 40, 40), width=3)
for y in range(int(OY + zpx(11.0)), int(OY + zpx(0)), 24): d.line([(px(-.4), y), (px(0), y - 24)], fill=(120, 140, 130), width=1)
# dalles de balcon + garde-corps
for z in (3.77, 7.07):
    d.rectangle([px(0), OY + zpx(z), px(1.0), OY + zpx(z - .18)], fill=(240, 150, 30), outline=(0, 0, 0), width=2)
    d.rectangle([px(.95), OY + zpx(z + 1.0), px(1.0), OY + zpx(z)], fill=(255, 255, 255), outline=(0, 0, 0), width=2)
    for k in range(5): d.line([(px(.975), OY + zpx(z + .2 * k)), (px(.975), OY + zpx(z + .2 * k))], fill=(0, 0, 0))
    d.text((px(1.06), OY + zpx(z + .6)), 'g.-corps 1,0 m', font=F(24), fill=(0, 0, 0))
    d.text((px(.2), OY + zpx(z - .18) + 6), 'dalle 1,00 m', font=F(24), fill=(0, 0, 0))
# casquette
d.polygon([(px(0), OY + zpx(10.4)), (px(.6), OY + zpx(10.25)), (px(.6), OY + zpx(10.1)), (px(0), OY + zpx(10.1))], fill=(30, 110, 170), outline=(0, 0, 0))
d.text((px(.66), OY + zpx(10.3)), 'casquette 0,60 m', font=F(24), fill=(0, 0, 0))
# pignon : panneau 0,1 m + débord tuiles
d.rectangle([px(-.1), OY + zpx(13.0), px(0), OY + zpx(11.0)], fill=(220, 60, 120), outline=(0, 0, 0), width=2)
d.polygon([(px(-.1), OY + zpx(13.0)), (px(.3), OY + zpx(12.6)), (px(.3), OY + zpx(12.5)), (px(-.1), OY + zpx(12.9))], fill=(220, 60, 120), outline=(0, 0, 0))
d.text((px(.36), OY + zpx(12.7)), 'pignon : panneau,\ndébord 0,3 m', font=F(24), fill=(0, 0, 0))
# retraits : porte-fenêtres (0,2) et porte RDC (0,2) ; marche
for z0, z1, dep, lab in [(7.07, 10.03, .2, 'retrait 0,20'), (3.77, 6.77, .2, 'retrait 0,20'), (.15, 3.08, .2, 'retrait 0,20')]:
    d.rectangle([px(-dep), OY + zpx(z1), px(0), OY + zpx(z0)], fill=(250, 250, 248), outline=(40, 160, 90), width=3)
    d.text((px(-.4) - 190, OY + zpx((z0 + z1) / 2)), lab, font=F(24), fill=(40, 160, 90))
d.rectangle([px(0), OY + zpx(.15), px(.3), OY + zpx(0)], fill=(120, 120, 120), outline=(0, 0, 0), width=2)
d.text((px(.36), OY + zpx(.4)), 'marche 6 u', font=F(24), fill=(0, 0, 0))
# sol
d.line([(SX, OY + zpx(0)), (SX + 760, OY + zpx(0))], fill=(0, 0, 0), width=4)
d.text((px(1.3), OY + zpx(0) + 10), 'trottoir (continu, existant)', font=F(24), fill=(0, 0, 0))
# échelle 1 m
d.line([(px(.2), OY + zpx(1.6)), (px(1.2), OY + zpx(1.6))], fill=(0, 0, 0), width=4); d.text((px(.45), OY + zpx(1.6) - 36), '1 m', font=F(26, True), fill=(0, 0, 0))
d.text((SX, OY + 10), 'COUPE DE PROFIL', font=F(30, True), fill=(20, 20, 20))
# ---- légende
LX = 725 + 980 + 20; y = OY + 10
d.text((LX, y), 'LÉGENDE', font=F(30, True), fill=(20, 20, 20)); y += 52
for code, col, typ, box, sa, note in EL:
    d.rectangle([LX, y, LX + 52, y + 40], fill=col); d.text((LX + 8, y + 4), code, font=F(28, True), fill='white')
    d.text((LX + 66, y + 2), '%s  —  saillie %s' % (typ, sa), font=F(26, True), fill=(20, 20, 20))
    if note: d.text((LX + 66, y + 38), note, font=F(23), fill=(80, 80, 80))
    y += 84
y += 20
d.text((LX, y), 'OPTIONS RETENUES (défauts du skill)', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['O1 trottoir : continu (celui de la rue Thanh Niên, déjà en place)', 'O2 petits reliefs : non', 'O3 casquette RDC : aucune (pas dans le dessin)',
          'O4 marches : 1 seuil détecté (dalle grise en bas)', 'O5 nettoyage : rien (dessin propre) ; le RDC suit le dessin (portes blanches),', '    pas le rideau bleu de la photo réelle']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
y += 20
d.text((LX, y), 'À CONFIRMER', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['• largeur du mur : 4,5 m (LE) ; hauteurs gardées (étage 3,3 m), dessin étiré en largeur', '• profondeur des balcons : 1,0 m (photo : ~1 m)', '• climatiseurs : non ; plantes des balcons : non (modèles plus tard)',
          '• emplacement : maison « x » de la rue Thanh Niên (turquoise, auvent bleu) ?']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
y += 20
d.text((LX, y), 'BUDGET BRUSHES', font=F(28, True), fill=(20, 20, 20)); y += 44
for t in ['façade + retraits ≈ 14 · balcons 2 × (dalle 1 + garde-corps 3) = 8 · casquette 1', 'pignon 1 · cadre/marche 2  →  ≈ 26 brushes (objectif 20–40)']:
    d.text((LX, y), t, font=F(24), fill=(50, 50, 50)); y += 36
fi.save(OUT); print(OUT, fi.size)
