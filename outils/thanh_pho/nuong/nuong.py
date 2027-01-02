"""Nướng ánh sáng thành phố lúc 7 giờ (cùng giờ với trường), theo ô 102,4 m. Chạy sau xuat.cjs, trong /tmp/n :
  python3 nuong.py co                   mặt nào nhìn thấy từ ngoài (2 bit một mặt) -> dump/co.json
  python3 nuong.py luoi [i0 i1 j0 j1]   lưới điểm 3,2 m (ánh sáng dội) -> luoi.npy, v_*.webp
  python3 nuong.py o [i0 i1 j0 j1]      tường, mái (t_*.webp), mặt đất (d_*.webp), o_*.json, muc.json
Có 4 số thì chỉ làm các ô i0 ≤ i < i1, j0 ≤ j < j1. Hạt ngẫu nhiên lấy theo ô : nướng lại mà nhà không đổi thì tệp không đổi."""
import numpy as np,json,time,sys,os,math,cv2,zlib
from multiprocessing import get_context
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
VIEC=sys.argv[1];KH=[int(v) for v in sys.argv[2:6]] or None
GOC=os.environ.get('GOC','/home/user/visite-lycee/v37/');SUB=os.environ.get('SUB','');RA=GOC+'tp/nuong/'+SUB;os.makedirs(RA,exist_ok=True)   # SUB=b38/ : các ô quanh trường của v38 (dump38/, xem DOC)
DU=os.environ.get('DUMP','dump')+'/';CELLS=set(os.environ['CELLS'].split(',')) if os.environ.get('CELLS') else None
GIO=float(os.environ.get('GIO',7));DOY=258;IND=2.4;CE=4031.488;VN=32;VT=10;B3=CE/VN;VO=8;TR=1024;Y0=24.
def mattroi(h):
    la=math.radians(20.941625);dec=math.radians(23.44)*math.sin(2*math.pi*(284+DOY)/365);B=2*math.pi*(DOY-81)/364
    eot=9.87*math.sin(2*B)-7.53*math.cos(B)-1.5*math.sin(B);H=math.radians((h+(4*(106.336191-105)+eot)/60-12)*15)
    el=math.asin(math.sin(la)*math.sin(dec)+math.cos(la)*math.cos(dec)*math.cos(H));az=math.atan2(math.sin(H),math.cos(H)*math.sin(la)-math.tan(dec)*math.cos(la))
    return np.array([-math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)],np.float32)   # x đông, y lên, z nam
SUN=mattroi(GIO);ES=np.array([1.5,1.28,.96],np.float32);NEN=np.array([.5,.53,.58],np.float32);NG=np.array([.5,.44,.33],np.float32)
M=json.load(open(DU+'meta.json'));J=json.load(open(DU+'o_tran.json' if VIEC=='co' else DU+'o.json'));PHO=set(J)   # ô có phố đã vẽ
def quanh(r): return {f'{int(a)+x}_{int(b)+y}' for a,b in (k.split('_') for k in PHO) for x in range(-r,r+1) for y in range(-r,r+1)}
CO_DAT=quanh(1)   # mặt đất nướng cả ô sát bên ; lưới điểm rộng hơn hai ô
for k in quanh(2): J.setdefault(k,{'n':0,'q0':0,'q1':0,'muc':{}})
g=lambda t,d,s:np.concatenate([np.fromfile(DU+f'{t}{k:03d}.{"i32" if d==np.int32 else "f32"}',d) for k in range(M['phan'])]).reshape(s)
P=g('p',np.float32,(-1,3,3));UV=g('uv',np.float32,(-1,3,2));AL=g('al',np.float32,(-1,3));TX=g('tx',np.int32,(-1,2));LOAI=TX[:,1].astype(np.int8);TX=TX[:,0].copy()
if KH:   # thử một vùng : chỉ giữ hình trong vòng 200 m
    a=P[:,0];k=(a[:,0]>KH[0]*CE-8000)&(a[:,0]<KH[1]*CE+8000)&(a[:,2]>KH[2]*CE-8000)&(a[:,2]<KH[3]*CE+8000);P=P[k].copy();UV=UV[k];AL=AL[k];TX=TX[k];LOAI=LOAI[k]
