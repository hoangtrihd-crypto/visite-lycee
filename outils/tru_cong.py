"""Hai trụ cổng trường (theo ảnh cũ của anh LE) -> GLB có texture.  Cần : pip install bpy numpy scipy pillow
  python3 outils/tru_cong.py <ảnh.jpeg> <thư mục ra>
Đơn vị khi dựng = unit Hammer (39,37 u = 1 m), x sang phải khi đứng ngoài đường nhìn vào, y vào trong sân, z lên.
Gốc của mỗi trụ : chân trụ, góc trước bên trái. Khe cổng lớn trong map : y 616..808."""
import sys, os, math
import bpy, bmesh
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
from PIL import Image

PHOTO, OUT = sys.argv[1], sys.argv[2]
U = 39.37
TEX = 2048
GRIS, CLAIR, ROSE, CADRE, FOND, CREUX = range(6)     # các loại vữa / đá rửa

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'

# ---------- hình khối ----------
def prisme(pts, y0, y1, nom='p'):
    """đùn đa giác (x, z) ngược chiều kim đồng hồ từ y0 tới y1"""
    bm = bmesh.new()
    a = [bm.verts.new((x, y0, z)) for x, z in pts]; b = [bm.verts.new((x, y1, z)) for x, z in pts]
    bm.faces.new(a); bm.faces.new(b[::-1])
    n = len(pts)
    for i in range(n): bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o); return o

