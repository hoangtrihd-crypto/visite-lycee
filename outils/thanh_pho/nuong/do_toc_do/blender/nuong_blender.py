# blender -b nga_sau.blend -P nuong_blender.py -- <số tia> <cỡ điểm m> <thư mục ra> [cpu]
# Nướng ánh sáng (nắng + ánh sáng dội, không màu) cho nhà, đường, vỉa hè khu Ngã Sáu lúc 7 giờ 15/9, đo thời gian
import bpy,sys,os,time,math,json,bmesh
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from chung import canh
A=sys.argv[sys.argv.index('--')+1:];TIA=int(A[0]);CO=float(A[1]);RA=A[2];os.makedirs(RA,exist_ok=True);GPU=not(len(A)>3 and A[3]=='cpu')
S=bpy.context.scene;dev=canh(7,TIA,GPU);S.cycles.use_denoising=False
N=S.objects['NUONG'];N.hide_render=False
for o in S.objects:
    if o.type=='MESH' and o not in(N,S.objects.get('CHE')) and not o.hide_render and o.name.startswith(('Mesh_','cay','day','xe','banh','cot','bien','co_','ma_nha'))==False: o.hide_render=True
me=N.data;lm=me.uv_layers['lm'];bm=bmesh.new();bm.from_mesh(me);ul=bm.loops.layers.uv['lm']
A3=0;AU=0
for f in bm.faces:
    A3+=f.calc_area();l=f.loops;p=[x[ul].uv for x in l]
    AU+=abs(sum(p[i].x*p[(i+1)%len(p)].y-p[(i+1)%len(p)].x*p[i].y for i in range(len(p))))/2
bm.free()
side=int(math.ceil(math.sqrt(A3/(AU*CO*CO))/64)*64);print('phần UV dùng',round(AU,3),flush=True)
if side>12288: print('ảnh quá lớn');sys.exit(1)
print('diện tích',round(A3),'m², ảnh',side,'x',side,'điểm',CO*100,'cm, tia',TIA,'máy',dev,flush=True)
img=bpy.data.images.new('lm',side,side,float_buffer=True)
for m in me.materials:
    nt=m.node_tree;n=nt.nodes.new('ShaderNodeTexImage');n.image=img;u=nt.nodes.new('ShaderNodeUVMap');u.uv_map='lm';nt.links.new(u.outputs[0],n.inputs[0]);nt.nodes.active=n;n.select=True
bpy.ops.object.select_all(action='DESELECT');N.select_set(True);bpy.context.view_layer.objects.active=N
S.render.bake.use_pass_direct=True;S.render.bake.use_pass_indirect=True;S.render.bake.use_pass_color=False;S.render.bake.margin=2;S.render.bake.target='IMAGE_TEXTURES'
t=time.time();bpy.ops.object.bake(type='DIFFUSE',uv_layer='lm');dt=time.time()-t
print('NUONG_XONG',json.dumps({'giay':round(dt,1),'m2':round(A3),'anh':side,'tia':TIA,'co_cm':CO*100,'may':dev,'giay_10000m2':round(dt/A3*1e4,1)}),flush=True)
import platform
kq={'cach':'Blender Cycles','tia':TIA,'co_cm':CO*100,'may':dev,'giay':round(dt,1),'m2':round(A3),'giay_10000m2':round(dt/A3*1e4,1),'anh':side,'cpu':platform.processor(),'nhan':os.cpu_count(),'blender':bpy.app.version_string}
open(os.path.join(RA,'ket_qua.txt'),'a',encoding='utf-8').write(time.strftime('%Y-%m-%d %H:%M ')+json.dumps(kq,ensure_ascii=False)+'\n')
print(f'\n==> Blender {TIA} tia trên {dev}: {dt:.0f} giây cho {A3:.0f} m²  ({dt/A3*1e4:.0f} giây cho 10.000 m²)\n',flush=True)
img.scale(2048,2048);img.filepath_raw=os.path.join(RA,f'anh_nuong_blender_{TIA}tia_{dev}.png');img.file_format='PNG';img.save()
