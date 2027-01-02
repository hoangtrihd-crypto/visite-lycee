"""Nướng ánh sáng thành phố bằng Blender Cycles (card đồ họa), ghi thẳng ra ô ảnh của game (t_*.webp, d_*.webp, o_*.json, muc.json).
blender -b -P nuong_bl.py -- <thư mục dữ liệu (dump)> <thư mục ra> <ô,ô,...> [số tia=64] [giờ=7] [cpu]
Dữ liệu : dump của xuat.cjs (p/uv/al/tx*.f32|i32, meta.json, o.json, qp.f32, qi.i32) — hoặc bản cắt của gói đo tốc độ.
Cùng cách xếp trang với nuong.py : mỗi mặt (qp, 4 góc) chiếm khung qi (trang, x, y, w, h, cờ 1 trước / 2 sau / 3 cả hai, mặt sau đặt bên phải).
Đơn vị giống nuong.py : E = nắng trực tiếp × ES + 2,4 × ánh sáng trời và dội ; ảnh ghi sqrt(E / 2,5)."""
import bpy,bmesh,sys,os,json,math,time
import numpy as np
A=sys.argv[sys.argv.index('--')+1:];DU=A[0].rstrip('/\\')+os.sep;RA=A[1].rstrip('/\\')+os.sep;O=A[2].split(',');TIA=int(A[3]) if len(A)>3 else 64;GIO=float(A[4]) if len(A)>4 else 7.;CPU=len(A)>5 and A[5]=='cpu'
os.makedirs(RA,exist_ok=True);T0=time.time()
CE=4031.488;TR=1024;K=1/39.37;IND=2.4;DOY=258
ES=np.array([1.5,1.28,.96],np.float32);NEN=np.array([.5,.53,.58],np.float32);NG=np.array([.5,.44,.33],np.float32)
def mattroi(h):
    la=math.radians(20.941625);dec=math.radians(23.44)*math.sin(2*math.pi*(284+DOY)/365);B=2*math.pi*(DOY-81)/364
    eot=9.87*math.sin(2*B)-7.53*math.cos(B)-1.5*math.sin(B);H=math.radians((h+(4*(106.336191-105)+eot)/60-12)*15)
    el=math.asin(math.sin(la)*math.sin(dec)+math.cos(la)*math.cos(dec)*math.cos(H));az=math.atan2(math.sin(H),math.cos(H)*math.sin(la)-math.tan(dec)*math.cos(la))
    return np.array([-math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)],np.float32)
SUN=mattroi(GIO)
M=json.load(open(DU+'meta.json'));J=json.load(open(DU+'o.json'))
g=lambda t,d,s:np.concatenate([np.fromfile(DU+f'{t}{k:03d}.{"i32" if d==np.int32 else "f32"}',d) for k in range(M['phan'])]).reshape(s)
if os.path.exists(DU+'p.f32'):   # gói gọn cho máy anh LE (goi_tp.py) : một tệp mỗi thứ, AL nửa độ chính xác, chỉ giữ loại mặt
    P=np.fromfile(DU+'p.f32',np.float32).reshape(-1,3,3);AL=np.fromfile(DU+'al.f16',np.float16).reshape(-1,3).astype(np.float32);LOAI=np.fromfile(DU+'loai.u8',np.int8)
