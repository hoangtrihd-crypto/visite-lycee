"""Assemble la v3 à partir des passes Cycles (cycles_bake.py).
Usage: python3 -I cycles_assemble.py <scène> <passes> <web v2> <sortie web v3> <heure>"""
import sys, os, json, shutil
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake import lin2srgb, srgb2lin
src, bk, web2, out, hour = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5])
meta = json.load(open(src + '/scene.json')); W, H, vy, nv = meta['W'], meta['H'], meta['vy'], meta['nv']
amap = np.load(src + '/amap.npy').reshape(H, W); ok = amap >= 0
vid = np.load(bk + '/mod_vid.npy')
def load(name):
    return np.nan_to_num(np.load(f'{bk}/{name}_map.npy').astype(np.float32))
d_all, d_sky, full = load('d_all'), load('d_sky'), load('full')
sun = np.clip(d_all - d_sky, 0, None); ind = np.clip(full - sun, 0, None)
g = sun.max(2); top = np.percentile(g[ok], 99.7)
lit = ok & (g > 0.5 * top)
# Exposition : le ciel clair de Cycles à 7 h donne un soleil ~30 fois plus fort que l'ombre (physique, mais trop
# contrasté pour un écran). On règle séparément : soleil au niveau SUN_TOP, indirecte à IND_REL × la médiane de la v2.
m2 = json.load(open(web2 + '/map.json')); k2 = min(m2['lightmap']['keys'], key=lambda k: abs(k['h'] - hour))
d2 = np.asarray(Image.open(web2 + '/' + k2['direct'])).astype(np.float32) / 255
i2 = srgb2lin(np.asarray(Image.open(web2 + '/' + k2['indirect'])).astype(np.float32)) * 2
SUN_TOP, IND_REL, FLOOR = 2.0, 1.15, 0.03
wm = ok.copy(); wm[vy:] = False                       # faces de la map seulement
Ks = SUN_TOP / top
Ki = IND_REL * np.median(i2[wm].max(1)) / np.median(ind[wm].max(1))
sunc = sun[wm & (g > 0.9 * top)].mean(0); sunc = sunc / sunc.max() * SUN_TOP
d = np.clip(g / top, 0, 1); ind = ind * Ki
# lissage du grain de l'indirecte, à l'intérieur de chaque face (les bords d'ombre du soleil restent nets)
cid = np.load(src + '/cid.npy').reshape(H, W); okc = cid >= 0
for _ in range(4):
    acc = ind * okc[..., None]; ws = okc.astype(np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0: continue
            same = (np.roll(np.roll(cid, dy, 0), dx, 1) == cid) & okc
            acc += np.roll(np.roll(ind, dy, 0), dx, 1) * same[..., None]; ws += same
    ind = np.where(okc[..., None], acc / np.maximum(ws, 1)[..., None], ind)
ind = ind + FLOOR
# modèles (.mdl) : le calcul par sommet de Cycles échoue sur les feuillages (coins transparents) ;
# pour cet essai on garde leur lumière de la v2, remise au même niveau
d[vy:] = d2[vy:] ** 2; ind[vy:] = i2[vy:] * IND_REL
d = np.sqrt(d)
print('soleil ×', Ks, 'indirecte ×', Ki, 'rapport', Ki / Ks, 'couleur du soleil', sunc)
shutil.copytree(web2, out, dirs_exist_ok=True)
for f in os.listdir(out + '/tex'):
    if f.startswith('lm_'): os.remove(out + '/tex/' + f)
Image.fromarray((d * 255 + .5).astype(np.uint8), 'L').save(out + '/tex/lm_d.jpg', quality=92)
Image.fromarray((lin2srgb(ind / 2) * 255 + .5).astype(np.uint8)).save(out + '/tex/lm_i.jpg', quality=90, subsampling=0)
key = dict(direct='tex/lm_d.jpg', indirect='tex/lm_i.jpg', sunColor=[float(x) for x in sunc])
m2['lightmap'].update(keys=[dict(h=0, **key), dict(h=24, **key)], fixedHour=hour, engine='Blender Cycles')
json.dump(m2, open(out + '/map.json', 'w'))
print('v3 écrite', out)
