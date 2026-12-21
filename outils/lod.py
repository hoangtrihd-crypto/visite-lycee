"""v14 : bản ít mặt (« loin ») des modèles .mdl pour les distances > 20 m (idée de LE : cây cối chỉ cần bản nhiều mặt trong 15–20 m).

- textures opaques (thân cây, đồ vật) : regroupement de sommets sur une grille (vertex clustering), le pas de grille
  est choisi pour garder ≈ 30 % des triangles ; les triangles aplatis disparaissent ; UV et normales gardées par coin ;
- textures masquées (lá, cành) : les « cartes » (composantes connexes) sont tirées au hasard (≈ 40 % gardées) et
  agrandies autour de leur centre pour garder à peu près le même volume de feuillage.
Entrée / sortie : dict index_texture -> liste de triangles [(v, n, uv)] × 3 (repère du modèle), comme mdl.geometry()."""
import math, random
import numpy as np

KEEP_TRI = 0.30
KEEP_CARD = 0.40
GROW = 1.38


def _cluster(tris, cell):
    out = []
    for tri in tris:
        q = [tuple(round(c / cell) * cell for c in v) for v, n, uv in tri]
        if q[0] == q[1] or q[1] == q[2] or q[0] == q[2]: continue
        a, b, c = (np.array(x) for x in q)
        if np.linalg.norm(np.cross(b - a, c - a)) < 1e-3: continue
        out.append(tuple((q[i], tri[i][1], tri[i][2]) for i in range(3)))
    return out


def opaque(tris):
    if len(tris) < 24: return tris
    best = tris
    for cell in (0.25, 0.35, 0.5, 0.7, 1, 1.4, 2, 2.8, 4, 5.6, 8, 11):
        r = _cluster(tris, cell)
        best = r
        if len(r) <= KEEP_TRI * len(tris): break
    return best if len(best) >= 4 else tris


def cartes(tris, rng):
    if len(tris) < 12: return tris
    # composantes connexes par sommets partagés
    key = lambda v: (round(v[0], 2), round(v[1], 2), round(v[2], 2))
    parent = list(range(len(tris))); first = {}

    def find(i):
        while parent[i] != i: parent[i] = parent[parent[i]]; i = parent[i]
        return i
    for i, tri in enumerate(tris):
        for v, n, uv in tri:
            k = key(v)
            if k in first: parent[find(i)] = find(first[k])
            else: first[k] = i
    comp = {}
    for i in range(len(tris)): comp.setdefault(find(i), []).append(i)
    comps = list(comp.values()); rng.shuffle(comps)
    nk = max(1, round(len(comps) * KEEP_CARD))
    out = []
    for c in comps[:nk]:
        vs = np.array([v for i in c for v, n, uv in tris[i]], float); ctr = vs.mean(0)
        for i in c:
            out.append(tuple((tuple(ctr + (np.array(v) - ctr) * GROW), n, uv) for v, n, uv in tris[i]))
    return out


def loin(geo, masked, seed=0):
    """geo : {ti: [tri]} ; masked : {ti: bool} -> {ti: [tri]} version allégée."""
    rng = random.Random(seed)
    return {ti: (cartes(t, rng) if masked[ti] else opaque(t)) for ti, t in geo.items()}