else: P=g('p',np.float32,(-1,3,3));AL=g('al',np.float32,(-1,3));LOAI=g('tx',np.int32,(-1,2))[:,1].astype(np.int8)
IJ=np.array([[int(v) for v in k.split('_')] for k in O]);x0,x1=IJ[:,0].min()*CE-8000,(IJ[:,0].max()+1)*CE+8000;z0,z1=IJ[:,1].min()*CE-8000,(IJ[:,1].max()+1)*CE+8000
a=P[:,0];k=(a[:,0]>x0)&(a[:,0]<x1)&(a[:,2]>z0)&(a[:,2]<z1);P=P[k].copy();AL=AL[k];LOAI=LOAI[k]   # che nắng trong vòng 200 m quanh các ô
n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
k=LOAI==0;AL[k]/=(NEN+NG*np.maximum(0,n[k]@SUN)[:,None]);AL[LOAI==1]/=.72;AL=np.clip(AL,.03,.8);AL=(.6*AL+.4*AL.mean(1,keepdims=True)).astype(np.float32)   # như nuong.py
C0=np.array([IJ[:,0].mean()*CE+CE/2,0,IJ[:,1].mean()*CE+CE/2],np.float32)   # gốc toạ độ Blender : giữa các ô (số nhỏ, đỡ sai số)
def bl(p): p=(p-C0)*K;return np.stack([p[...,0],-p[...,2],p[...,1]],-1)   # game (x, y lên, z nam) -> Blender (x, y bắc, z lên), mét
print('tam giác che nắng',len(P),flush=True)

bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def luoi(ten,V,F,uv=None,mau=None,mt=None):
    me=bpy.data.meshes.new(ten);me.from_pydata([],[],[]);nv=len(V);me.vertices.add(nv);me.vertices.foreach_set('co',V.ravel().astype(np.float32))
    nf=len(F);me.loops.add(nf*3);me.polygons.add(nf);me.loops.foreach_set('vertex_index',F.ravel().astype(np.int32));me.polygons.foreach_set('loop_start',np.arange(0,nf*3,3,dtype=np.int32));me.polygons.foreach_set('loop_total',np.full(nf,3,np.int32))
    if mt is not None: me.polygons.foreach_set('material_index',mt.astype(np.int32))
    me.update(calc_edges=True)
    if uv is not None: l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',uv.ravel().astype(np.float32))
    if mau is not None: c=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');c.data.foreach_set('color',mau.ravel().astype(np.float32))
    o=bpy.data.objects.new(ten,me);S.collection.objects.link(o);return o
def vl(ten,alpha=1.):
    m=bpy.data.materials.new(ten);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');d=nt.nodes.new('ShaderNodeBsdfDiffuse');nt.links.new(d.outputs[0],o.inputs[0])
    c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Col';nt.links.new(c.outputs[0],d.inputs['Color'])
    if alpha<1:   # tán lá : 1/5 tia lọt qua (như nuong.py)
        t=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=alpha;nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(d.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0])
    return m
