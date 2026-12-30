# Như rebake.py nhưng cho bản gần : nướng to gấp đôi rồi thu nhỏ, lấy hình mượt, chỉ lấy mặt cùng phía (chắn bùn mỏng không dính màu mặt trong).
# python3 -I rebake_min.py goc.glb giam.glb ra.glb cỡ
# Box-projection UVs on the simplified mesh + texture re-baked from the dense original (nearest vertex lookup).
import sys, struct, json, io, numpy as np
from PIL import Image, ImageFilter
from scipy.spatial import cKDTree
CT={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def load(fn):
    d=open(fn,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+ln]); bl=struct.unpack('<I',d[20+ln:24+ln])[0]; bin_=d[28+ln:28+ln+bl]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; n=NC[a['type']]; dt=np.dtype(CT[a['componentType']]); st=bv.get('byteStride') or dt.itemsize*n
        off=bv.get('byteOffset',0)+a.get('byteOffset',0); raw=np.frombuffer(bin_,dtype='u1',count=st*a['count'],offset=off).reshape(a['count'],st)[:, :dt.itemsize*n].copy()
        return raw.view(dt).reshape(a['count'],n)
    p=j['meshes'][0]['primitives'][0]
    P=acc(p['attributes']['POSITION']).astype('f4'); UV=acc(p['attributes']['TEXCOORD_0']).astype('f4'); I=acc(p['indices']).reshape(-1,3).astype('i8')
    im=None
    if 'images' in j:
        bv=j['bufferViews'][j['images'][0]['bufferView']]; im=Image.open(io.BytesIO(bin_[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')
    return P,UV,I,im
P0,UV0,I0,tex=load(sys.argv[1]); P1,_,I1,_=load(sys.argv[2]); S=int(sys.argv[4])*2; out=sys.argv[3]
VIEWS=None; import os; DEBUG=os.environ.get('DEBUG')
if len(sys.argv)>5:   # dossier de vues ortho (bakeshot.js) : couleur + profondeur, projection selon la normale de la face
    import os; vd=sys.argv[5]; meta=json.load(open(vd+'/meta.json')); R=meta['__']['R']; VIEWS={}
    DIRV={'pz':(0,0,1),'nz':(0,0,-1),'px':(1,0,0),'nx':(-1,0,0),'py':(0,1,0),'ny':(0,-1,0)}
    for k in DIRV:
        col=np.asarray(Image.open(f'{vd}/{k}.png').convert('RGB')); dep=np.fromfile(f'{vd}/{k}.f32','f4').reshape(R,R)
        M=np.array(meta[k]['proj']).reshape(4,4).T@np.array(meta[k]['view']).reshape(4,4).T
        VIEWS[k]=(col,dep,M)
    DIRK=list(DIRV); DIRM=np.array([DIRV[k] for k in DIRK],'f4')
print('orig',len(I0),'tris, simp',len(I1),'tris, tex',tex.size)
# --- unweld simplified mesh
T=P1[I1]                      # (n,3,3)
n=len(T); fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); area=np.linalg.norm(fn,axis=1)/2; fn/= (np.linalg.norm(fn,axis=1)[:,None]+1e-12)
# --- box direction per triangle
ax=np.abs(fn).argmax(1); sg=np.sign(fn[np.arange(n),ax]); grp=ax*2+(sg<0)      # 0..5
# plane coords (u,v) per group
other={0:(2,1),1:(0,2),2:(0,1)}
U=np.zeros((n,3,2),'f4')
for g in range(6):
    m=grp==g; a=g//2; neg=g%2; (ua,va)=other[a]
    u=T[m][:,:,ua]*(-1 if (neg^(a==1)) else 1); v=T[m][:,:,va]
    U[m,:,0]=u; U[m,:,1]=v
# --- charts = connected components (shared edge) within a group
import collections
edges=collections.defaultdict(list)
for t in range(n):
    for k in range(3):
        a=tuple(np.round(T[t,k],5)); b=tuple(np.round(T[t,(k+1)%3],5)); edges[(min(a,b),max(a,b))].append(t)
parent=np.arange(n)
def find(x):
    while parent[x]!=x: parent[x]=parent[parent[x]]; x=parent[x]
    return x
for e,ts in edges.items():
    for t in ts[1:]:
        if grp[t]==grp[ts[0]]: parent[find(t)]=find(ts[0])
root=np.array([find(t) for t in range(n)]); charts=np.unique(root); print('charts',len(charts))
# --- pack charts (shelf), scale so total area fits
rects=[]
for c in charts:
    m=root==c; lo=U[m].reshape(-1,2).min(0); hi=U[m].reshape(-1,2).max(0); rects.append((c,lo,hi-lo))
tot=sum(w*h for _,_,(w,h) in rects); pad=6
# iterative scale search
def pack(scale):
    order=sorted(rects,key=lambda r:-r[2][1]); x=y=rowh=0; pos={}
    for c,lo,(w,h) in order:
        pw=int(np.ceil(w*scale))+2*pad; ph=int(np.ceil(h*scale))+2*pad
        if pw>S: return None
        if x+pw>S: x=0; y+=rowh; rowh=0
        if y+ph>S: return None
        pos[c]=(x+pad,y+pad); x+=pw; rowh=max(rowh,ph)
    return pos
scale=np.sqrt(S*S*0.8/tot); pos=None
while pos is None: pos=pack(scale); scale*=0.97
print('px per unit',round(scale/0.97,1))
scale/=0.97
UVn=np.zeros_like(U)
for c,lo,wh in rects:
    m=root==c; x,y=pos[c]; UVn[m]=((U[m]-lo)*scale+np.array([x,y]))
# --- bake: rasterize triangles into atlas -> world position per texel
W=tex.size[0]; texa=np.asarray(tex)
TRI_MODE=len(I0)<400000
if TRI_MODE:
    T0=P0[I0]; tree=cKDTree(T0.mean(1)); K=32; FN0=np.cross(T0[:,1]-T0[:,0],T0[:,2]-T0[:,0]); FN0/=np.linalg.norm(FN0,axis=1)[:,None]+1e-12
    def sample_uv(wp,nn=None):
        _,cand=tree.query(wp,k=K)            # (m,K)
        tt=T0[cand]                           # (m,K,3,3)
        a=tt[:,:,0]; e0=tt[:,:,1]-a; e1=tt[:,:,2]-a; p=wp[:,None,:]-a
        d00=(e0*e0).sum(-1); d01=(e0*e1).sum(-1); d11=(e1*e1).sum(-1); d20=(p*e0).sum(-1); d21=(p*e1).sum(-1)
        den=d00*d11-d01*d01+1e-20; v=(d11*d20-d01*d21)/den; w=(d00*d21-d01*d20)/den
        v=np.clip(v,0,1); w=np.clip(w,0,1); s=v+w; over=s>1; v[over]/=s[over]; w[over]/=s[over]
        cp=a+e0*v[...,None]+e1*w[...,None]; dist=((cp-wp[:,None,:])**2).sum(-1)+np.where(FN0[cand]@nn<.2,.05**2,0); best=dist.argmin(1)
        r_=np.arange(len(wp)); ci=cand[r_,best]; vb=v[r_,best]; wb=w[r_,best]
        uvt=UV0[I0[ci]]; return uvt[:,0]*(1-vb-wb)[:,None]+uvt[:,1]*vb[:,None]+uvt[:,2]*wb[:,None]
else:
    tree=cKDTree(P0)
    def sample_uv(wp):
        _,idx=tree.query(wp,k=1); return UV0[idx]
atlas=np.zeros((S,S,3),'u1'); mask=np.zeros((S,S),bool); hole=np.zeros((S,S),bool); cover=np.zeros((S,S),bool)
for t in range(n):
    uv=UVn[t]; x0,y0=np.floor(uv.min(0)).astype(int)-1; x1,y1=np.ceil(uv.max(0)).astype(int)+1
    x0=max(x0,0);y0=max(y0,0);x1=min(x1,S-1);y1=min(y1,S-1)
    if x1<x0 or y1<y0: continue
    gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
    pts=np.stack([gx.ravel(),gy.ravel()],1)
    a,b,c=uv; d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9: continue
    l1=((b[0]-pts[:,0])*(c[1]-pts[:,1])-(c[0]-pts[:,0])*(b[1]-pts[:,1]))/d
    l2=((c[0]-pts[:,0])*(a[1]-pts[:,1])-(a[0]-pts[:,0])*(c[1]-pts[:,1]))/d
    l3=1-l1-l2; eps=-0.75/max(1,np.sqrt(abs(d)))   # slight expansion for edge coverage
    ins=(l1>=eps)&(l2>=eps)&(l3>=eps)
    if not ins.any(): continue
    l=np.stack([l1,l2,l3],1)[ins]; wp=l@T[t]
    suv=sample_uv(wp,fn[t])
    px=np.clip((suv[:,0]*W).astype(int),0,W-1); py=np.clip((suv[:,1]*tex.size[1]).astype(int),0,tex.size[1]-1)
    xs=pts[ins,0].astype(int); ys=pts[ins,1].astype(int)
    H=tex.size[1]; fx=np.clip(suv[:,0]*W-.5,0,W-1.001); fy=np.clip(suv[:,1]*H-.5,0,H-1.001); ix_=fx.astype(int); iy_=fy.astype(int); ax_=(fx-ix_)[:,None]; ay_=(fy-iy_)[:,None]
    col=((texa[iy_,ix_]*(1-ax_)+texa[iy_,ix_+1]*ax_)*(1-ay_)+(texa[iy_+1,ix_]*(1-ax_)+texa[iy_+1,ix_+1]*ax_)*ay_+.5).astype('u1')
    if VIEWS is not None:
        k=DIRK[int(np.argmax(DIRM@fn[t]))]; cimg,dimg,M=VIEWS[k]
        h=np.c_[wp,np.ones(len(wp))]@M.T; ndc=h[:,:3]/h[:,3:4]
        u=np.clip(((ndc[:,0]*.5+.5)*R).astype(int),0,R-1); v=np.clip(((.5-ndc[:,1]*.5)*R).astype(int),0,R-1)
        dt=ndc[:,2]*.5+.5; dr=dimg[v,u]; ok=(dr>=dt-0.02)&(dr<=dt+0.067)&(dr<0.999)
        if DEBUG and ok.mean()<0.7: print('tri',t,'dir',k,'ok',round(float(ok.mean()),2),'med dr-dt',round(float(np.median(dr-dt)),4),'center',T[t].mean(0).round(3))
        col=cimg[v,u]; hole[ys[~ok],xs[~ok]]=True; cover[ys,xs]=True
        xs=xs[ok]; ys=ys[ok]; col=col[ok]
    atlas[ys,xs]=col; mask[ys,xs]=True
# fill holes (texels covered by a triangle but with no valid sample) from the nearest valid texel
if VIEWS is not None and hole.any():
    from scipy import ndimage
    _,(iy,ix)=ndimage.distance_transform_edt(~mask,return_indices=True); h=hole&~mask
    atlas[h]=atlas[iy[h],ix[h]]; mask|=h; print('holes filled',int(h.sum()))
# dilate edges (fill padding) 
from scipy import ndimage
_,(iy,ix)=ndimage.distance_transform_edt(~mask,return_indices=True); img=Image.fromarray(atlas[iy,ix]).resize((S//2,S//2),Image.BOX)
# --- normals: smooth where angle < 60°
V=T.reshape(-1,3); key=np.round(V,5); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel()
fnr=np.repeat(fn*area[:,None],3,axis=0); acc=np.zeros((inv.max()+1,3)); np.add.at(acc,inv,fnr); sm=acc[inv]; sm/=np.linalg.norm(sm,axis=1)[:,None]+1e-12
fr=np.repeat(fn,3,axis=0); use=(np.sum(sm*fr,1)>0.5)[:,None]; N=np.where(use,sm,fr).astype('f4')
# --- write GLB
UVo=(UVn.reshape(-1,2)/S).astype('f4'); Pn=V.astype('f4'); idx=np.arange(len(V),dtype='u4')
bio=io.BytesIO(); img.save(bio,'JPEG',quality=94); jpg=bio.getvalue()
blobs=[Pn.tobytes(),N.tobytes(),UVo.tobytes(),idx.tobytes(),jpg]; bvs=[]; off=0; binp=b''
for i,b in enumerate(blobs):
    bvs.append({'buffer':0,'byteOffset':off,'byteLength':len(b)}| ({'target':34963} if i==3 else {'target':34962} if i<3 else {})); binp+=b; off+=len(b)
    while len(binp)%4: binp+=b'\0'; off+=1
j={'asset':{'version':'2.0','generator':'rebake.py'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],
 'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}]}],
 'accessors':[{'bufferView':0,'componentType':5126,'count':len(V),'type':'VEC3','min':Pn.min(0).tolist(),'max':Pn.max(0).tolist()},
  {'bufferView':1,'componentType':5126,'count':len(V),'type':'VEC3'},{'bufferView':2,'componentType':5126,'count':len(V),'type':'VEC2'},
  {'bufferView':3,'componentType':5125,'count':len(V),'type':'SCALAR'}],
 'bufferViews':bvs,'buffers':[{'byteLength':len(binp)}],'images':[{'bufferView':4,'mimeType':'image/jpeg'}],'samplers':[{'magFilter':9729,'minFilter':9987}],
 'textures':[{'sampler':0,'source':0}],'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':0.9}}]}
js=json.dumps(j).encode(); 
while len(js)%4: js+=b' '
tot=12+8+len(js)+8+len(binp)
with open(out,'wb') as f:
    f.write(b'glTF'+struct.pack('<II',2,tot)+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(binp))+b'BIN\0'+binp)
print('wrote',out,tot/1e6,'MB')
