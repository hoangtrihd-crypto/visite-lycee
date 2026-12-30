"""Nướng đầy đủ một giờ cho đoạn thử : python3 nuong2.py <giờ>. Đọc dump/ (dump2.cjs), ghi thd_<giờ>_{lm,dat,luoi}.webp"""
import numpy as np,json,time,sys,os,math
from multiprocessing import Pool
from PIL import Image
sys.path.insert(0,'/home/user/visite-lycee/outils');Image.MAX_IMAGE_PIXELS=None
GIO=float(sys.argv[1]);TEN=sys.argv[1];MET=39.37;RA='/home/user/visite-lycee/v37/tp/nuong/';os.makedirs(RA,exist_ok=True)
DOY=258;IND=2.4   # ánh sáng trời và dội tăng thêm, như bản của trường (mắt người quen dần với bóng râm)
def mattroi(h):
    la=math.radians(20.941625);dec=math.radians(23.44)*math.sin(2*math.pi*(284+DOY)/365);B=2*math.pi*(DOY-81)/364
    eot=9.87*math.sin(2*B)-7.53*math.cos(B)-1.5*math.sin(B);H=math.radians((h+(4*(106.336191-105)+eot)/60-12)*15)
    el=math.asin(math.sin(la)*math.sin(dec)+math.cos(la)*math.cos(dec)*math.cos(H));az=math.atan2(math.sin(H),math.cos(H)*math.sin(la)-math.tan(dec)*math.cos(la))
    return np.array([-math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)],np.float32)   # x đông, y lên, z nam
SUN=mattroi(GIO);ES=np.array([1.5,1.28,.96],np.float32);NEN=np.array([.5,.53,.58]);NG=np.array([.5,.44,.33])
g=lambda t,d:np.fromfile('dump/'+t,d)
P=g('p.f32',np.float32).reshape(-1,3,3);UV=g('uv.f32',np.float32).reshape(-1,3,2);AL=g('al.f32',np.float32).reshape(-1,3);TX=g('tx.i32',np.int32).reshape(-1,2);LOAI=TX[:,1];TX=TX[:,0].copy()
n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);NP=n.astype(np.float32)
SUN8=mattroi(8);k=(LOAI==0);AL[k]/=(NEN+NG*np.maximum(0,NP[k]@SUN8)[:,None]);AL[LOAI==1]/=.72;AL=np.clip(AL,.03,.8);AL=(.6*AL+.4*AL.mean(1,keepdims=True)).astype(np.float32)   # màu dội bớt gắt
M=json.load(open('dump/meta.json'));A=[];off=[];wh=[];thr=[];flip=[];mp={};tong=0
def them(a,th,fl):
    global tong
    a=a.ravel() if a.ndim==1 else a;off.append(tong);wh.append((a.shape[1],a.shape[0]));thr.append(th);flip.append(fl);A.append((a>th).ravel());tong+=a.size;return len(off)-1
