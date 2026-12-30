# Xóa bóng tối in sẵn dưới các chồng gạch đã bỏ : vá tấm sáng gián tiếp v29/cong/lm_i00.jpg → v37/tex/lm_i00.jpg
import cv2,numpy as np,os
from truong_xem import *
R0=os.path.abspath(R+'..');A=cv2.imread(R0+'/v29/cong/lm_i00.jpg');H,W=A.shape[:2]
p=np.concatenate([pos(g) for g in B['groups'] if g['tex']=='OPT_DONGGACH']).reshape(-1,12,9) if 0 else np.concatenate([pos(g) for g in B['groups'] if g['tex']=='OPT_DONGGACH']).reshape(-1,3,3)
c=p.mean(1);p=p[(-c[:,2]>1560)|(c[:,0]<-2060)|(c[:,0]>1090)]
bx=np.unique(np.round(np.stack([p[:,:,0].min(1),-p[:,:,2].max(1),p[:,:,0].max(1),-p[:,:,2].min(1)],1)),axis=0);bx=bx[(bx[:,2]-bx[:,0]>20)&(bx[:,3]-bx[:,1]>20)]
M=60
def gan(x,y): 
    m=np.zeros(x.shape,bool)
    for a,b_,c_,d in bx: m|=(x>a-M)&(x<c_+M)&(y>b_-M)&(y<d+M)
    return m
MA=np.zeros((H,W),np.uint8);CH=np.zeros((H,W),np.uint8);n=0
for g in B['groups']:
    if g.get('model'): continue
    k=g['count'];q=pos(g).reshape(-1,3,3);l=np.frombuffer(b,np.float32,k*2,g['offset']+24*k).reshape(-1,3,2)
    m=(np.ptp(q[:,:,1],1)<1)&(q[:,:,1].max(1)<41)&(q[:,:,1].min(1)>15)&(q[:,:,0].max(1)>-3300)&(q[:,:,0].min(1)<1300)&(-q[:,:,2].max(1)<2300)&(-q[:,:,2].min(1)>-500)
    for t,u in zip(q[m],l[m]):
        uv=u*[W,H]-.5;x0,y0=np.floor(uv.min(0)).astype(int)-1;x1,y1=np.ceil(uv.max(0)).astype(int)+2
        x0=max(x0,0);y0=max(y0,0);X,Y=np.meshgrid(np.arange(x0,min(x1,W)),np.arange(y0,min(y1,H)))
        U=np.array([uv[1]-uv[0],uv[2]-uv[0]]).T
        if abs(np.linalg.det(U))<1e-3: continue
        s=np.linalg.inv(U)@np.stack([X.ravel()-uv[0,0],Y.ravel()-uv[0,1]]);e=2/np.maximum(np.linalg.norm(U,axis=0),2)
        tr=((s[0]>=-e[0])&(s[1]>=-e[1])&(s.sum(0)<=1+max(e))).reshape(X.shape)
        w=t[0][None]+s.T@np.array([t[1]-t[0],t[2]-t[0]]);CH[y0:y0+X.shape[0],x0:x0+X.shape[1]][tr]=1
        MA[y0:y0+X.shape[0],x0:x0+X.shape[1]][tr&gan(w[:,0],-w[:,2]).reshape(X.shape)]=1
n,lb,st,_=cv2.connectedComponentsWithStats(MA,connectivity=8);O=A.copy();P=14
for i in range(1,n):
    x,y,w,h,_a=st[i];x0,y0,x1,y1=max(0,x-P),max(0,y-P),min(W,x+w+P),min(H,y+h+P);C=A[y0:y1,x0:x1].astype(np.float32);k=(lb[y0:y1,x0:x1]==i);ch=CH[y0:y1,x0:x1]>0
    ok=ch&~(MA[y0:y1,x0:x1]>0)
    if ok.sum()<6: continue
    # trung bình có trọng số theo khoảng cách : ưu tiên hướng ngang của mảnh
    ys,xs=np.nonzero(ok);v=C[ys,xs];ty,tx=np.nonzero(k)
    for a in range(0,len(ty),2000):
        d=((ty[a:a+2000,None]-ys)*3.)**2+(tx[a:a+2000,None]-xs)**2 if w>h else (ty[a:a+2000,None]-ys)**2+((tx[a:a+2000,None]-xs)*3.)**2
        wt=1/(d+.5)**1.5;C[ty[a:a+2000],tx[a:a+2000]]=(wt@v)/wt.sum(1,keepdims=True)
    G=O[y0:y1,x0:x1];cu=A[y0:y1,x0:x1].astype(np.float32);G[k]=np.maximum(C,cu)[k].clip(0,255)   # chỉ làm sáng lên, không làm tối đi
print(len(bx),n-1,MA.sum());os.makedirs(R0+'/v37/tex',exist_ok=True);cv2.imwrite(R0+'/v37/tex/lm_i00.jpg',O,[cv2.IMWRITE_JPEG_QUALITY,88,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
