# Chạy trên cloud : xuất cảnh Ngã Sáu (vật gốc, có ảnh) ra FBX cho UE5, kèm máy ảnh và hướng nắng theo hệ trục UE (cm, y đảo dấu)
import bpy,sys,os,json,math,mathutils
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from chung import mattroi
OUT=sys.argv[sys.argv.index('--')+1]
S=bpy.context.scene
for k in ('NUONG','CHE'):
    o=S.objects.get(k)
    if o: bpy.data.objects.remove(o)
for o in S.objects: o.hide_render=False
# vật liệu có cắt trong suốt -> tên bắt đầu MASK_ để script UE đặt Masked
for m in bpy.data.materials:   # tiền tố cho script UE : MASK_ cắt trong suốt, TVC_ ảnh × màu đỉnh, VC_ chỉ màu đỉnh
    if not m.node_tree: continue
    ty={n.type for n in m.node_tree.nodes}
    if 'MATH' in ty: m.name='MASK_'+m.name
    elif 'VERTEX_COLOR' in ty and 'TEX_IMAGE' in ty: m.name='TVC_'+m.name
    elif 'VERTEX_COLOR' in ty: m.name='VC_'+m.name
ms=[o for o in S.objects if o.type=='MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in ms: o.select_set(True)
bpy.context.view_layer.objects.active=ms[0]
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.make_single_user(object=True,obdata=True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for o in ms: o.name='NS_'+o.name.replace('.','_')
bpy.ops.export_scene.fbx(filepath=OUT,use_selection=True,object_types={'MESH'},apply_unit_scale=True,apply_scale_options='FBX_SCALE_ALL',path_mode='COPY',embed_textures=True,mesh_smooth_type='FACE',add_leaf_bones=False,bake_anim=False,axis_forward='-Y',axis_up='Z')
ue=lambda v:[round(v.x*100,1),round(-v.y*100,1),round(v.z*100,1)]
C={}
for k in ('n1','n2'):
    c=S.objects[k];f=c.matrix_world.to_3x3()@mathutils.Vector((0,0,-1));C[k]={'vi_tri':ue(c.location),'nhin_toi':ue(c.location+f*10),'fov_doc':math.degrees(c.data.angle_y)}
N={}
for h in (7,9):
    d,el,az=mattroi(h);C[f'mt{h}']={'vi_tri':C['n1']['vi_tri'],'nhin_toi':ue(S.objects['n1'].location+mathutils.Vector((d.x,d.y,math.tan(math.radians(10))*math.hypot(d.x,d.y))).normalized()*10),'fov_doc':C['n1']['fov_doc']}
    N[h]={'huong_toi_mat_troi':ue(d),'do_cao':round(math.degrees(el),2)}
json.dump({'may_anh':C,'mat_troi':N},open(os.path.join(os.path.dirname(OUT),'canh.json'),'w'),indent=1,ensure_ascii=False)
print('FBX',OUT,os.path.getsize(OUT)//2**20,'MB',flush=True)