# 1. cảnh che nắng (mọi tam giác) : màu dội theo AL
V=bl(P).reshape(-1,3);F=np.arange(len(V)).reshape(-1,3);mau=np.concatenate([np.repeat(AL[:,None,:],3,1),np.ones((len(P),3,1),np.float32)],2)
oc=luoi('CHE',V,F,mau=mau,mt=(LOAI==1).astype(np.int32));oc.data.materials.append(vl('dac'));oc.data.materials.append(vl('la',.8))
# 2. mặt trời (nắng trực tiếp × 1, ánh sáng dội từ nắng × 2,4 : dùng Light Path) ; trời như troi() của nuong.py × 2,4
d=bl(SUN[None]+C0)[0]*39.37;d=d/np.linalg.norm(d)
import mathutils
Ld=bpy.data.lights.new('nang','SUN');Ld.angle=math.radians(.8);Ld.use_nodes=True;nt=Ld.node_tree;em=nt.nodes['Emission'];lp=nt.nodes.new('ShaderNodeLightPath');mp=nt.nodes.new('ShaderNodeMath');mp.operation='MULTIPLY_ADD'
mp.inputs[1].default_value=IND-1;mp.inputs[2].default_value=1.;nt.links.new(lp.outputs['Ray Depth'],mp.inputs[0]);mn=nt.nodes.new('ShaderNodeMath');mn.operation='MINIMUM';mn.inputs[1].default_value=IND;nt.links.new(mp.outputs[0],mn.inputs[0]);nt.links.new(mn.outputs[0],em.inputs['Strength'])
Ld.energy=float(ES.max())*float(os.environ.get('SUN_CAL',math.pi));Ld.color=tuple(ES/ES.max())   # SUN_CAL : đổi đơn vị mặt trời Blender sang đơn vị nuong.py (đo một lần)
ol=bpy.data.objects.new('nang',Ld);S.collection.objects.link(ol);ol.rotation_euler=mathutils.Vector(-d).to_track_quat('-Z','Y').to_euler()
W=bpy.data.worlds.new('troi');S.world=W;W.use_nodes=True;nt=W.node_tree;nt.nodes.clear();wo=nt.nodes.new('ShaderNodeOutputWorld');bg=nt.nodes.new('ShaderNodeBackground');nt.links.new(bg.outputs[0],wo.inputs[0])
tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(tc.outputs['Generated'],sp.inputs[0])
# Generated của trời = hướng nhìn : z lên. e = clamp(z,0,1)^.6 ; màu = mix(chân trời, đỉnh, e) × .95 × 2,4 ; dưới chân trời tối
cl=nt.nodes.new('ShaderNodeClamp');nt.links.new(sp.outputs['Z'],cl.inputs[0]);pw=nt.nodes.new('ShaderNodeMath');pw.operation='POWER';pw.inputs[1].default_value=.6;nt.links.new(cl.outputs[0],pw.inputs[0])
mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';nt.links.new(pw.outputs[0],mx.inputs['Factor'])
h=np.array([.66,.7,.76])*.95*IND;z=np.array([.34,.46,.7])*.95*IND;mx.inputs['A'].default_value=(*h,1);mx.inputs['B'].default_value=(*z,1)
gt=nt.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=-.02;nt.links.new(sp.outputs['Z'],gt.inputs[0])
mm=nt.nodes.new('ShaderNodeMix');mm.data_type='RGBA';mm.blend_type='MULTIPLY';mm.inputs['Factor'].default_value=1;nt.links.new(mx.outputs['Result'],mm.inputs['A']);nt.links.new(gt.outputs[0],mm.inputs['B']);nt.links.new(mm.outputs['Result'],bg.inputs['Color'])
# 3. mặt cần nướng : tường, mái theo trang của game ; mặt đất theo ô 10 cm nhìn từ trên
QP=np.fromfile(DU+'qp.f32',np.float32).reshape(-1,4,3);QI=np.fromfile(DU+'qi.i32',np.int32).reshape(-1,6)
ANH={};NUONG=[]
def anh(ten,s=TR):
    i=bpy.data.images.new(ten,s,s,float_buffer=True,alpha=False);i.generated_color=(0,0,0,1);ANH[ten]=i;return i
def vl_anh(ten,img):
    m=bpy.data.materials.new(ten);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');d=nt.nodes.new('ShaderNodeBsdfDiffuse');d.inputs['Color'].default_value=(1,1,1,1);nt.links.new(d.outputs[0],o.inputs[0])
    t=nt.nodes.new('ShaderNodeTexImage');t.image=img;t.interpolation='Closest';nt.nodes.active=t;t.select=True;return m
def an(o):   # mặt nướng không che tia của ai
    for p in ('visible_camera','visible_diffuse','visible_glossy','visible_transmission','visible_volume_scatter','visible_shadow'): setattr(o,p,False)