def boite(x0, x1, y0, y1, z0, z1): return prisme([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0, y1)
def arc(cx, cz, r, a0, a1, n, rz=None):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + (rz or r) * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def rrect(x0, x1, z0, z1, r, n=5):
    return arc(x1 - r, z0 + r, r, -90, 0, n) + arc(x1 - r, z1 - r, r, 0, 90, n) + arc(x0 + r, z1 - r, r, 90, 180, n) + arc(x0 + r, z0 + r, r, 180, 270, n)

def applique(o, mod):
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply({'object': o}, modifier=mod.name) if bpy.app.version < (4, 0) else bpy.ops.object.modifier_apply(modifier=mod.name)
def coupe(o, *outils):
    for t in outils:
        m = o.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = t
        applique(o, m); bpy.data.objects.remove(t)
    return o
def mat(i):
    n = 'm%d' % i
    return bpy.data.materials.get(n) or bpy.data.materials.new(n)
def fini(o, i, bis=0.45):
    o.data.materials.clear(); o.data.materials.append(mat(i))
    m = o.modifiers.new('v', 'BEVEL'); m.width = bis; m.segments = 1; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(40)
    applique(o, m); return o
def fond(o, i, test):
    """mặt đáy của ô lõm : chất liệu khác"""
    o.data.materials.append(mat(i))
    for p in o.data.polygons:
        if test(p.center, p.normal): p.material_index = 1
def joindre(L, nom):
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join()
    o = L[0]; o.name = nom; o.data.name = nom; return o

def tru_trai():
    """trụ lớn bên trái : cánh lượn, cột đá hồng, trụ sát cổng, ô biển khung chữ nhật bo góc"""
    # mép trên của cánh : ngang rồi lượn lõm lên phía cột hồng
    courbe = [(8, 107), (13, 107.7), (18, 109.6), (23, 112.8), (27, 116), (31, 118.6)]
    aile = prisme([(0, -6), (31, -6)] + courbe[::-1] + [(0, 107)], 4, 21)
    aile = coupe(aile,
        boite(17, 34, 0, 30, 60, 92),                                        # cửa sổ trên (thông)
        boite(15.5, 34, 0, 14, 23, 60),                                      # hốc dưới, phần trước
        prisme([(34, 30), (34, 60), (19, 60)] + arc(28, 39, 9, 180, 270, 6), 10, 30),  # lỗ bo góc phía sau
        prisme([(34, 11), (34, 19.5), (16, 19.5)] + arc(28, 19.5, 12, 180, 270, 7, 8.5)[1:], 0, 30))  # lỗ cong sát đất
    fini(aile, GRIS)
    rose = fini(boite(30, 37, 0, 24, -6, 124), ROSE)
    joint = fini(boite(36, 41, 4, 21, -6, 106), CREUX, .2)
    pile = fini(boite(40, 52, 0, 24, -6, 117.5), CLAIR)
    cadre = boite(2.6, 45.6, -7, 6, 46.8, 74.6)
    cadre = coupe(cadre, prisme(rrect(6, 41.8, 50, 72.2, 4), -20, -4.8))
    fini(cadre, CADRE, .4); fond(cadre, FOND, lambda c, n: n.y < -.9 and abs(c.y + 4.8) < .3)
    return joindre([aile, rose, joint, pile, cadre], 'tru_trai')

def tru_phai():
    """trụ bên phải : đầu chữ V, hai nẹp đá hồng nối vòm, ô vuông lõm hình tròn"""
    o = prisme([(0, -6), (28.5, -6), (28.5, 120), (27.4, 120), (13.2, 101), (1.1, 120), (0, 120)], 0, 24)
    fente = lambda y0, y1: prisme([(13, -8), (17.2, -8), (17.2, 89.6)] + arc(15.1, 89.6, 2.1, 0, 180, 6, 1.4)[1:], y0, y1)
    coupe(o, fente(-5, 1)); fini(o, CLAIR); fond(o, CREUX, lambda c, n: n.y < -.9 and abs(c.y - 1) < .3)
    rose = prisme([(6, -6), (24, -6), (24, 93)] + arc(15, 93, 9, 0, 180, 10, 3)[1:], -3, 2)
    coupe(rose, fente(-9, 9)); fini(rose, ROSE)
    carre = boite(3, 27.4, -7.5, 3, 52.6, 76.6)
    coupe(carre, prisme(arc(15.4, 64.8, 7.9, 0, 360, 28)[:-1], -20, -5.6))
    fini(carre, CADRE, .4); fond(carre, FOND, lambda c, n: n.y < -.9 and abs(c.y + 5.6) < .3)
    return joindre([o, rose, carre], 'tru_phai')

# ---------- texture : vị trí 3D của từng texel -> màu ----------
rng = np.random.default_rng(7)
_g = [rng.random((64, 64, 64), dtype=np.float32) for _ in range(3)]
def bruit(P, ech, k=0):
    return map_coordinates(_g[k], (P / ech).T % 64, order=1, mode='grid-wrap', prefilter=False)
def fbm(P, ech, n=4, k=0):
    s = 0; a = .5; t = 0
    for i in range(n): s = s + a * bruit(P + 17.3 * i, ech / 2 ** i, (k + i) % 3); t += a; a *= .55
    return s / t
def lisse(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def redresse(coins, w, h):
    """cắt một miếng trong ảnh gốc (4 góc trên-trái, trên-phải, dưới-phải, dưới-trái, px ảnh gốc) thành chữ nhật"""
    im = Image.open(PHOTO).convert('RGB')
    tl, tr, br, bl = coins
    return np.asarray(im.transform((w, h), Image.QUAD, (*tl, *bl, *br, *tr), Image.BICUBIC), np.float32) / 255

BASE = {GRIS: (.835, .79, .705), CLAIR: (.885, .845, .76), ROSE: (.88, .785, .70), CADRE: (.82, .80, .74), FOND: (.70, .675, .62), CREUX: (.84, .725, .59)}

def cuire(o, typ, img, samples):
    sc.cycles.samples = samples; sc.cycles.use_denoising = False
    for m in o.data.materials:
        nt = m.node_tree; n = nt.nodes.get('cible') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'cible'
        n.image = img; nt.nodes.active = n
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type=typ, margin=0, use_clear=True)
    a = np.empty(img.size[0] * img.size[1] * 4, np.float32); img.pixels.foreach_get(a)
    return a.reshape(img.size[1], img.size[0], 4)

def texture(o, trai):
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=.003, area_weight=0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    mats = list(o.data.materials)
    def noeuds(kind):
        for m in mats:
            m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
            em = nt.nodes.new('ShaderNodeEmission'); so = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], so.inputs[0])
            if kind == 'mat': em.inputs[0].default_value = (int(m.name[1:]) / 10, 0, 0, 1)
            else:
                g = nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position' if kind == 'pos' else 'Normal'], em.inputs[0])
    img = lambda s: bpy.data.images.new('b', s, s, float_buffer=True, is_data=True)
    noeuds('pos'); pos = cuire(o, 'EMIT', img(TEX), 1)
    noeuds('nor'); nor = cuire(o, 'EMIT', img(TEX), 1)
    noeuds('mat'); mid = cuire(o, 'EMIT', img(TEX), 1)
    ok = pos[..., 3] > .5
    # cho tru_cong_anh_sang.py (tính sáng trong map) : vị trí / pháp tuyến mỗi texel + tam giác, hàng 0 = trên ảnh
    o.data.calc_loop_triangles(); vs = np.array([v.co[:] for v in o.data.vertices], np.float32)
    np.savez_compressed(os.path.join(OUT, o.name + '.npz'), pos=pos[::-1][::2, ::2, :3], nor=nor[::-1][::2, ::2, :3], ok=ok[::-1][::2, ::2],
                        tri=vs[np.array([t.vertices[:] for t in o.data.loop_triangles])])
    noeuds('pos')
    sol = prisme([(-200, -3), (250, -3), (250, 0), (-200, 0)], -200, 200); sc.world = sc.world or bpy.data.worlds.new('w')
    sc.world.light_settings.distance = 45
    ao = cuire(o, 'AO', img(TEX // 2), 48); bpy.data.objects.remove(sol)
    a, m = ao[..., 0], (ao[..., 3] > .5).astype(np.float32)
    a = gaussian_filter(a * m, 1.0) / np.maximum(gaussian_filter(m, 1.0), 1e-3)
    ao = np.asarray(Image.fromarray(a).resize((TEX, TEX), Image.BILINEAR))
    P, N, M = pos[ok][:, :3], nor[ok][:, :3], np.rint(mid[ok][:, 0] * 10).astype(int)
    AO = np.clip(ao[ok], 0, 1)
    if not trai: P = P + np.array([300, 0, 0], np.float32)
    C = np.array([BASE[i] for i in range(6)], np.float32)[M]
    z = P[:, 2]; haut = 120
    v = fbm(P, 22, 4)                                     # loang lớn
    f = fbm(P, 3.2, 3, 1)                                 # loang nhỏ
    g = fbm(P, .55, 2, 2)                                 # hạt đá rửa
    C = C * (1 + .18 * (v - .5) + .10 * (f - .5) + .30 * (g - .5))[:, None]
    C *= (1 + .05 * rng.standard_normal(len(C)))[:, None]
    # hạt đá sẫm / sáng rải rác
    h = bruit(P, .33, 1); C[h > .86] *= .86; C[h < .10] *= 1.10
    # rêu mốc xám : đỉnh trụ và mặt nằm ngang, chảy thành vệt dọc
    Pv = P * np.array([1, 1, .09], np.float32); vet = fbm(Pv, 3.0, 4, 1)
    top = lisse(haut - 45, haut, z) * .55 + lisse(.5, .95, N[:, 2]) * .8
    k = np.clip(top * lisse(.38, .68, vet) + .35 * lisse(.55, .78, v) * lisse(.45, .7, vet), 0, .75)[:, None]
    C = C * (1 - k) + np.array([.36, .355, .33], np.float32) * k
    # chân trụ : đất vàng, vết đen gần cổng
    k = (lisse(34, 0, z) * lisse(.32, .62, fbm(P, 9, 3, 2)) * .4)[:, None]
    C = C * (1 - k) + np.array([.74, .59, .42], np.float32) * k
    canh = lisse(40, 50, P[:, 0]) if trai else lisse(303, 300.5, P[:, 0])      # chỉ ở phía khe cổng như trong ảnh
    k = (lisse(11, 0, z) * lisse(.50, .72, fbm(Pv * 1.6, 2.2, 3)) * canh * .7)[:, None]
    C = C * (1 - k) + np.array([.17, .16, .15], np.float32) * k
    # đáy ô biển : lấy đúng vết ố trong ảnh gốc
    s = 3088 / 2000 ; b = M == FOND
    if trai:   # trong ảnh thu (crop 370,360 ; tỉ lệ 1400/520)
        q = lambda x, y: ((370 + x / 2.692) * s, (360 + y / 2.692) * s)
        pa = redresse([q(136, 582), q(506, 592), q(504, 802), q(133, 800)], 512, 312)
        uu, vv = (P[b][:, 0] - 6) / 35.8, (72.2 - P[b][:, 2]) / 22.2
    else:
        q = lambda x, y: ((1330 + (x - 773) / 2.692) * s, (380 + y / 2.692) * s)
        pa = redresse([q(968, 574), q(1131, 574), q(1131, 737), q(968, 737)], 256, 256)
        uu, vv = (P[b][:, 0] - 300 - 7.5) / 15.8, (72.7 - P[b][:, 2]) / 15.8
    pa = pa / np.maximum(gaussian_filter(pa, (60, 60, 0)), .05) * np.median(pa, (0, 1)) * .5 + pa * .5
    xy = np.stack([np.clip(vv, .02, .98) * (pa.shape[0] - 1), np.clip(uu, .02, .98) * (pa.shape[1] - 1)])
    ph = np.stack([map_coordinates(pa[..., c], xy, order=1) for c in range(3)], 1)
    C[b] = ph * (1 + .22 * (g[b] - .5))[:, None] * .94
    # bụi trong kẽ
    C *= (.74 + .26 * lisse(.10, .80, AO))[:, None]
    img8 = np.zeros((TEX, TEX, 3), np.float32); img8[ok] = np.clip(C, 0, 1)
    idx = distance_transform_edt(~ok, return_distances=False, return_indices=True)
    img8 = img8[idx[0], idx[1]]
    # normal nhẹ không cần : hạt nằm trong màu. File ảnh lật dọc (Blender : gốc dưới)
    path = os.path.join(OUT, o.name + '.png'); Image.fromarray((img8[::-1] * 255).astype(np.uint8)).resize((TEX // 2, TEX // 2), Image.LANCZOS).save(path)   # 1024 : nhẹ cho điện thoại
    # chất liệu cuối
    m = bpy.data.materials.new(o.name); m.use_nodes = True; nt = m.node_tree
    bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Roughness'].default_value = .93; bs.inputs['Metallic'].default_value = 0
    bs.inputs['Specular IOR Level'].default_value = .25
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); nt.links.new(t.outputs[0], bs.inputs['Base Color'])
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.material_index = 0
    wn = o.modifiers.new('n', 'WEIGHTED_NORMAL'); wn.keep_sharp = False
    for p in o.data.polygons: p.use_smooth = True
    applique(o, wn)
    o.scale = (1 / U,) * 3; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

def exporte(objs, nom):
    for x in bpy.context.selected_objects: x.select_set(False)
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, nom), export_format='GLB', use_selection=True, export_image_format='JPEG', export_jpeg_quality=88, export_apply=True)

os.makedirs(OUT, exist_ok=True)
A, B = tru_trai(), tru_phai()
B.hide_render = True; texture(A, True); A.hide_render = True; B.hide_render = False; texture(B, False); A.hide_render = False
for o in (A, B):
    o.data.calc_loop_triangles(); print(o.name, len(o.data.loop_triangles), 'tris', [round(v, 2) for v in o.dimensions])
exporte([A], 'tru_trai.glb'); exporte([B], 'tru_phai.glb')
B.location.x = 52 / U + 1.2                                # để cạnh nhau cho dễ xem
exporte([A, B], 'hai_tru_cong.glb')
B.location.x = (808 - 564) / U                             # đúng khoảng cách trong map (khe cổng 192 u = 4,9 m)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'tru_cong.blend'))
