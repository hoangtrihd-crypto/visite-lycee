# Chạy trên cloud sau chuan_bi.py : gộp các mặt cần nướng (nhà, đường, vỉa hè ; không xe, cây, dây) thành một vật, trải UV ánh sáng, tạo ảnh 10 cm một điểm
import bpy,sys,math,time,bmesh
S=bpy.context.scene;BO=('Mesh_','cay','day','xe','banh','bong','n1','n2','mt','nang','cot','bien','co_','ma_nha')
ds=[o for o in S.objects if o.type=='MESH' and not o.name.startswith(BO)]
bpy.ops.object.select_all(action='DESELECT')
for o in ds: o.select_set(True)
bpy.context.view_layer.objects.active=ds[0];bpy.ops.object.duplicate();dup=list(bpy.context.selected_objects)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.make_single_user(object=True,obdata=True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for o in bpy.context.selected_objects:
    if o.type=='MESH' and not o.data.color_attributes:
        ca=o.data.color_attributes.new('Color','FLOAT_COLOR','POINT')
        for v in ca.data: v.color=(1,1,1,1)
bpy.ops.object.join()
N=bpy.context.active_object;N.name='NUONG'
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT')
for f in N.data.polygons: f.select=math.hypot(f.center.x,f.center.y)>70   # chỉ nướng trong vòng 70 m, ngoài đó chỉ để che nắng
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
for o in bpy.context.selected_objects:
    if o!=N: o.name='CHE'
for o in ds: o.hide_render=True   # vật gốc ẩn lúc nướng, NUONG thay chỗ (ảnh chụp vẫn dùng vật gốc)
bm=bmesh.new();bm.from_mesh(N.data);A=sum(f.calc_area() for f in bm.faces);bm.free()
print('mặt',len(N.data.polygons),'diện tích m²',round(A),flush=True)
lm=N.data.uv_layers.new(name='lm');N.data.uv_layers.active=lm
t=time.time();bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.lightmap_pack(PREF_CONTEXT='ALL_FACES',PREF_PACK_IN_ONE=True,PREF_NEW_UVLAYER=False,PREF_BOX_DIV=12,PREF_MARGIN_DIV=0.05);bpy.ops.object.mode_set(mode='OBJECT')
print('trải UV',round(time.time()-t),'s',flush=True)
N['dien_tich']=A
bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath,compress=True)