if VIEC=='co': k=LOAI!=1;P=P[k].copy();UV=UV[k];AL=AL[k];TX=TX[k];LOAI=LOAI[k]   # lá cây không che hẳn mặt nào
n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);NP=n.astype(np.float32);del n
k=LOAI==0;AL[k]/=(NEN+NG*np.maximum(0,NP[k]@SUN)[:,None]);AL[LOAI==1]/=.72;AL=np.clip(AL,.03,.8);AL=(.6*AL+.4*AL.mean(1,keepdims=True)).astype(np.float32)   # màu dội bớt gắt
A=[];off=[];wh=[];thr=[];flip=[];mp={};tong=0
def them(a,th,fl):
    global tong
    off.append(tong);wh.append((a.shape[1],a.shape[0]));flip.append(fl);A.append((a>th).ravel());tong+=a.size;return len(off)-1
LO=np.fromfile(DU+'lop.u8',np.uint8).reshape(M['n'],M['S'],M['S'])
UT=np.unique(TX)
for t in UT:
    if t<0: continue
    if t>=1000: a=LO[t-1000]; mp[t]=them(a,102,0) if (a<=102).mean()>.005 else -1
    else:
        x=M['tex'][t]
        if x['tep']:
            I=Image.open(GOC+'nha/'+x['tep'].split('?')[0]); a=np.asarray(I.convert('RGBA').resize((I.width//4,I.height//4),Image.BILINEAR))[...,3] if 'A' in I.getbands() else None
        else: a=np.fromfile(DU+f't{t}.u8',np.uint8).reshape(x['h'],x['w'])
        mp[t]=them(a,int(x['at']*255),int(x['flip'])) if a is not None and (a<=x['at']*255).any() else -1
TX=np.array([mp.get(t,-1) for t in UT],np.int32)[np.searchsorted(UT,TX)];A=np.concatenate(A);off=np.array(off);wh=np.array(wh);flip=np.array(flip)
S=SD=None;RG=np.random.default_rng(0)
def dung():   # dựng một lần ở tiến trình mẹ, các tiến trình con (fork) chỉ đọc
    global S,SD
    from embreex import rtcore_scene as r
    from embreex.mesh_construction import TriangleMesh
    S=r.EmbreeScene();TriangleMesh(S,P);S.run(np.zeros((1,3),np.float32),np.array([[0,1,0]],np.float32))
    SD=r.EmbreeScene();TriangleMesh(SD,P[LOAI==3]);SD.run(np.zeros((1,3),np.float32),np.array([[0,1,0]],np.float32))
def tai_luoi(f): return np.load(f)['L'] if f.endswith('.npz') else np.load(f)
def khoi():   # tiến trình con kiểu spawn (Windows) : dựng lại cảnh và lưới ; kiểu fork đã có sẵn
    global LU
    if S is None: dung()
    if VIEC=='o' and LU is None: LU=tai_luoi(os.environ.get('LUOI',DU+'luoi.npy'))
def gieo(t): global RG;RG=np.random.default_rng(zlib.crc32(t.encode()))
def ban(o,d):   # -> tam giác trúng, khoảng cách ; đi xuyên điểm trong suốt
    N=len(o);pr=np.full(N,-1,np.int64);tt=np.zeros(N,np.float32);o=o.astype(np.float32).copy();d=np.ascontiguousarray(d,np.float32);todo=np.arange(N);da=np.zeros(N,np.float32)
    for _ in range(10):
        if not len(todo): break
        h=S.run(o[todo],d[todo],dists=np.full(len(todo),1e6,np.float32),output=1);p=h['primID'].astype(np.int64);k=p>=0;i=todo[k];p=p[k];t=h['tfar'][k];pr[i]=p;tt[i]=da[i]+t
        m=TX[p];c=m>=0;la=(LOAI[p]==1)&(RG.random(len(p))<.2)   # tán lá thật có kẽ hở : 1/5 tia lọt qua mỗi lá
        if la.any(): j=i[la];pr[j]=-1;b=t[la]+.05;o[j]+=d[j]*b[:,None];da[j]+=b
        c&=~la;todo=i[la]
        if not c.any(): continue
        ii=i[c];pp=p[c];mm=m[c];u=h['u'][k][c][:,None];v=h['v'][k][c][:,None];q=(1-u-v)*UV[pp,0]+u*UV[pp,1]+v*UV[pp,2];q=q-np.floor(q);w=wh[mm,0];hh=wh[mm,1];y=np.where(flip[mm]==1,1-q[:,1],q[:,1])
        a=A[off[mm]+np.minimum((y*hh).astype(np.int64),hh-1)*w+np.minimum((q[:,0]*w).astype(np.int64),w-1)];z=ii[~a];pr[z]=-1;b=t[c][~a]+.05;o[z]+=d[z]*b[:,None];da[z]+=b;todo=np.concatenate([todo,z])
    return pr,tt
def troi(d): e=np.clip(d[:,1:2],0,1)**.6;return ((1-e)*np.array([.66,.7,.76],np.float32)+e*np.array([.34,.46,.7],np.float32))*np.float32(.95)*(d[:,1:2]>-.02)
OI=sorted(J);IJ=np.array([[int(v) for v in k.split('_')] for k in OI]);I0,J0=IJ.min(0)-1;BI=np.full(tuple(IJ.max(0)-[I0,J0]+2),-1);BI[IJ[:,0]-I0,IJ[:,1]-J0]=np.arange(len(OI));LU=None
def LU0():   # lưới đã nướng của bản khác (LU0=dump/) làm điểm xuất phát cho các ô không nướng lại
    d=os.environ['LU0'];J0=json.load(open(d+'/o.json'));O0=sorted({f'{int(a)+x}_{int(b)+y}' for a,b in (k.split('_') for k in J0) for x in range(-2,3) for y in range(-2,3)});L0=np.load(d+'/luoi.npy');m={k:i for i,k in enumerate(O0)}
    return np.stack([L0[m[k]] if k in m else np.full((VN,VT,VN,4),.3,np.float32) for k in OI])
def trong(k): return (not CELLS or OI[k] in CELLS or VIEC=='luoi' and any(f'{IJ[k][0]+a}_{IJ[k][1]+b}' in CELLS for a in(-2,-1,0,1,2) for b in(-2,-1,0,1,2))) and (not KH or KH[0]<=IJ[k][0]<KH[1] and KH[2]<=IJ[k][1]<KH[3])
def doc(p):   # ánh sáng dội lấy từ lưới
    if LU is None: return np.full((len(p),3),.12,np.float32)
    x=p[:,0]/B3;z=p[:,2]/B3;x=np.floor(x).astype(np.int64);z=np.floor(z).astype(np.int64);y=np.clip((p[:,1]-Y0)/B3,0,VT-1).astype(np.int64);i=np.clip(x//VN-I0,0,BI.shape[0]-1);j=np.clip(z//VN-J0,0,BI.shape[1]-1);k=BI[i,j];return np.where((k>=0)[:,None],LU[k,x%VN,y,z%VN,:3],np.float32(.3))
def toa(o,d):   # ánh sáng đi tới o từ hướng d
    p,t=ban(o,d);L=troi(d);k=np.flatnonzero(p>=0)
    if len(k):
        q=p[k];n=NP[q].copy();s=(n*d[k]).sum(1)>0;n[s]*=-1;h=o[k]+d[k]*t[k][:,None]+n*1.2;c=n@SUN;E=doc(h+n*50).astype(np.float32).copy();j=np.flatnonzero(c>0);b,_=ban(h[j],np.broadcast_to(SUN,(len(j),3)));E[j]+=(b<0)[:,None]*c[j][:,None]*ES;L[k]=E*AL[q]
    return L
def coso(n):
    a=np.where(np.abs(n[:,1:2])<.9,np.array([[0,1.,0]]),np.array([[1.,0,0]]));t=np.cross(a,n);t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9);return t,np.cross(n,t)
def gom(o,n,K):
    t,b=coso(n);r=RG.random((len(o),2));L=np.zeros((len(o),3),np.float32)
    for i in range(K):
        u=(i+.5)/K;v=int(f'{i:06b}'[::-1],2)/64;u=(u+r[:,0])%1;f=((v+r[:,1])%1)*2*np.pi;s=np.sqrt(u);L+=toa(o,t*(s*np.cos(f))[:,None]+b*(s*np.sin(f))[:,None]+n*np.sqrt(1-u)[:,None])
    return L/K
def khuat(o,K):   # phần mặt trời nhìn thấy
    s=np.zeros(len(o),np.float32)
    for i in range(K):
        d=SUN+RG.normal(size=(len(o),3))*.007;d/=np.linalg.norm(d,axis=1,keepdims=True);s+=ban(o,d)[0]<0
    return s/K
ma=lambda E:np.clip(np.sqrt(np.maximum(E,0)/2.5)*255+.5,0,255).astype(np.uint8)
def ghi(t,a,q):   # chỉ ghi khi nội dung đổi
    import io
    b=io.BytesIO();Image.fromarray(a).save(b,'webp',quality=q,method=4);b=b.getvalue();f=RA+t
    if not(os.path.exists(f) and open(f,'rb').read()==b): open(f,'wb').write(b)
def viecLuoi(a):
    k,K=a;gieo(f'l{OI[k]}{K}');i,j=IJ[k];X,Y,Z=np.meshgrid(np.arange(VN),np.arange(VT),np.arange(VN),indexing='ij');o0=np.stack([X.ravel(),Y.ravel(),Z.ravel()],1);N=len(o0);goc=np.array([i*CE,Y0,j*CE]);T=np.zeros((N,4),np.float32);Wt=np.full((N,1),1e-9,np.float32)
    for s in range(4):   # 4 điểm trong mỗi ô lưới ; điểm lọt trong nhà thì tối, tính nhẹ đi
        o=((o0+.1+.8*((np.array([s&1,s>>1&1,(s^s>>1)&1])+RG.random((N,3)))/2))*B3+goc).astype(np.float32);L=np.zeros((N,3),np.float32);r=RG.random(2)
        for m in range(K):
            y=1-(2*((m+r[0])%K)+0)/K;y=max(-1,min(1,y));q=math.sqrt(1-y*y);f=m*2.39996+s*1.7+r[1]*6.28;L+=toa(o,np.broadcast_to(np.array([q*math.cos(f),y,q*math.sin(f)],np.float32),(N,3)))
        L/=K;w=(L.mean(1,keepdims=True)+.001)**2;T+=w*np.concatenate([L,khuat(o,1)[:,None]],1);Wt+=w
    T=(T/Wt).reshape(VN,VT,VN,4)
    for _ in range(3):   # ô lưới kín trong nhà : lấy của ô bên cạnh, khỏi kéo tối ra mặt tường
        ok=(T[...,:3].mean(-1,keepdims=True)>.03).astype(np.float32);U=np.pad(T*ok,((1,1),(1,1),(1,1),(0,0)));V=np.pad(ok,((1,1),(1,1),(1,1),(0,0)));s=sum(np.roll(U,d,x)[1:-1,1:-1,1:-1] for x in range(3) for d in(1,-1));c=sum(np.roll(V,d,x)[1:-1,1:-1,1:-1] for x in range(3) for d in(1,-1));T=np.where((ok<.5)&(c>0),s/np.maximum(c,1),T)
    return k,T
if VIEC!='luoi': QP=np.memmap(DU+'qp_tran.f32' if VIEC=='co' else DU+'qp.f32',np.float32,'r').reshape(-1,4,3)
if VIEC=='o': QI=np.memmap(DU+'qi.i32',np.int32,'r').reshape(-1,6)   # trang, x, y, w, h, cờ (1 trước, 2 sau, 3 cả hai)
def viecCo(k):   # bắn tia ra từ vài điểm của mỗi mặt : có tia thoát ra trời thì mặt đó có thể nhìn thấy
    t=OI[k];gieo('c'+t);e=J[t];B=np.array(QP[e['q0']:e['q1']]);N=len(B);n=np.cross(B[:,2]-B[:,0],B[:,3]-B[:,1]);n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None];F=np.zeros(N,np.uint8)
    for mat in(0,1):
        m=n*(-1 if mat else 1);thay=np.zeros(N,bool);con=np.flatnonzero((np.abs(n).sum(1)>.5)&~((m[:,1]<-.7)&(B[:,:,1].max(1)<60)))
        for v in range(28):
            if not len(con): break
            u=RG.random((len(con),2));u=.04+.92*u;u,w=u[:,:1],u[:,1:];q=B[con];o=((1-u)*(1-w)*q[:,0]+u*(1-w)*q[:,1]+u*w*q[:,2]+(1-u)*w*q[:,3]+m[con]).astype(np.float32);d=RG.normal(size=(len(con),3));d/=np.linalg.norm(d,axis=1,keepdims=True);d=d+m[con]*1.02;d[:,1]+=.25*(m[con][:,1]>-.3);s=(d*m[con]).sum(1)<.02;d[s]=m[con][s];d/=np.linalg.norm(d,axis=1,keepdims=True)
            p,z=ban(o,d.astype(np.float32));ok=((p<0)&(d[:,1]>-.3)&(o[:,1]>20))|(z>1200);thay[con[ok]]=1;con=con[~ok]
        F[thay]|=2 if mat else 1
    return k,F
def rai(w,h): m=w*h;i=np.repeat(np.arange(len(w)),m);k=np.arange(m.sum())-np.repeat(np.cumsum(m)-m,m);return i,k%w[i],k//w[i]
ev=lambda k,v:int(os.environ.get(k,v))
GI=ev('GT',4);KT=ev('KT',20);GR=ev('GR',4);KR=ev('KR',20);DN=ev('DN',128);KD=ev('KD',24);TK={}   # thử mức : bước tường, tia tường, bước mái, tia mái, số điểm đất mỗi cạnh ô, tia đất
def phan(AT,q0,qi,mat,GI=GI,KT=KT):
    B=q0;n=np.cross(B[:,2]-B[:,0],B[:,3]-B[:,1]);l=np.linalg.norm(n,axis=1);n/=np.maximum(l,1e-9)[:,None];n=n*(-1 if mat else 1)
    a=np.linalg.norm(B[:,1]-B[:,0],axis=1);c=np.maximum(np.linalg.norm(B[:,3]-B[:,0],axis=1),np.linalg.norm(B[:,2]-B[:,1],axis=1));du=np.minimum(.4,1.2/np.maximum(a,.1));dv=np.minimum(.4,1.2/np.maximum(c,.1))
    def diem(i,x,y,w,h):
        u=np.where(w[i]>1,x/np.maximum(w[i]-1,1),.5);v=np.where(h[i]>1,y/np.maximum(h[i]-1,1),.5);u=np.clip(u,du[i],1-du[i])[:,None];v=np.clip(v,dv[i],1-dv[i])[:,None]
        return ((1-u)*(1-v)*B[i,0]+u*(1-v)*B[i,1]+u*v*B[i,2]+(1-u)*v*B[i,3]+n[i]).astype(np.float32)
    w,h=qi[:,3],qi[:,4];cw,ch=np.where(w>1,np.maximum(w//GI,1)+1,1),np.where(h>1,np.maximum(h//GI,1)+1,1);ci,cx,cy=rai(cw,ch);o=diem(ci,cx,cy,cw,ch);G=gom(o,n[ci].astype(np.float32),KT);goc=np.cumsum(cw*ch)-cw*ch
    cs=n@SUN;s1=np.zeros(len(ci),np.float32);j=np.flatnonzero(cs[ci]>.01)
    if len(j): s1[j]=khuat(o[j],2)
    def ke(F,b,tr): return F[goc[ci]+(np.clip(cy+(0 if tr else b),0,ch[ci]-1)*cw[ci]+np.clip(cx+(b if tr else 0),0,cw[ci]-1))]
    lo=hi=s1
    for tr in(0,1): lo=np.minimum(lo,np.minimum(ke(lo,-1,tr),ke(lo,1,tr)));hi=np.maximum(hi,np.maximum(ke(hi,-1,tr),ke(hi,1,tr)))
    for b in (1,1):
        for tr in (0,1): G=.5*G+.25*ke(G,-b,tr)+.25*ke(G,b,tr)
    i,x,y=rai(w,h);fx=np.where(w[i]>1,x/np.maximum(w[i]-1,1)*(cw[i]-1),0);fy=np.where(h[i]>1,y/np.maximum(h[i]-1,1)*(ch[i]-1),0);x0=np.minimum(fx.astype(int),np.maximum(cw[i]-2,0));y0=np.minimum(fy.astype(int),np.maximum(ch[i]-2,0));x1=np.minimum(x0+1,cw[i]-1);y1=np.minimum(y0+1,ch[i]-1);fx=(fx-x0)[:,None];fy=(fy-y0)[:,None];g0=goc[i];c=cw[i]
    E=(IND*((1-fy)*((1-fx)*G[g0+y0*c+x0]+fx*G[g0+y0*c+x1])+fy*((1-fx)*G[g0+y1*c+x0]+fx*G[g0+y1*c+x1]))).astype(np.float32)
    r=g0+y0*c+x0;sv=hi[r].copy();j=np.flatnonzero(lo[r]!=hi[r])   # mép bóng : bắn tia ở đủ 10 cm, chỗ khác lấy của điểm thưa
    if len(j): sv[j]=khuat(diem(i[j],x[j],y[j],w,h),3)
    E+=(sv*np.maximum(cs[i],0))[:,None]*ES;AT[qi[i,0],qi[i,2]+y,qi[i,1]+x+np.where(qi[i,5]==3,w[i],0)*mat]=ma(E)
def dat(k):
    i,j=IJ[k];gx=lambda s:np.stack(np.meshgrid((np.arange(s)+.5)/s*CE+i*CE,(np.arange(s)+.5)/s*CE+j*CE),-1).reshape(-1,2)
    def cao(q): o=np.stack([q[:,0],np.full(len(q),66.),q[:,1]],1).astype(np.float32);h=SD.run(o,np.broadcast_to(np.array([0,-1,0],np.float32),o.shape).copy(),output=1);o[:,1]=np.where(h['primID']>=0,66-h['tfar'],24)+1.;return o
    q=cao(gx(DN));G=gom(q,np.broadcast_to(np.array([0,1,0],np.float32),q.shape),KD).reshape(DN,DN,3);G=cv2.resize(cv2.GaussianBlur(G,(0,0),.7),(1024,1024),interpolation=cv2.INTER_LINEAR)
    s=khuat(cao(gx(256)),1).reshape(256,256);k3=np.ones((3,3),np.uint8);mep=cv2.dilate(s,k3)!=cv2.erode(s,k3);s=np.repeat(np.repeat(s,4,0),4,1);mep=np.repeat(np.repeat(mep,4,0),4,1).ravel();s=s.ravel();z=np.flatnonzero(mep)
    if len(z): s[z]=khuat(cao(gx(1024)[z]),3)
    return ma(IND*G+(s.reshape(1024,1024)*SUN[1])[...,None]*ES)
def viecO(k):
    TK.clear();t=OI[k];gieo('o'+t);e=J[t];qi=np.array(QI[e['q0']:e['q1']]);qp=np.array(QP[e['q0']:e['q1']]);AT=np.zeros((e['n'],TR,TR,3),np.uint8);c=np.cumsum(qi[:,3]*qi[:,4]);so=int(c[-1]//150000)+1 if len(c) else 0;t0=time.time()
    for z in np.split(np.arange(len(qi)),np.searchsorted(c,np.arange(1,so)*150000)):
        for mat in (0,1):
            a=z[qi[z,5]!=2] if mat==0 else z[qi[z,5]>1]
            if not len(a): continue
            B=qp[a];n=np.cross(B[:,2]-B[:,0],B[:,3]-B[:,1]);ar=np.linalg.norm(n,axis=1)/2/39.37**2;ny=n[:,1]/np.maximum(ar*2*39.37**2,1e-9)*(-1 if mat else 1);m=ny>.7
            for sel,g,kk,ten in ((a[m],GR,KR,'mai'),(a[~m],GI,KT,'tuong')):
                if not len(sel): continue
                t2=time.time();phan(AT,qp[sel],qi[sel],mat,g,kk);TK[ten]=TK.get(ten,0)+time.time()-t2;TK['m2_'+ten]=TK.get('m2_'+ten,0)+float(ar[m if ten=='mai' else ~m].sum())
    for n in range(e['n']): ghi(f't_{t}_{n}.webp',AT[n],78)
    t1=time.time();ghi(f'd_{t}.webp',dat(k),80);TK['dat']=time.time()-t1;TK['m2_dat']=(CE/39.37)**2;print('THONGKE',t,json.dumps({a:round(b,1) for a,b in TK.items()}),flush=True);json.dump(e['muc'],open(RA+f'o_{t}.json','w'),separators=(',',':'));return k,c[-1] if len(c) else 0,t1-t0,time.time()-t1
if __name__=='__main__':
    t=time.time();dung();print('mặt trời',SUN,'tam giác',len(P)/1e6,'dựng',round(time.time()-t),'s',flush=True);import multiprocessing as mp_;C=get_context('fork' if 'fork' in mp_.get_all_start_methods() else 'spawn');NPR=int(os.environ.get('NP',4));DS=[k for k in range(len(OI)) if trong(k)]
    if VIEC=='co':
        R={};dem=np.zeros(4,int)
        with C.Pool(NPR,initializer=khoi) as p:
            for k,F in p.imap_unordered(viecCo,[k for k in DS if J[OI[k]]['q1']]):
                dem+=np.bincount(F,minlength=4);e=J[OI[k]];r=R[OI[k]]={}
                for m,(a,c) in e['muc'].items():
                    f=F[a-e['q0']:a-e['q0']+c]
                    if f.any(): f=np.pad(f,(0,-c%3)).reshape(-1,3);r[m]=''.join(map(chr,48+f[:,0]+4*f[:,1]+16*f[:,2]))
        json.dump(R,open(DU+'co.json','w'));print('khuất, trước, sau, cả hai :',dem,round(time.time()-t),flush=True);sys.exit()
    if VIEC=='luoi':
        for K in [int(v) for v in os.environ.get('KL','12,24').split(',')]:
            X=(LU0() if os.environ.get('LU0') else np.full((len(OI),VN,VT,VN,4),.3,np.float32)) if LU is None else LU.copy()
            with C.Pool(NPR,initializer=khoi) as p:
                for s,(k,T) in enumerate(p.imap_unordered(viecLuoi,[(k,K) for k in DS])):
                    X[k]=T
                    if s%50==0: print(K,s,len(DS),round(time.time()-t),flush=True)
            X[...,:3]*=1.15;LU=X;print('lưới',K,round(time.time()-t),LU[DS].mean((0,1,2,3)),flush=True)
        np.save(os.environ.get('LUOI',DU+'luoi.npy'),LU);NH={}
        for k in DS: NH.setdefault((IJ[k][0]//VO,IJ[k][1]//VO),[]).append(k)
        S3=VO*VN
        for (a,b),l in NH.items():
            Mo=np.zeros((S3*VT,S3*2,3),np.uint8);Mo[:,:S3]=(118,126,140);Mo[:,S3:]=255
            for k in l:
                x=(IJ[k][0]-a*VO)*VN;z=(IJ[k][1]-b*VO)*VN
                for y in range(VT): Mo[y*S3+z:y*S3+z+VN,x:x+VN]=ma(LU[k][:,y,:,:3]*IND).transpose(1,0,2);Mo[y*S3+z:y*S3+z+VN,S3+x:S3+x+VN]=np.clip(LU[k][:,y,:,3:]*255,0,255).astype(np.uint8).transpose(1,0,2)
            if not CELLS or any(f'{IJ[k][0]}_{IJ[k][1]}' in CELLS for k in l): ghi(f'v_{a}_{b}.webp',Mo,82)
    else:
        LU=tai_luoi(os.environ.get('LUOI',DU+'luoi.npy'));DS=[k for k in DS if OI[k] in CO_DAT];DS.sort(key=lambda k:-J[OI[k]]['q1']+J[OI[k]]['q0']);tx=0
        if '--tiep' in sys.argv: DS=[k for k in DS if not os.path.exists(RA+f'o_{OI[k]}.json')]
        with C.Pool(NPR,initializer=khoi) as p:
            for s,(k,c,a,b) in enumerate(p.imap_unordered(viecO,DS)):
                tx+=c
                if s%25==0 or KH: print(s,len(DS),OI[k],round(c/1e6,2),round(a),round(b),'tổng',round(tx/1e6),round(time.time()-t),flush=True)
    if VIEC=='o' and not KH and not CELLS:   # bỏ tệp của trang, ô không còn
        can={f't_{k}_{n}.webp' for k in J for n in range(J[k]['n'])}|{f'{c}_{k}.{x}' for k in CO_DAT for c,x in(('o','json'),('d','webp'))}
        for f in os.listdir(RA):
            if f[:2] in('t_','o_','d_') and f not in can: os.remove(RA+f)
    if CELLS: json.dump({'o':{k:[J[k]['n'],1] for k in OI if k in CELLS and os.path.exists(RA+f'o_{k}.json')},'v':sorted({f'{a//VO}_{b//VO}' for a,b in IJ.tolist() if f'{a}_{b}' in CELLS})},open(RA+'muc.json','w'),separators=(',',':'));print('xong',round(time.time()-t));sys.exit()
    json.dump({'i0':int(I0),'j0':int(J0),'o':{k:[J[k]['n'],1] for k in OI if os.path.exists(RA+f'o_{k}.json')},'v':sorted({f'{a//VO}_{b//VO}' for a,b in IJ.tolist()})},open(RA+'muc.json','w'),separators=(',',':'));print('xong',round(time.time()-t),flush=True)
