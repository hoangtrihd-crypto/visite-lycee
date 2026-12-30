import numpy as np,time,sys
from multiprocessing import Pool
MET=39.37;D=MET*.5;O=np.array([-12900.,24+D*.5,9400.]);N=np.array([254,48,214]);R=12*MET;ND=128
T=np.fromfile('dump/tri.f32',np.float32).reshape(-1,3,3);W=np.fromfile('dump/w.u8',np.uint8)
i=np.arange(ND)+.5;y=1-2*i/ND;f=np.pi*(1+5**.5)*i;r=np.sqrt(1-y*y);DIR=np.stack([r*np.cos(f),y,r*np.sin(f)],1).astype(np.float32)
Ng=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);S=None
def init():
    global S
    from embreex import rtcore_scene as r
    from embreex.mesh_construction import TriangleMesh
    S=r.EmbreeScene();TriangleMesh(S,T)
def lop(z):
    X,Y=np.meshgrid(np.arange(N[0]),np.arange(N[1]),indexing='ij');p=np.stack([X.ravel(),Y.ravel(),np.full(X.size,z)],1)*D+O
    A=np.zeros((len(p),4),np.float32);bk=np.zeros(len(p),np.float32);nh=np.zeros(len(p),np.float32)
    o=p.astype(np.float32)
    for d in DIR:
        dd=np.broadcast_to(d,o.shape).copy()
        h=S.run(o,dd,dists=np.full(len(o),R,np.float32),output=1);pr=h['primID'].astype(np.int64);k=pr>=0
        v=np.ones(len(o),np.float32);t=np.clip(h['tfar'][k]/R,0,1)**.7;w=W[pr[k]]/255.;v[k]=1-(1-t)*w
        dac=w>.9;j=np.flatnonzero(k)[dac];nh[j]+=1;bk[j]+=(Ng[pr[j]]@d>0)
        A[:,0]+=v;A[:,1:]+=v[:,None]*d
    A/=ND;return z,A.reshape(N[0],N[1],4),((bk>ND*.45)).reshape(N[0],N[1])
if __name__=='__main__':
    t=time.time();sl=range(N[2]) if len(sys.argv)<2 else range(0,N[2],int(sys.argv[1]))
    V=np.zeros((N[2],N[1],N[0],4),np.float32);B=np.zeros((N[2],N[1],N[0]),bool)
    with Pool(4,init) as P:
        for z,a,b in P.imap_unordered(lop,sl): V[z]=a.transpose(1,0,2);B[z]=b.T
    print('giây',time.time()-t,'lớp',len(sl),'hỏng',B.mean(),'tb',V[...,0].mean());np.savez('ao.npz',V=V.astype(np.float16),B=B)
