"""Đỉnh nhà đúng hình thật (anh LE, 1/1/2027 : « nhiều nhà bị thừa bên trên, không cắt đi »).
Tìm đường viền trên của từng mặt tiền (chỗ trong suốt của ảnh) rồi :
- phần trong suốt nằm trong tầng trên cùng : dời chân đỉnh xuống, tầng thấp lại đúng bấy nhiêu, không tô màu tường vào đó nữa ;
- đỉnh phẳng : tường chắn mái phía sau không cao hơn ảnh ;
- đỉnh tam giác, vòm, giật cấp : H['bo'] = [[bề ngang 0..1, cao m], …], nha.js dựng khối theo đúng đường đó, thay tấm tường chữ nhật.
THO (tho.txt : mã  nhô_ra_m  kéo_xuống_dưới_chân_đỉnh_m) : trán mái thò ra khỏi mặt tiền, xem trên ảnh đường phố."""
import os,multiprocessing,numpy as np
from scipy import ndimage as N
HERE=os.path.dirname(os.path.abspath(__file__))
def rut(P,t):   # Douglas-Peucker
  if len(P)<3: return P
  a,b=P[0],P[-1]; x=P[1:-1]; d=np.abs(x[:,1]-(a[1]+(b[1]-a[1])*(x[:,0]-a[0])/max(1e-9,b[0]-a[0]))); i=int(d.argmax())
  return np.vstack([a,b]) if d[i]<t else np.vstack([rut(P[:i+2],t)[:-1],rut(P[i+1:],t)])
def vien_tren(H,I):
  if 'cat_x' in H: I=I.crop((H['cat_x'][0],0,H['cat_x'][1],I.height))
  a=np.asarray(I)[:,:,3]>128; c=H['cat']; w=a.shape[1]; a=a[c[0]:]; col=np.where(a.any(0),a.argmax(0),a.shape[0])+c[0]
  e=max(1,int(w*.08)); j=.1*(c[2]-c[1]); col=N.median_filter(col,max(3,w//60),mode='nearest')
  for i,b in [*((i,1) for i in range(e,-1,-1)),*((i,-1) for i in range(w-e-1,w))]:   # ảnh hẹp dần về phía trên : mép trống không phải là chỗ khuyết của đỉnh
    if col[i]-col[i+b]>j and col[i]>c[1]+2*j: col[i]=col[i+b]
  return col
def mau_hong(H,I):   # mau lấy theo màu nhiều nhất nên nhà có biển lớn bị tường hông màu biển : lấy lại màu tường nhạt của nửa trên
  m=[int(H['mau'][j:j+2],16) for j in(1,3,5)]
  if max(m)-min(m)<70 or 'mau_hong' in H: return None
  c=H['cat']; J=I.crop((0,c[0],I.width,c[-2] if len(c)>3 else c[-1])); J.thumbnail((240,240)); A=np.asarray(J).reshape(-1,4).astype(int); A=A[A[:,3]>200][:,:3]; n=len(A)
  B=A[(A.max(1)>105)&(A.min(1)<246)&(A.max(1)-A.min(1)<55)]
  if len(B)<.1*n: return None
  u,i,k=np.unique(B//24,axis=0,return_inverse=True,return_counts=True); v=np.median(B[i.ravel()==k.argmax()],0); return '#%02x%02x%02x'%tuple(int(x) for x in v)
_Q={}
def _mot(ma): H,mo=_Q['n'][ma],_Q['mo']; I=mo(ma+'_tuong'); return ma,(vien_tren(H,I),mau_hong(H,I))
def ap(NHA,mo):
  _Q.update(n=NHA,mo=mo); ds=[m for m,H in NHA.items() if 'lcm' not in H and 'noc' not in H]
  with multiprocessing.get_context('fork').Pool() as p: COT=dict(p.map(_mot,ds,chunksize=20))
  T={}; f=HERE+'/tho.txt'; xa=[]; dem=[0]*4
  if os.path.exists(f):
    for l in open(f):
      if l.strip() and l[0]!='#': q=l.split(); T[q[0]]=(float(q[1]),float(q[2]))
  for ma,(col,mh) in COT.items():
    H=NHA[ma]; dem[3]+=bool(mh)
    if mh: H['mau_hong']=mh
    c=H['cat']=list(H['cat']); H['cao']=list(H['cao']); d=H.get('dinh',0) or 0
    mt=H['cao'][-1]/max(1,c[2]-c[1]); ys=int(np.percentile(col,97))
    if 'hang' not in H and (ys-c[1])*mt>.12:
      if ys-c[1]<(c[2]-c[1])*.45: k=(ys-c[1])*mt; H['cao'][-1]=round(H['cao'][-1]-k,2); d=H['dinh']=round(d+k,2); c[1]=ys; dem[0]+=1
      elif any(H['l'][i] for i in range(len(H['l'])) if c[len(c)-3-i]<ys): xa.append(ma)   # tầng bị khuyết có ban công 3D : để nguyên
      else:   # mấy tầng trên hẹp hơn tầng dưới : gộp vào tấm đỉnh, dựng thành khối hẹp sâu như nhà
        H['l']=list(H['l'])
        while len(H['cao'])>1 and ys>=c[2]-20: d+=H['cao'].pop(); H['l']=H['l'][:-1]; del c[1]
        mt=H['cao'][-1]/(c[2]-c[1]); k=max(0,(ys-c[1])*mt); H['cao'][-1]=round(H['cao'][-1]-k,2); d=H['dinh']=round(d+k,2); c[1]=max(ys,c[1]); H['sau']=9; dem[0]+=1
    gm=H.get('gm',.7)
    if not d or c[1]<=c[0]: H['gm']=min(gm,.1); continue
    z=np.clip((c[1]-col)*d/(c[1]-c[0]),0,d); lo,hi=np.percentile(z,3),z.max()
    H['gm']=round(float(np.clip(lo-.07,.04,gm)),2)
    if hi-lo<.13: H['chan']=round(float(min(H.get('chan',.3),max(.02,lo-.02)/d)),2); dem[1]+=1; continue
    x=np.linspace(0,1,121); P=np.stack([x,np.interp(x,np.linspace(0,1,len(z)),z)],1); t=.05; Q=rut(P,t)
    while len(Q)>14: t*=1.4; Q=rut(P,t)
    H['bo']=[[round(float(s),3),round(float(max(0,v-.015)),2)] for s,v in Q]; H['chan']=0; dem[2]+=1
  for m,(ra,xuong) in T.items():
    if m in NHA and NHA[m].get('dinh'): NHA[m]['tho']=[ra,xuong]
  print('đỉnh nhà : dời chân',dem[0],', phẳng',dem[1],', theo hình',dem[2],', thò ra',len(T),', đổi màu tường hông',dem[3]); 
  if xa: print('đỉnh nhà chưa sửa (ảnh khuyết sâu) :',*xa)
