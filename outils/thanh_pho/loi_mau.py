"""Màu mái thật cho nhà trong lòng ô phố : đọc màu trên ảnh vệ tinh (ảnh để ngoài kho), chọn kiểu mái và màu gần nhất trong bảng của v37/loi_pho.js.
Chạy ngay sau loi_pho.py : python3 loi_mau.py <v37/tp/loi_pho.bin> [thư mục có vtinh.py và sat/]
Không có ảnh thì dùng lại loi_mau.json ([x, y, cao, t] theo từng nhà, cùng đơn vị với loi_pho.bin). SUA : vài nhà lớn có tường trắng và chiều cao đo trên ảnh chụp từ trên cao của LE."""
import sys,os,json,numpy as np,colorsys
F=sys.argv[1]; J=os.path.join(os.path.dirname(os.path.abspath(__file__)),'loi_mau.json'); A=np.fromfile(F,'<i2').reshape(-1,7).copy(); M=39.37
# [x, y, cao (m), màu tường trong bảng TUONG, mái : 'phang' | 'do' | 'xam' | None]
SUA=[]
LOP=['do','gach','xanh','lam','xam','phang']
def lop(w,s,h,loai,r):
  if (max(w,s)>26 and h<11) or (h<3.8 and loai<16): return (['do','xam','xanh','lam','xam'] if w*s>260 else ['do','gach','xanh','xam','do'])[r%5]
  return 'do' if loai<7 else 'xanh' if loai<10 else 'lam' if loai<11 else 'xam' if loai<13 else 'gach' if loai<16 else 'phang'
def tim(w,s,h,muon,t0,tuong=None):
  thu={'gach':['gach','do'],'lam':['lam','xanh'],'phang':['phang','xam'],'xanh':['xanh'],'do':['do'],'xam':['xam']}[muon]
  tu=(t0>>1)%12 if tuong is None else tuong
  for m in thu:
    for k in range(400):
      t=(t0*7919+k*6151+13)&0x7fff
      if lop(w,s,h,(t>>5)%20,t>>9)==m:
        for q in range(16):   # giữ màu tường
          t2=(t&~0x1e)|(q<<1)
          if (t2>>1)%12==tu and lop(w,s,h,(t2>>5)%20,t2>>9)==m: return t2
  return t0
kho={}
if len(sys.argv)>2:
  sys.path.insert(0,sys.argv[2]); from vtinh import lay
  C=A.astype(float); x,y,w,s,a,h=C[:,0]*8,C[:,1]*8,C[:,2],C[:,3],C[:,4]/1e4,C[:,5]/M
  g=np.linspace(-.3,.3,5); P,Q=np.meshgrid(g,g); P,Q=P.ravel(),Q.ravel(); c,n=np.cos(a),np.sin(a)
  X=x[:,None]+P*w[:,None]*c[:,None]-Q*s[:,None]*n[:,None]+h[:,None]*.6*M; Y=y[:,None]+P*w[:,None]*n[:,None]+Q*s[:,None]*c[:,None]+h[:,None]*.4*M
  R=np.concatenate([lay(X[i:i+900]-75,Y[i:i+900]) for i in range(0,len(X),900)]).astype(float); sang=np.sort(R.sum(2),1); den=((np.abs(R-60).max(2)<1.5)|(R.max(2)<8)).mean(1)
  dem={}
  for i in np.flatnonzero(den<.2):
    B=R[i]; L=B.sum(1); k=L>=np.percentile(L,50); b,gg,r=np.median(B[k],0)*(.82,.95,1); H,S,V=colorsys.rgb_to_hsv(r/255,gg/255,b/255); H*=360
    if V<.2: continue
    if S>.22 and (H<7 or H>330): m='do'
    elif S>.24 and H<38: m='gach'
    elif S>.13 and 95<H<186: m='xanh'
    elif S>.2 and 186<=H<235: m='lam'
    elif V<.62: m='xam' if (i%3) else 'phang'
    else: m='phang' if (i%3) else 'xam'
    kho[(int(A[i,0]),int(A[i,1]))]=tim(w[i]/M,s[i]/M,h[i],m,int(A[i,6])&0x7fff); dem[m]=dem.get(m,0)+1
  json.dump([[*k,v] for k,v in kho.items()],open(J,'w'),separators=(',',':')); print('đọc màu',len(kho),'nhà',dem)
elif os.path.exists(J): kho={(e[0],e[1]):e[2] for e in json.load(open(J))}
for i in range(len(A)):
  t=kho.get((int(A[i,0]),int(A[i,1])))
  if t is not None: A[i,6]=t
for X0,Y0,h,tu,m in SUA:
  d=np.hypot(A[:,0]*8.-X0,A[:,1]*8.-Y0); d=np.where((A[:,2].astype(float)*A[:,3]>60*M*M),d,1e9); i=int(d.argmin()); print('sửa',X0,Y0,'cách',round(d[i]),A[i].tolist())
  if d[i]<500: A[i,5]=round(h*M); A[i,6]=tim(A[i,2]/M,A[i,3]/M,h,m or 'phang',int(A[i,6])&0x7fff,tu)
A.astype('<i2').tofile(F); print('xong',len(A))
