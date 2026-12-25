"""Mẫu cây phố nhẹ cho v37 : thân lấy từ các cây GLB của dự án (Tripo, giảm mặt), lá là các tấm chéo dùng chung một tờ lá.
python3 mau_cay.py <thư mục có d_sau.glb d_phuong.glb d_bang.glb d_bl1.glb d_bl4.glb (đã dequantize)> <v37/tp/>  →  cay.bin, cay_mau.json, cay_la.webp"""
import sys,json,math,numpy as np
from PIL import Image,ImageDraw
from scipy.spatial import cKDTree
import fast_simplification as fs
from doc_glb import doc
I,O=sys.argv[1:3]; R=np.random.default_rng(7); C=256
M={k:doc(f'{I}/d_{k}.glb') for k in('sau','phuong','bang','bl1','bl4')}
# ---- tờ lá : 8 × 4 ô 256 px, mỗi loại 2 ô
TO=Image.new('RGBA',(C*8,C*4)); O_={}; dem=0
def them(ten,ims):
  global dem; O_[ten]=[]
  for a in ims: TO.paste(a.resize((C-8,C-8),Image.LANCZOS),(dem%8*C+4,dem//8*C+4)); O_[ten].append(dem); dem+=1
def cat(im,bo): w,h=im.size; return im.convert('RGBA').crop([round(bo[0]*w),round(bo[1]*h),round(bo[2]*w),round(bo[3]*h)])
sat=lambda a:a.crop(a.getbbox())
s=M['sau'][1]['im']; them('sau',[sat(cat(s,b)) for b in((0,0,.5,.5),(0,.5,.5,1))])
p=M['phuong'][1]['im']; them('phuong',[sat(cat(p,b)) for b in((0,0,.5,.5),(.5,.5,1,1))])
p=M['phuong'][2]['im']; them('phuong_hoa',[sat(cat(p,b)) for b in((0,0,.5,1),(.5,0,1,1))])
bg=M['bang'][1]['im']; LB=[sat(cat(bg,(i%4/4,i//4/2,i%4/4+.25,i//4/2+.5))) for i in range(8)]
bl=M['bl1'][1]['im']; LL=[sat(cat(bl,(i%4/8,i//4/2,i%4/8+.125,i//4/2+.5))) for i in range(8)]; HL=[sat(cat(bl,(.5+i/4,0,.75+i/4,1))) for i in range(2)]
def to(a,k): b=np.asarray(a).astype(float); b[...,:3]=np.clip(b[...,:3]*k,0,255); return Image.fromarray(b.astype(np.uint8))
def chum(la,n,dai,rong,tam=.5,ru=0):   # chùm lá : n lá quanh vài tâm ; dai, rong : phần của ô ; ru : lá rủ xuống
  S=Image.new('RGBA',(512,512))
  for i in range(n):
    if ru: x,y=R.uniform(.18,.82),R.uniform(.05,.62); g=180+R.normal(0,28)
    else: t=i*2.39996; q=tam*math.sqrt((i+.5)/n)*.5; x,y=.5+q*math.cos(t),.5+q*math.sin(t); g=-math.degrees(t)-90+R.normal(0,14)
    L=la[R.integers(len(la))].resize((max(2,int(512*rong*R.uniform(.85,1.1))),int(512*dai*R.uniform(.8,1.1))),Image.LANCZOS); L=to(L,R.uniform(.72,1.12)); w,h=L.size; K=Image.new('RGBA',(2*h,2*h)); K.paste(L,(h-w//2,0)); K=K.rotate(g,Image.BICUBIC); S.alpha_composite(K.crop(K.getbbox()),(0,0)) if 0 else S.paste(K,(int(x*512)-h,int(y*512)-h),K)
  return S
them('bang',[chum(LB[:5]+LB[:4],34,.21,.1,.68),chum(LB[:4]*3+[LB[5]],32,.22,.105,.68)])
them('bang_lang',[chum(LL[:6],70,.17,.07,.8),chum(LL[:6]*4+[LL[6]],66,.17,.07,.8)]); them('bang_lang_hoa',HL)
hep=[a.resize((a.width//2,a.height)) for a in LB[:4]]
def xoan(n,k):   # hoa sữa : vài vòng 7 lá thuôn xoè như bàn tay
  S=Image.new('RGBA',(512,512))
  for _ in range(n):
    x,y=R.uniform(.16,.84)*512,R.uniform(.16,.84)*512; a0=R.uniform(0,360); s_=R.uniform(.8,1.1)*k; f=R.uniform(.7,1.1)
    for i in range(7):
      L=to(hep[i%4],f*R.uniform(.9,1.08)); L=L.resize((int(38*s_),int(118*s_)),Image.LANCZOS); h=L.height; K=Image.new('RGBA',(2*h,2*h)); K.paste(L,(h-L.width//2,0)); K=K.rotate(a0+i*360/7,Image.BICUBIC); S.paste(K,(int(x)-h,int(y)-h),K)
  return S
them('hoa_sua',[xoan(20,.62),xoan(18,.66)]); them('la_nho',[chum(LB[:3],150,.075,.045,.9),chum([LB[2],LB[4]],140,.075,.045,.9)])
vang=[to(a,1.12) for a in(LL[1],LL[3],LL[4])]; them('la_ru',[chum(LL[:4]+vang,58,.21,.075,ru=1),chum(vang+LL[:2],54,.21,.075,ru=1)]); them('hoang_nam',[chum([to(a,.75) for a in LL[:4]],60,.27,.05,ru=1),chum([to(a,.8) for a in LL[:3]],55,.27,.05,ru=1)])
# tàu cau vua : sống lá và lá chét hai bên
K=Image.new('RGBA',(512,512)); d=ImageDraw.Draw(K); d.line([(256,508),(256,8)],fill=(96,120,60,255),width=9)
for i in range(64):
  y=500-i*7.6; l=(70+150*math.sin(min(1,(i+6)/64)*3.0))*(.9+.2*R.random()); c=(int(52+R.random()*30),int(96+R.random()*36),int(44+R.random()*16),255)
  for k in(-1,1): d.polygon([(256,y),(256+k*l,y-l*.32),(256,y-9)],fill=c)
them('cau',[K])
A=np.asarray(TO).copy(); a=A[...,3]>20; ds=cKDTree(np.argwhere(a)); q=np.argwhere(~a); _,j=ds.query(q); A[q[:,0],q[:,1],:3]=A[np.argwhere(a)[j][:,0],np.argwhere(a)[j][:,1],:3]; Image.fromarray(A).save(O+'/cay_la.webp',quality=82,exact=True)
# ---- thân
def than(m,n):
  v,f=m['v'],m['f']; c=m['c']
  if c is None: t=np.asarray(m['im'].convert('RGB')).astype(float)/255; h,w=t.shape[:2]; u=m['uv']; c=t[np.clip((u[:,1]%1*h).astype(int),0,h-1),np.clip((u[:,0]%1*w).astype(int),0,w-1)]*np.array((m['base'] or [1,1,1])[:3])**.45
  else: c=np.clip(c,0,1)**(1/2.2)
  k=np.round(v,4); K,ix=np.unique(k,axis=0,return_inverse=True); ix=ix.ravel(); g=ix[f]; g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])]
  if len(g)>n*1.1: V,F=fs.simplify(K.astype(np.float32),g.astype(np.int32),target_reduction=1-n/len(g),agg=4)
  else: V,F=K,g
  T=cKDTree(v); _,j=T.query(V,k=6); cv=c[j].mean(1); cv=.45*cv+.55*c.mean(0); P=V[F]; nn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; s=.8+.2*(nn@np.array([.5,.5,.7])); cc=cv[F]*s[:,None,None]
  return P.reshape(-1,3),cc.reshape(-1,3)
def tam_goc(m,q=.55):   # tâm các chùm lá : gom lá theo ô q mét
  P=m['v'][m['f']].mean(1); k=np.floor(P/q).astype(int); K,ix=np.unique(k,axis=0,return_inverse=True); ix=ix.ravel(); n=np.bincount(ix); X=np.stack([np.bincount(ix,P[:,i])/n for i in range(3)],1); return X[n>=np.quantile(n,.12)]
def tam_the(m):   # cây sấu, phượng : mỗi chùm sẵn là hai tấm chéo
  P=m['v'][m['f']].mean(1); return P.reshape(-1,4,3).mean(1)
def la(X,ten,co,dan=1,nam=.45,ty=1,sang=1):   # X tâm, co cạnh tấm (m) ; trả về đỉnh, uv, màu ; trộn thứ tự để cắt bớt khi cây thưa
  X=X[R.permutation(len(X))]; y0,y1=X[:,1].min(),X[:,1].max(); tr=np.array([X[:,0].mean(),0,X[:,2].mean()]); rm=np.quantile(np.hypot(*(X-tr)[:,[0,2]].T),.95)+1e-6; P,U,CO=[],[],[]
  for x in X:
    r=(x-tr)/rm; ho=min(1,math.hypot(r[0],r[2])); cao=(x[1]-y0)/(y1-y0+1e-6); o=O_[ten][R.integers(len(O_[ten]))]; u0,v0=(o%8+.02)/8,(o//8+.02)/4; du,dv=.96/8,.96/4; g=sang*(.62+.2*cao+.16*ho)*R.uniform(.9,1.08); c=co*R.uniform(.85,1.15); a=R.uniform(0,math.pi)
    for k in range(2):
      if ty==2: A,B=np.array([math.cos(a),0,math.sin(a)]),np.array([0,1,0])   # tấm đứng, lá rủ
      else: n=np.array([math.cos(a),nam+R.random()*.7,math.sin(a)]); n/=np.linalg.norm(n); A=np.cross(n,[0,1,0]); A/=np.linalg.norm(A); B=np.cross(A,n)
      a+=math.pi/2; Q=[x+(A*i+B*j)*c/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]; V=[(u0,v0+dv),(u0+du,v0+dv),(u0+du,v0),(u0,v0)]; G=[g*.93,g*.93,g*1.06,g*1.06]
      for i in(0,1,2,0,2,3): P.append(Q[i]); U.append(V[i]); CO.append(G[i])
  return np.array(P),np.array(U),np.array(CO)
def chon(X,n): return X[R.permutation(len(X))[:n]] if len(X)>n else X
def gop(*L): return tuple(np.concatenate([l[i] for l in L]) for i in range(3))
T={}
Xs,Xp,Xb,X1,X4=tam_the(M['sau'][1]),tam_the(M['phuong'][1]),tam_goc(M['bang'][1],.8),tam_goc(M['bl1'][1],.62),tam_goc(M['bl4'][1],.5)
ts,tp,tb,t1,t4=than(M['sau'][0],1500),than(M['phuong'][0],1500),than(M['bang'][0],1700),than(M['bl1'][0],1500),than(M['bl4'][0],900)
print({k:len(v) for k,v in dict(sau=Xs,phuong=Xp,bang=Xb,bl1=X1,bl4=X4).items()})
T['sau']=(ts,la(chon(Xs,560),'sau',2.5)); T['phuong']=(tp,gop(la(chon(Xp,480),'phuong',2.3,nam=1.2),la(chon(tam_the(M['phuong'][2]),110),'phuong_hoa',1.1,nam=1.5)))
T['bang']=(tb,la(chon(Xb,560),'bang',1.7,nam=1.4)); T['bang_lang']=(t1,la(chon(X1,480),'bang_lang',1.35)); T['bang_lang_hoa']=(t1,gop(la(chon(X1,430),'bang_lang',1.35),la(chon(X1[X1[:,1]>np.quantile(X1[:,1],.35)],70)*[1.06,1.04,1.06],'bang_lang_hoa',.75)))
T['hoa_sua']=(ts,la(chon(Xs,520),'hoa_sua',2.5,nam=.8)); T['la_ru']=(t4,la(chon(X4,330),'la_ru',1.25,ty=2)); T['cay_non']=(t4,la(chon(X4,190),'bang_lang',.95,nam=1))
# bàng Đài Loan : tầng ngang, lá rất nhỏ
X=[]; tt=[np.zeros((0,3)),np.zeros((0,3))]
def ong(a,b,r0,r1,c=(.42,.38,.33),n=6):
  a,b=np.array(a,float),np.array(b,float); D=(b-a)/np.linalg.norm(b-a); E=np.cross(D,[0,1,0] if abs(D[1])<.9 else [1,0,0]); E/=np.linalg.norm(E); F=np.cross(D,E); q=lambda p,r,i:p+r*(E*math.cos(i/n*6.2832)+F*math.sin(i/n*6.2832)); V,K=[],[]
  for i in range(n):
    s=.8+.2*math.cos(i/n*6.2832-1); W=[q(a,r0,i),q(a,r0,i+1),q(b,r1,i+1),q(b,r1,i)]; V+=[W[j] for j in(0,2,1,0,3,2)]; K+=[[x*s for x in c]]*6
  return np.array(V),np.array(K)
def noi(L): return np.concatenate([l[0] for l in L]),np.concatenate([l[1] for l in L])
L=[ong((0,-.05,0),(.05,7.2,0),.11,.02)]
for y,r in((2.8,2.3),(3.7,2.2),(4.6,1.9),(5.5,1.5),(6.3,1.0),(7.0,.5)):
  for i in range(6):
    t=(i+R.random()*.5)/6*6.283; L.append(ong((0,y,0),(math.cos(t)*r,y+.25,math.sin(t)*r),.035,.01,n=4)); X+=[(math.cos(t+R.normal(0,.2))*r*k,y+.2+R.random()*.25,math.sin(t+R.normal(0,.2))*r*k) for k in(.3,.55,.8,1)]
T['bang_dai_loan']=(noi(L),la(np.array(X),'la_nho',1.25,nam=1.6))
# hoàng nam : cột lá rủ ; cau vua : thân phình, tàu lá
X=[(math.cos(i*2.4)*(.62*(1-(y/8.3)**3)+.06),y+.6,math.sin(i*2.4)*(.62*(1-(y/8.3)**3)+.06)) for i,y in enumerate(np.linspace(0,8.2,120))]; T['hoang_nam']=(ong((0,-.05,0),(0,8.6,0),.11,.02),la(np.array(X),'hoang_nam',1.25,ty=2,sang=.95))
H=[(0,.3),(.8,.27),(4,.3),(7,.24),(9.2,.17)]; L=[ong((0,a,0),(0,b,0),r,s,(.62,.6,.55),9) for(a,r),(b,s) in zip(H,H[1:])]+[ong((0,9.2,0),(0,10.7,0),.17,.09,(.36,.5,.25),8)]; P,U,CO=[],[],[]; o=O_['cau'][0]; u0,v0=(o%8+.02)/8,(o//8+.02)/4
for i in range(16):
  t=i*2.39996; e=.95-1.25*i/16; ax=np.array([math.cos(t),0,math.sin(t)]); w=np.array([-math.sin(t),0,math.cos(t)]); p=np.array([0,10.6,0.]); g=e
  for k in range(4):
    q=p+(ax*math.cos(g)+np.array([0,1,0])*math.sin(g))*.95; vv=[v0+.96/4*(1-k/4),v0+.96/4*(1-(k+1)/4)]; Q=[p-w*.85,p+w*.85,q+w*.85,q-w*.85]; V=[(u0,vv[0]),(u0+.12,vv[0]),(u0+.12,vv[1]),(u0,vv[1])]
    for j in(0,1,2,0,2,3): P.append(Q[j]); U.append(V[j]); CO.append(.78+.05*k)
    p=q; g-=.42
T['cau_vua']=(noi(L),(np.array(P),np.array(U),np.array(CO)))
B=[]; J={}; vt=0
def ghi(a):
  global vt; b=a.tobytes(); b+=b'\0'*(-len(b)%4); B.append(b); r=vt; vt+=len(b); return r
for k,((p,c),(q,u,g)) in T.items():
  y=max(p[:,1].max(),q[:,1].max()); tr=np.hypot(q[:,0],q[:,2]); r=float(np.quantile(tr,.97)); D=max(y,np.abs(p).max(),np.abs(q).max())*1.001; i16=lambda a:np.round(a/D*32767).astype('<i2')
  J[k]=dict(cao=round(float(y),2),tan=round(r*2,2),D=round(float(D),4),than=[ghi(i16(p)),ghi((np.clip(c,0,1)**2.2*235).astype(np.uint8)),len(p)],la=[ghi(i16(q)),ghi(np.round(u*65535).astype('<u2')),ghi((np.clip(np.repeat(g[:,None],3,1),0,1)**2.2*215).astype(np.uint8)),len(q)])
  print(k,J[k]['cao'],J[k]['tan'],len(p)//3,len(q)//3)
open(O+'/cay.bin','wb').write(b''.join(B)); json.dump(J,open(O+'/cay_mau.json','w'),separators=(',',':')); print(vt/1e6,'MB')
