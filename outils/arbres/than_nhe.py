# Tronc Tripo allégé : couleurs de la texture -> couleurs de sommets, soudure, décimation (fast-simplification).
# python3 than_nhe.py tronc_decompresse.glb sortie.glb 1800   (décompresser avant : npx gltf-transform copy)
import sys, numpy as np, trimesh, fast_simplification as fs
from scipy.spatial import cKDTree
src, dst, target = sys.argv[1], sys.argv[2], int(sys.argv[3])
m = trimesh.load(src, force='mesh')
img = m.visual.material.baseColorTexture or m.visual.material.image
img = np.asarray(img.convert('RGB').resize((256, 256)), float)   # flou léger = couleur moyenne locale
uv = m.visual.uv
x = np.clip((uv[:, 0] % 1) * 255, 0, 255).astype(int); y = np.clip((1 - uv[:, 1] % 1) * 255, 0, 255).astype(int)
col = img[y, x]
# souder par position
P = np.round(m.vertices, 5); u, inv = np.unique(P, axis=0, return_inverse=True); inv = inv.ravel()
C = np.zeros((len(u), 3)); n = np.zeros(len(u)); np.add.at(C, inv, col); np.add.at(n, inv, 1); C /= n[:, None]
F = inv[m.faces]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
V2, F2 = fs.simplify(u.astype(np.float32), F.astype(np.int32), target_count=target)
_, idx = cKDTree(u).query(V2)
C2 = np.concatenate([C[idx], np.full((len(V2), 1), 255)], 1).astype(np.uint8)
out = trimesh.Trimesh(V2, F2, vertex_colors=C2, process=False); out.vertex_normals
out.export(dst, include_normals=True)
print(dst, len(F2), 'tris')