LO=np.fromfile('dump/lop.u8',np.uint8).reshape(M['n'],M['S'],M['S'])
for t in np.unique(TX):
    if t<0: continue
    if t>=1000:
        a=LO[t-1000]; mp[t]=them(a,102,0) if (a<=102).mean()>.005 else -1
    else:
        x=M['tex'][t]
        if x['tep']:
            I=Image.open('/home/user/visite-lycee/v37/nha/'+x['tep'].split('?')[0]); a=np.asarray(I.convert('RGBA').resize((I.width//2,I.height//2),Image.BILINEAR))[...,3] if 'A' in I.getbands() else None
        else: a=np.fromfile(f'dump/t{t}.u8',np.uint8).reshape(x['h'],x['w'])
        mp[t]=them(a,int(x['at']*255),int(x['flip'])) if a is not None and (a<=x['at']*255).any() else -1
TX=np.array([mp.get(t,-1) for t in TX],np.int32);A=np.concatenate(A);off=np.array(off);wh=np.array(wh);flip=np.array(flip)
S=None
def init():
    global S
    from embreex import rtcore_scene as r
    from embreex.mesh_construction import TriangleMesh
    S=r.EmbreeScene();TriangleMesh(S,P)
def ban(o,d,xa=1e6):   # -> tam giác trúng, khoảng cách ; đi xuyên điểm trong suốt
    N=len(o);pr=np.full(N,-1,np.int64);tt=np.zeros(N,np.float32);o=o.astype(np.float32).copy();d=np.ascontiguousarray(d,np.float32);todo=np.arange(N);da=np.zeros(N,np.float32)
    for _ in range(10):
        if not len(todo): break
        h=S.run(o[todo],d[todo],dists=np.full(len(todo),xa,np.float32),output=1);p=h['primID'].astype(np.int64);k=p>=0;i=todo[k];p=p[k];t=h['tfar'][k];pr[i]=p;tt[i]=da[i]+t
        m=TX[p];c=m>=0
        la=(LOAI[p]==1)&(np.random.random(len(p))<.2)   # tán lá thật có kẽ hở : 1/5 tia lọt qua mỗi lá
        if la.any(): j=i[la];pr[j]=-1;b=t[la]+.05;o[j]+=d[j]*b[:,None];da[j]+=b
        c&=~la;todo=i[la]
        if not c.any(): continue
        ii=i[c];pp=p[c];mm=m[c];u=h['u'][k][c][:,None];v=h['v'][k][c][:,None];q=(1-u-v)*UV[pp,0]+u*UV[pp,1]+v*UV[pp,2];q=q-np.floor(q);w=wh[mm,0];hh=wh[mm,1];y=np.where(flip[mm]==1,1-q[:,1],q[:,1])
        a=A[off[mm]+np.minimum((y*hh).astype(np.int64),hh-1)*w+np.minimum((q[:,0]*w).astype(np.int64),w-1)];z=ii[~a];pr[z]=-1;b=t[c][~a]+.05;o[z]+=d[z]*b[:,None];da[z]+=b;todo=np.concatenate([todo,z])
    return pr,tt
def troi(d): e=np.clip(d[:,1:2],0,1)**.6;return ((1-e)*np.array([.66,.7,.76])+e*np.array([.34,.46,.7])).astype(np.float32)*.95*(d[:,1:2]>-.02)
D3=MET;O3=np.array([-12900,24,9400],np.float32);N3=np.array([127,24,107]);LUOI=None
def doc(p):   # ánh sáng dội lấy từ lưới
    if LUOI is None: return np.full((len(p),3),.12,np.float32)
    q=np.clip(((p-O3)/D3).astype(np.int64),0,N3-1);return LUOI[q[:,0],q[:,1],q[:,2]]
def toa(o,d):   # ánh sáng đi tới o từ hướng d
    p,t=ban(o,d);L=troi(d);k=np.flatnonzero(p>=0)
    if len(k):
        q=p[k];n=NP[q].copy();s=(n*d[k]).sum(1)>0;n[s]*=-1;h=o[k]+d[k]*t[k][:,None]+n*1.2;c=n@SUN;E=doc(h+n*30).copy();j=np.flatnonzero(c>0);b,_=ban(h[j],np.broadcast_to(SUN,(len(j),3)));E[j]+=(b<0)[:,None]*c[j][:,None]*ES;L[k]=E*AL[q]
    return L
def coso(n):
    a=np.where(np.abs(n[:,1:2])<.9,np.array([[0,1.,0]]),np.array([[1.,0,0]]));t=np.cross(a,n);t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9);return t,np.cross(n,t)
def gom(o,n,K,rg):
    t,b=coso(n);r=rg.random((len(o),2));L=np.zeros((len(o),3),np.float32)
    for i in range(K):
        u=(i+.5)/K;v=int(f'{i:06b}'[::-1],2)/64;u=(u+r[:,0])%1;f=((v+r[:,1])%1)*2*np.pi;s=np.sqrt(u);L+=toa(o,t*(s*np.cos(f))[:,None]+b*(s*np.sin(f))[:,None]+n*np.sqrt(1-u)[:,None])
    return L/K
def nang(o,n,K,rg):
    c=n@SUN;E=np.zeros((len(o),3),np.float32);j=np.flatnonzero(c>.01);s=np.zeros(len(j),np.float32)
    for i in range(K):
        d=SUN+rg.normal(size=(len(j),3))*.007;d/=np.linalg.norm(d,axis=1,keepdims=True);s+=ban(o[j],d)[0]<0
    E[j]=(s/K*c[j])[:,None]*ES;return E
def viecL(z):
    rg=np.random.default_rng(z);X,Y=np.meshgrid(np.arange(N3[0]),np.arange(N3[1]),indexing='ij');o=(np.stack([X.ravel(),Y.ravel(),np.full(X.size,z)],1)+.5)*D3+O3;L=np.zeros((len(o),3),np.float32);K=64
    for i in range(K):
        y=1-(2*i+1)/K;r=math.sqrt(1-y*y);f=i*2.39996;L+=toa(o.astype(np.float32),np.broadcast_to(np.array([r*math.cos(f),y,r*math.sin(f)],np.float32),o.shape))
    return z,(L/K).reshape(N3[0],N3[1],3)
QP=g('qp.f32',np.float32).reshape(-1,4,3);QI=g('qi.i32',np.int32).reshape(-1,5);J=json.load(open('dump/thd.json'));W,H=J['W'],J['H']
def rai(w,h):   # chỉ số từng điểm của nhiều ô
    m=w*h;i=np.repeat(np.arange(len(w)),m);k=np.arange(m.sum())-np.repeat(np.cumsum(m)-m,m);return i,k%w[i],k//w[i]
def viecQ(ds):
    rg=np.random.default_rng(ds[0]);R=[]
    for mat in (0,1):
        q=ds if not mat else ds[QI[ds,4]==1]
        if not len(q): continue
        B=QP[q];n=np.cross(B[:,2]-B[:,0],B[:,3]-B[:,1]);l=np.linalg.norm(n,axis=1);l1=np.linalg.norm(np.cross(B[:,1]-B[:,0],B[:,2]-B[:,0]),axis=1);n/=np.maximum(l,1e-9)[:,None]; n=n*(-1 if mat else 1)
        a=np.linalg.norm(B[:,1]-B[:,0],axis=1);c=np.maximum(np.linalg.norm(B[:,3]-B[:,0],axis=1),np.linalg.norm(B[:,2]-B[:,1],axis=1));du=np.minimum(.4,1.2/np.maximum(a,.1));dv=np.minimum(.4,1.2/np.maximum(c,.1))
        def diem(i,x,y,w,h):
            u=np.where(w[i]>1,x/np.maximum(w[i]-1,1),.5);v=np.where(h[i]>1,y/np.maximum(h[i]-1,1),.5);u=np.clip(u,du[i],1-du[i])[:,None];v=np.clip(v,dv[i],1-dv[i])[:,None]
            return ((1-u)*(1-v)*B[i,0]+u*(1-v)*B[i,1]+u*v*B[i,2]+(1-u)*v*B[i,3]+n[i]*1.).astype(np.float32),n[i].astype(np.float32)
        w,h=QI[q,2],QI[q,3];i,x,y=rai(w,h);E=nang(*diem(i,x,y,w,h),4,rg)
        cw,ch=np.where(w>1,w//2+1,1),np.where(h>1,h//2+1,1);ci,cx,cy=rai(cw,ch);G=gom(*diem(ci,cx,cy,cw,ch),24,rg);goc=np.cumsum(cw*ch)-cw*ch
        for b in (1,2):   # làm mịn trong từng ô
            for tr in (0,1):
                def lan(s): return G[goc[ci]+(np.clip(cy+(0 if tr else s),0,ch[ci]-1)*cw[ci]+np.clip(cx+(s if tr else 0),0,cw[ci]-1))]
                G=.5*G+.25*lan(-b)+.25*lan(b)
        fx=np.where(w[i]>1,x/np.maximum(w[i]-1,1)*(cw[i]-1),0);fy=np.where(h[i]>1,y/np.maximum(h[i]-1,1)*(ch[i]-1),0);x0=np.minimum(fx.astype(int),np.maximum(cw[i]-2,0));y0=np.minimum(fy.astype(int),np.maximum(ch[i]-2,0));x1=np.minimum(x0+1,cw[i]-1);y1=np.minimum(y0+1,ch[i]-1);fx=(fx-x0)[:,None];fy=(fy-y0)[:,None];g0=goc[i];c=cw[i]
        E+=IND*((1-fy)*((1-fx)*G[g0+y0*c+x0]+fx*G[g0+y0*c+x1])+fy*((1-fx)*G[g0+y1*c+x0]+fx*G[g0+y1*c+x1]))
        R.append(((QI[q,1][i]+y)*W+QI[q,0][i]+x+(w[i] if mat else 0),ma(E)))
    return R
ma=lambda E:np.clip(np.sqrt(np.maximum(E,0)/2.5)*255+.5,0,255).astype(np.uint8)
DW,DH=1588,1338
def viecD(a):
    y0,y1,K=a;s=1 if not K else 3;w,h=DW//s,DH//s;rg=np.random.default_rng(y0);X,Y=np.meshgrid(np.arange(w),np.arange(y0,min(y1,h)));o=np.stack([(X.ravel()+.5)/w*N3[0]*D3+O3[0],np.full(X.size,60.),(Y.ravel()+.5)/h*N3[2]*D3+O3[2]],1).astype(np.float32)
    o[:,1]=CAO[np.minimum(((Y.ravel()+.5)/h*DH).astype(int),DH-1),np.minimum(((X.ravel()+.5)/w*DW).astype(int),DW-1)]+1.;n=np.broadcast_to(np.array([0,1,0],np.float32),o.shape);return y0,(gom(o,n,K,rg) if K else nang(o,n,6,rg)).reshape(X.shape+(3,))
def cao():
    from embreex import rtcore_scene as r
    from embreex.mesh_construction import TriangleMesh
    s=r.EmbreeScene();TriangleMesh(s,P[LOAI==3]);X,Y=np.meshgrid(np.arange(DW),np.arange(DH));o=np.stack([(X.ravel()+.5)/DW*N3[0]*D3+O3[0],np.full(X.size,60.),(Y.ravel()+.5)/DH*N3[2]*D3+O3[2]],1).astype(np.float32)
    h=s.run(o,np.broadcast_to(np.array([0,-1,0],np.float32),o.shape).copy(),output=1);return np.where(h['primID']>=0,60-h['tfar'],24).reshape(DH,DW)
if __name__=='__main__':
    import cv2
    t=time.time();print('mặt trời',SUN,'alpha',len(A)>>20,'MB',flush=True);CAO=cao()
    for v in (0,1):
        X=np.zeros(tuple(N3)+(3,),np.float32)
        with Pool(4,init) as p:
            for z,L in p.imap_unordered(viecL,range(N3[2])): X[:,:,z]=L
        LUOI=X*1.15;print('lưới',v,round(time.time()-t,1),LUOI.mean((0,1,2)),flush=True)
    V=ma(LUOI*IND).transpose(1,2,0,3);Mo=np.zeros((5*N3[2],5*N3[0],3),np.uint8)
    for y in range(N3[1]): Mo[y//5*N3[2]:(y//5+1)*N3[2],y%5*N3[0]:(y%5+1)*N3[0]]=V[y]
    Image.fromarray(Mo).save(RA+f'thd_{TEN}_luoi.webp',quality=80)
    with Pool(4,init) as p:
        d=np.zeros((DH,DW,3),np.float32);g3=np.zeros((DH//3,DW//3,3),np.float32)
        for y,e in p.imap_unordered(viecD,[(y,y+60,0) for y in range(0,DH,60)]): d[y:y+60]=e
        for y,e in p.imap_unordered(viecD,[(y,y+15,32) for y in range(0,DH//3,15)]): g3[y:y+15]=e
        d+=IND*cv2.resize(cv2.GaussianBlur(g3,(0,0),1),(DW,DH));Image.fromarray(ma(d)).save(RA+f'thd_{TEN}_dat.webp',quality=82);print('đất',round(time.time()-t,1),d.max(),np.median(d,(0,1)),flush=True)
        c=np.cumsum(QI[:,2]*QI[:,3]*(1+QI[:,4]));so=int(c[-1]//150000)+1;nh=np.split(np.arange(len(QI)),np.searchsorted(c,np.arange(1,so)*150000));nh=[q for q in nh if len(q)];AT=np.zeros((H*W,3),np.uint8);x=0
        print('điểm',c[-1]/1e6,'triệu',len(nh),'phần',flush=True)
        for R in p.imap_unordered(viecQ,nh):
            for i,e in R: AT[i]=e
            x+=1
            if x%20==0: print(x,round(time.time()-t,1),flush=True)
    AT=AT.reshape(H,W,3);np.save(f'at_{TEN}.npy',AT);Image.fromarray(AT).save(RA+f'thd_{TEN}_lm.webp',quality=80,method=4);json.dump(J,open(RA+'thd.json','w'));print('xong',round(time.time()-t,1),flush=True)
