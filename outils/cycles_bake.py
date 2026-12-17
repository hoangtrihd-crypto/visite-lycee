"""Version 3 : carte de lumière calculée par Blender Cycles (module Python « bpy », pip install bpy).
Usage: python3 cycles_bake.py <scène (bake.py --dump)> <sortie> <heure> [échantillons]
Trois passes : (1) directe soleil+ciel, (2) directe ciel seul, (3) tout avec rebonds.
  soleil direct = 1 - 2 ; indirecte (ciel + rebonds) = 3 - soleil direct."""
import sys, os, json, math, time
import numpy as np
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake import sun_at

src, out, hour = sys.argv[1], sys.argv[2], float(sys.argv[3])
SAMPLES = int(sys.argv[4]) if len(sys.argv) > 4 else 128
os.makedirs(out, exist_ok=True)
meta = json.load(open(src + '/scene.json')); D = np.load(src + '/scene.npz')
W, H = meta['W'], meta['H']; SC = 0.0254
t0 = time.time()
def log(*a): print(f'[{time.time() - t0:6.0f}s]', *a, flush=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'
cy = sc.cycles; cy.device = 'CPU'; cy.use_denoising = False; cy.use_adaptive_sampling = False
cy.max_bounces = 4; cy.diffuse_bounces = 4; cy.glossy_bounces = 0; cy.transmission_bounces = 0; cy.transparent_max_bounces = 24
cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 0
sc.render.threads_mode = 'AUTO'

# ciel physique (Nishita, diffusion multiple) avec le disque du soleil
L, el = sun_at(hour)
world = bpy.data.worlds.new('ciel'); sc.world = world; world.use_nodes = True
sky = world.node_tree.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'
sky.sun_elevation = el; sky.sun_rotation = math.atan2(L[0], L[1]); sky.sun_disc = True   # rotation 0 = soleil vers +Y (nord), sens horaire
world.node_tree.links.new(sky.outputs[0], world.node_tree.nodes['Background'].inputs[0])
log('soleil', L, 'élévation', math.degrees(el))

bake_img = bpy.data.images.new('bake', W, H, float_buffer=True, alpha=False)
bake_img.colorspace_settings.name = 'Non-Color'

def material(gi, g):
    m = bpy.data.materials.new('g%d' % gi); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 1.0; bsdf.inputs['Specular IOR Level'].default_value = 0.0
    img = bpy.data.images.load(os.path.abspath(src + '/' + g['tex'])); img.alpha_mode = 'CHANNEL_PACKED'
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; tx.interpolation = 'Closest' if g['masked'] else 'Linear'
    uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'tex'
    nt.links.new(uv.outputs[0], tx.inputs[0]); nt.links.new(tx.outputs['Color'], bsdf.inputs['Base Color'])
    if g['additive']: bsdf.inputs['Alpha'].default_value = 0.1
    elif g['opacity'] < 1: bsdf.inputs['Alpha'].default_value = g['opacity']
    elif g['masked']:
        gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.5
        nt.links.new(tx.outputs['Alpha'], gt.inputs[0]); nt.links.new(gt.outputs[0], bsdf.inputs['Alpha'])
    bk = nt.nodes.new('ShaderNodeTexImage'); bk.image = bake_img; nt.nodes.active = bk; bk.select = True
    return m

def make_object(name, gis, custom=True):
    pos = np.concatenate([D['pos%d' % i] for i in gis]) * SC; n = len(pos)
    me = bpy.data.meshes.new(name)
    me.vertices.add(n); me.vertices.foreach_set('co', pos.ravel())
    me.loops.add(n); me.loops.foreach_set('vertex_index', np.arange(n, dtype=np.int32))
    me.polygons.add(n // 3); me.polygons.foreach_set('loop_start', np.arange(0, n, 3, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(n // 3, 3, np.int32))
    mi = np.concatenate([np.full(len(D['pos%d' % i]) // 3, k, np.int32) for k, i in enumerate(gis)])
    for i in gis: me.materials.append(material(i, meta['groups'][i]))
    me.polygons.foreach_set('material_index', mi)
    for lname, key in (('tex', 'uv'), ('lm', 'lm')):
        u = np.concatenate([D['%s%d' % (key, i)] for i in gis]).astype(np.float32).copy(); u[:, 1] = 1 - u[:, 1]
        me.uv_layers.new(name=lname).data.foreach_set('uv', u.ravel())
    me.uv_layers['lm'].active = True; me.uv_layers['lm'].active_render = True
    me.update(calc_edges=True)
    nr = np.concatenate([D['nrm%d' % i] for i in gis]).astype(np.float32)
    nr /= np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-6)
    if custom: me.polygons.foreach_set('use_smooth', np.ones(n // 3, bool)); me.normals_split_custom_set(nr.tolist())
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob

G = meta['groups']
wi = [i for i, g in enumerate(G) if not g['model']]; mi_ = [i for i, g in enumerate(G) if g['model']]
ow = make_object('map', wi); om = make_object('modeles', mi_, custom=False)   # modèles : normales géométriques, calculés des deux côtés (feuillages)
om.data.color_attributes.new('bake', 'FLOAT_COLOR', 'CORNER'); om.data.color_attributes.active_color = om.data.color_attributes['bake']
# faces invisibles dans le jeu mais qui bloquent la lumière
bl = D['block'].reshape(-1, 3) * SC
if len(bl):
    me = bpy.data.meshes.new('bloc'); n = len(bl)
    me.vertices.add(n); me.vertices.foreach_set('co', bl.ravel()); me.loops.add(n); me.loops.foreach_set('vertex_index', np.arange(n, dtype=np.int32))
    me.polygons.add(n // 3); me.polygons.foreach_set('loop_start', np.arange(0, n, 3, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(n // 3, 3, np.int32))
    me.update(calc_edges=True)
    mb = bpy.data.materials.new('noir'); mb.use_nodes = True; mb.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
    me.materials.append(mb); sc.collection.objects.link(bpy.data.objects.new('bloc', me))
log('scène prête : map', len(ow.data.polygons), 'triangles, modèles', len(om.data.polygons))

bk = sc.render.bake; bk.use_pass_color = False; bk.margin = 2; bk.margin_type = 'EXTEND'; bk.use_clear = True

def bake(name, disc, indirect, samples):
    sky.sun_disc = disc; cy.samples = samples
    bk.use_pass_direct = True; bk.use_pass_indirect = indirect
    for ob, target in ((ow, 'IMAGE_TEXTURES'), (om, 'VERTEX_COLORS')):
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        bk.target = target
        bpy.ops.object.bake(type='DIFFUSE')
        if target == 'IMAGE_TEXTURES':
            a = np.empty(W * H * 4, np.float32); bake_img.pixels.foreach_get(a)
            np.save(f'{out}/{name}_map.npy', a.reshape(H, W, 4)[::-1, :, :3].astype(np.float16))
        else:
            c = np.empty(len(ob.data.loops) * 4, np.float32); ob.data.color_attributes['bake'].data.foreach_get('color', c)
            np.save(f'{out}/{name}_mod.npy', c.reshape(-1, 4)[:, :3].astype(np.float32))
            ob.data.flip_normals(); bpy.ops.object.bake(type='DIFFUSE'); ob.data.flip_normals()
            ob.data.color_attributes['bake'].data.foreach_get('color', c)
            np.save(f'{out}/{name}_modb.npy', c.reshape(-1, 4)[:, :3].astype(np.float32))
            np.save(f'{out}/mod_vid.npy', np.concatenate([D['vid%d' % i] for i in mi_]))
        log('passe', name, target, 'terminée')

bake('d_all', True, False, max(16, SAMPLES // 4))
bake('d_sky', False, False, max(16, SAMPLES // 4))
bake('full', True, True, SAMPLES)
log('fini')
