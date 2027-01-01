# Chạy trên máy cloud một lần : nhập khu Ngã Sáu (GLB xuất từ game), đổi vật liệu sang Principled, gộp, trải UV ánh sáng 10 cm, lưu nga_sau.blend
import bpy,sys,math,json,time,bmesh
A=sys.argv[sys.argv.index('--')+1:];GLB,OUT,CAM=A[0],A[1],A[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
t=time.time();bpy.ops.import_scene.gltf(filepath=GLB);print('nhập',round(time.time()-t),'s',flush=True)
S=bpy.context.scene;K=1/39.37
import mathutils
for o in list(S.objects):   # bỏ vòm trời, mặt phẳng ngoài, bóng giả dưới xe
    if o.type!='MESH': continue
    bb=[o.matrix_world@mathutils.Vector(c) for c in o.bound_box];sz=max(max(v[i] for v in bb)-min(v[i] for v in bb) for i in range(3))
    if sz>15000 or o.name.startswith('bong') or (o.parent and o.parent.name.startswith('bong')): bpy.data.objects.remove(o)
for o in list(S.objects):
    if o.parent is None: o.scale=(K,K,K)
bpy.context.view_layer.update()
# màu đỉnh của nhà đã nhân sẵn sáng tối giả của game (sang() : nền + nắng × cos) : chia ra để Cycles tự tính sáng tối
import numpy as np
SG=mathutils.Vector((0.9517,-0.0728,0.2984));NEN=np.array([.5,.53,.58]);NG=np.array([.5,.44,.33])
for o in S.objects:
    if o.type!='MESH' or o.name.startswith(('cay','xe','Mesh_','bong','nha')) or not o.data.color_attributes: continue
    me=o.data;ca=me.color_attributes[0];R=o.matrix_world.to_3x3()
    if ca.domain=='CORNER':
        for f in me.polygons:
            k=max(0.,(R@f.normal).normalized().dot(SG));lr=NEN+NG*k
            for li in f.loop_indices:
                c=ca.data[li].color;ca.data[li].color=(min(1,c[0]/lr[0]),min(1,c[1]/lr[1]),min(1,c[2]/lr[2]),c[3])
    else:
        vk={}
        for f in me.polygons:
            k=max(0.,(R@f.normal).normalized().dot(SG))
            for v in f.vertices: vk.setdefault(v,k)
        for v,k in vk.items():
            lr=NEN+NG*k;c=ca.data[v].color;ca.data[v].color=(min(1,c[0]/lr[0]),min(1,c[1]/lr[1]),min(1,c[2]/lr[2]),c[3])
print('đã chia màu đỉnh',flush=True)
VCM={s.material.name for o in S.objects if o.type=='MESH' and o.data.color_attributes for s in o.material_slots if s.material}
# vật liệu : lấy ảnh màu của vật liệu unlit, dựng Principled nhám
for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt=m.node_tree;img=None;col=(1,1,1,1)
    for n in nt.nodes:
        if n.type=='TEX_IMAGE' and n.image: img=n.image
        if n.type=='RGB': col=tuple(n.outputs[0].default_value)
    bc=None
    for n in nt.nodes:
        if n.type in('BSDF_PRINCIPLED','EMISSION') and 'Base Color' in n.inputs: bc=tuple(n.inputs['Base Color'].default_value)
    vcm=m.name in VCM;am=any(l.to_socket.name=='Alpha' for l in nt.links);mt=any(n.type=='MATH' for n in nt.nodes);vc=any(n.type in('VERTEX_COLOR','ATTRIBUTE') for n in nt.nodes)
    nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');p=nt.nodes.new('ShaderNodeBsdfPrincipled');p.inputs['Roughness'].default_value=.85
    nt.links.new(p.outputs[0],o.inputs[0])
    if img:
        ti=nt.nodes.new('ShaderNodeTexImage');ti.image=img;uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='UVMap';nt.links.new(uv.outputs[0],ti.inputs[0])
        if vc or vcm:   # ảnh × màu đỉnh (như game)
            mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs['Factor'].default_value=1;ca=nt.nodes.new('ShaderNodeVertexColor')
            nt.links.new(ti.outputs[0],mx.inputs['A']);nt.links.new(ca.outputs[0],mx.inputs['B']);nt.links.new(mx.outputs['Result'],p.inputs['Base Color'])
        else: nt.links.new(ti.outputs[0],p.inputs['Base Color'])
        if am or mt:   # lá cây, biển : cắt theo kênh trong suốt (như alphaTest của game)
            g=nt.nodes.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.4;nt.links.new(ti.outputs[1],g.inputs[0]);nt.links.new(g.outputs[0],p.inputs['Alpha'])
    elif vc:
        ca=nt.nodes.new('ShaderNodeVertexColor');nt.links.new(ca.outputs[0],p.inputs['Base Color'])
    elif bc: p.inputs['Base Color'].default_value=bc
print('vật liệu',len(bpy.data.materials),flush=True)
json.dump({},open(OUT+'.ok','w'))
# máy ảnh từ game : ma trận three (y lên) -> blender (z lên)
C=json.load(open(CAM))
for k,v in C.items():
    m=v['m'];x,y,z=m[12],m[13],m[14]
    cd=bpy.data.cameras.new(k);cd.sensor_fit='VERTICAL';cd.angle_y=math.radians(v['fov']);co=bpy.data.objects.new(k,cd);S.collection.objects.link(co)
    co.location=((x+39250)*K,-(z-17850)*K,y*K)
    import mathutils
    R3=mathutils.Matrix(((m[0],m[4],m[8]),(m[1],m[5],m[9]),(m[2],m[6],m[10])))
    B=mathutils.Matrix(((1,0,0),(0,0,-1),(0,1,0)))
    co.rotation_euler=(B@R3).to_euler()
bpy.ops.wm.save_as_mainfile(filepath=OUT,compress=True);print('lưu',OUT,flush=True)