for t in O:
    e=J[t];qi=QI[e['q0']:e['q1']];qp=QP[e['q0']:e['q1']];N=e['n']
    imgs=[anh(f't_{t}_{i}') for i in range(N)];mats=[vl_anh(f'm_{t}_{i}',imgs[i]) for i in range(N)]
    n=np.cross(qp[:,2]-qp[:,0],qp[:,3]-qp[:,1]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    for mat in (0,1):   # 0 mặt trước, 1 mặt sau (nướng riêng lượt hai : hai mặt trùng chỗ)
        s=np.flatnonzero(qi[:,5]!=2) if mat==0 else np.flatnonzero(qi[:,5]>1)
        if not len(s): continue
        B=qp[s];ea=np.linalg.norm(B[:,1]-B[:,0],axis=1);ec=np.maximum(np.linalg.norm(B[:,3]-B[:,0],axis=1),np.linalg.norm(B[:,2]-B[:,1],axis=1));du=np.minimum(.4,1.2/np.maximum(ea,.1))[:,None];dv=np.minimum(.4,1.2/np.maximum(ec,.1))[:,None]
        bi=lambda u,v:(1-u)*(1-v)*B[:,0]+u*(1-v)*B[:,1]+u*v*B[:,2]+(1-u)*v*B[:,3]   # lùi vào 1,2 đơn vị như nuong.py : điểm mép khỏi lọt vào tường bên cạnh
        q=np.stack([bi(du,dv),bi(1-du,dv),bi(1-du,1-dv),bi(du,1-dv)],1)+(n[s]*(-1 if mat else 1))[:,None,:]*1.;Q=qi[s];x=Q[:,1]+np.where(Q[:,5]==3,Q[:,3],0)*mat;y=Q[:,2];w=Q[:,3];hh=Q[:,4]
        U=np.stack([np.stack([x,y],1),np.stack([x+w,y],1),np.stack([x+w,y+hh],1),np.stack([x,y+hh],1)],1).astype(np.float32)/TR;U[...,1]=1-U[...,1]   # góc mặt -> mép khung điểm ; ảnh Blender đếm hàng từ dưới
        V=bl(q).reshape(-1,3);b=np.arange(len(s))*4;Fq=np.stack([b,b+1,b+2,b,b+2,b+3],1).reshape(-1,3)
        if mat: Fq=Fq[:,::-1]
        uv=U.reshape(-1,2)[Fq.ravel()];V2=V[Fq.ravel()];F2=np.arange(len(V2)).reshape(-1,3)
        o=luoi(f'Q_{t}_{mat}',V2,F2,uv=uv,mt=np.repeat(Q[:,0],2))
        for m in mats: o.data.materials.append(m)
        an(o);NUONG.append((o,mat))
    # mặt đất : tam giác đất (LOAI 3) đè lên ô, nâng 1 đơn vị như nuong.py, UV = toạ độ trong ô
    i0,j0=[int(v) for v in t.split('_')];gd=anh(f'd_{t}');pd=P[LOAI==3];c=pd.mean(1);kk=(c[:,0]>i0*CE-300)&(c[:,0]<(i0+1)*CE+300)&(c[:,2]>j0*CE-300)&(c[:,2]<(j0+1)*CE+300)&(pd[:,:,1].max(1)<42);pd=pd[kk].copy();pd[:,:,1]+=1.
    uv=np.stack([(pd[...,0]-i0*CE)/CE,1-(pd[...,2]-j0*CE)/CE],-1).reshape(-1,2);V=bl(pd).reshape(-1,3);F=np.arange(len(V)).reshape(-1,3)
    nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F[nn[:,2]<0]=F[nn[:,2]<0][:,::-1]   # mặt đất quay lên trời
    og=luoi(f'D_{t}',V,F,uv=uv[F.ravel()])
    og.data.materials.append(vl_anh(f'md_{t}',gd));an(og);NUONG.append((og,2))
print('dựng cảnh',round(time.time()-T0),'s ; mặt nướng',sum(len(o.data.polygons) for o,_ in NUONG),flush=True)
# 4. Cycles
S.render.engine='CYCLES';c=S.cycles;c.samples=TIA;c.use_denoising=False;c.max_bounces=3;c.diffuse_bounces=2;c.glossy_bounces=0;c.transmission_bounces=0;c.transparent_max_bounces=6;c.caustics_reflective=False;c.caustics_refractive=False
dev='CPU'
if not CPU:
    pr=bpy.context.preferences.addons['cycles'].preferences
    for ty in ('OPTIX','CUDA','HIP','ONEAPI','METAL'):
        try:
            pr.compute_device_type=ty;pr.get_devices();ds=[x for x in pr.devices if x.type==ty]
            if ds:
                for x in pr.devices: x.use=(x.type==ty)
                dev=ty;break
        except Exception: pass
c.device='GPU' if dev!='CPU' else 'CPU'
b=S.render.bake;b.use_pass_color=False;b.margin=0;b.target='IMAGE_TEXTURES'
def doc_anh(): 
    R={}
    for k,im in ANH.items(): a=np.empty(im.size[0]*im.size[1]*4,np.float32);im.pixels.foreach_get(a);R[k]=a.reshape(im.size[1],im.size[0],4)[...,:3].copy()
    return R
def nuong_het(tt,gt,so):   # một lượt nướng cho mọi mặt : tt = ánh sáng thẳng, gt = ánh sáng dội (trời + nảy)
    b.use_pass_direct=tt;b.use_pass_indirect=gt;c.samples=so
    for luot in (0,1,2):   # 0 mặt trước, 1 mặt sau, 2 mặt đất (lấp chỗ trống dưới nhà bằng margin)
        ob=[o for o,m in NUONG if m==luot and len(o.data.polygons)]   # ô không có mặt đất, không có mặt sau : bỏ qua
        for o,m in NUONG: o.hide_render=(m!=luot)
        if not ob: continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in ob: o.select_set(True)
        bpy.context.view_layer.objects.active=ob[0]
        bpy.ops.object.bake(type='DIFFUSE',use_clear=(luot!=1),margin=(64 if luot==2 else 0))
        print('lượt',('thẳng' if tt else 'dội'),luot,round(time.time()-t1),'s',flush=True)
    return doc_anh()
t1=time.time()
GT_A=nuong_het(True,True,TIA)   # đủ cả : TIA tia mỗi điểm
KB=bg.inputs['Strength'].default_value;bg.inputs['Strength'].default_value=0.
TT_A=nuong_het(True,False,int(os.environ.get('TIA_NANG',8)))   # chỉ nắng thẳng (tắt trời) : ít tia là đủ, giữ nét bóng 10 cm
bg.inputs['Strength'].default_value=KB
for k in GT_A: GT_A[k]=GT_A[k]-TT_A[k]   # phần trời + dội : mượt, làm mờ trong từng mặt cho hết hạt (như Embree gom thưa rồi làm mượt)
tb=time.time()-t1
# 5. ghi ảnh như nuong.py : sqrt(E / 2,5) × 255, hàng đầu ở trên ; mặt đất làm mờ nhẹ như bản Embree
def luu(a,f,q):   # ảnh 8 bit ra webp bằng chính Blender (Blender của anh không có PIL)
    h,w=a.shape[:2];im=bpy.data.images.new('ra',w,h,alpha=False);im.colorspace_settings.name='Non-Color'
    b=np.concatenate([a[::-1].astype(np.float32)/255,np.ones((h,w,1),np.float32)],2);im.pixels.foreach_set(b.ravel());im.file_format='WEBP';im.filepath_raw=f
    try: im.save(quality=q)
    except TypeError: im.save()
    bpy.data.images.remove(im)
LUU_F=os.environ.get('LUU_F')   # thử : ghi cả số thực để so với Embree
def ra(img,k=1.):
    a=np.empty(img.size[0]*img.size[1]*4,np.float32);img.pixels.foreach_get(a);a=a.reshape(img.size[1],img.size[0],4)[::-1,:,:3]*k
    if LUU_F: np.save(RA+img.name+'.npy',a.astype(np.float16))
    return np.clip(np.sqrt(np.maximum(a,0)/2.5)*255+.5,0,255).astype(np.uint8)
KD=float(os.environ.get('KD_BL',1.))
def lap(t):   # điểm còn đen trong khung một mặt (góc lọt vào vật khác) : lấy trung bình các điểm sáng của chính mặt đó
    e=J[t];qi=QI[e['q0']:e['q1']];PG={}
    for i in range(e['n']):
        im=ANH[f't_{t}_{i}'];a=np.empty(TR*TR*4,np.float32);im.pixels.foreach_get(a);PG[i]=a.reshape(TR,TR,4)
    for q in qi:
        for mat in (0,1):
            if (mat==0 and q[5]==2) or (mat==1 and q[5]<2): continue
            x=q[1]+(q[3] if (mat and q[5]==3) else 0);w,h=q[3],q[4];y0=TR-q[2]-h;r=PG[q[0]][y0:y0+h,x:x+w,:3];m=r.sum(2)>1e-4
            if m.any() and not m.all(): r[~m]=r[m].mean(0)
    for i,a in PG.items(): ANH[f't_{t}_{i}'].pixels.foreach_set(a.ravel())
def nhan(t):   # số mặt của từng điểm ảnh (hàng dưới lên như Blender), để làm mờ không lan sang mặt bên cạnh
    e=J[t];qi=QI[e['q0']:e['q1']];L={i:np.zeros((TR,TR),np.int32) for i in range(e['n'])}
    for k,q in enumerate(qi):
        for mat in (0,1):
            if (mat==0 and q[5]==2) or (mat==1 and q[5]<2): continue
            x=q[1]+(q[3] if (mat and q[5]==3) else 0);w,h=q[3],q[4];y0=TR-q[2]-h;L[q[0]][y0:y0+h,x:x+w]=2*k+1+mat
    return L
def mo(a,lab,r,lan=2):   # làm mờ hộp r điểm, chỉ lấy điểm cùng mặt
    for _ in range(lan):
        for ax in (0,1):
            s=a.copy();n=np.ones(lab.shape,np.float32)
            for d in range(1,r+1):
                for sg in (-1,1):
                    ok=(np.roll(lab,sg*d,ax)==lab)&(lab>0);s+=np.roll(a,sg*d,ax)*ok[...,None];n+=ok
            a=s/n[...,None]
    return a
for t in O:
    L=nhan(t)
    for i in range(J[t]['n']):
        k=f't_{t}_{i}';ANH[k].pixels.foreach_set(np.concatenate([TT_A[k]+np.maximum(mo(GT_A[k],L[i],int(os.environ.get('MO_T',3))),0),np.ones((TR,TR,1),np.float32)],2).ravel())
    k=f'd_{t}';g=GT_A[k];lab=((g+TT_A[k]).sum(2)>1e-5).astype(np.int32)
    ANH[k].pixels.foreach_set(np.concatenate([TT_A[k]+np.maximum(mo(g,lab,int(os.environ.get('MO_D',5))),0),np.ones((TR,TR,1),np.float32)],2).ravel())
for t in O: lap(t)   # hệ số chỉnh độ sáng cho khớp Embree (đo trên Ngã Sáu)
for t in O:
    e=J[t]
    for i in range(e['n']): luu(ra(ANH[f't_{t}_{i}'],KD),RA+f't_{t}_{i}.webp',78)
    luu(ra(ANH[f'd_{t}'],KD),RA+f'd_{t}.webp',80)
    json.dump(e['muc'],open(RA+f'o_{t}.json','w'),separators=(',',':'))
kq={'cach':'Blender nướng game','o':O,'tia':TIA,'gio':GIO,'may':dev,'giay_nuong':round(tb,1),'giay_tong':round(time.time()-T0,1),'blender':bpy.app.version_string}
print('KET_QUA',json.dumps(kq,ensure_ascii=False),flush=True)
open(RA+'ket_qua.txt','a',encoding='utf-8').write(json.dumps(kq,ensure_ascii=False)+'\n')
