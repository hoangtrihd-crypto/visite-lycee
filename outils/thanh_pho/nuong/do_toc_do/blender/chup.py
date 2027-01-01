# blender -b nga_sau.blend -P chup.py -- <giờ> <số mẫu> <rộng> <thư mục ra>  : chụp 3 góc n1, n2, mt (ngược nắng)
import bpy,sys,os,time,math,mathutils
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from chung import canh,mattroi
A=sys.argv[sys.argv.index('--')+1:];gio=float(A[0]);mau=int(A[1]);W=int(A[2]);RA=A[3];os.makedirs(RA,exist_ok=True)
S=bpy.context.scene
for o in S.objects:
    if o.type=='MESH': o.hide_render=o.name in('NUONG','CHE')   # chụp bằng vật gốc
dev=canh(gio,mau);S.cycles.use_denoising=True
try: S.cycles.denoiser='OPENIMAGEDENOISE'
except Exception: pass
S.render.resolution_x=W;S.render.resolution_y=int(W/1.6);S.render.resolution_percentage=100;S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=90
d,el,az=mattroi(gio)
n1=S.objects['n1'];mt=S.objects.get('mt') or bpy.data.objects.new('mt',n1.data.copy())
if mt.name not in S.collection.objects: S.collection.objects.link(mt)
mt.location=n1.location+mathutils.Vector((0.2*0,0,0));h=mathutils.Vector((d.x,d.y,0)).normalized();f=(h*math.cos(math.radians(10))+mathutils.Vector((0,0,math.sin(math.radians(10))))).normalized();mt.rotation_euler=f.to_track_quat('-Z','Y').to_euler()
for k in A[4].split(',') if len(A)>4 else ['n1','n2','mt']:
    S.camera=S.objects[k];t=time.time();S.render.filepath=os.path.join(RA,f'blender_{int(gio)}h_{k}.jpg');bpy.ops.render.render(write_still=True);print('CHUP',k,dev,round(time.time()-t,1),'s',flush=True)
