# khung cửa kính / cửa mở trong ảnh tầng trệt → v37/tp/den_nha.json : tên → [x0, x1, z0, z1] theo phần ảnh (z từ dưới lên)
from tret import *
from scipy import ndimage as N
import sys
K=json.load(open('tret_k.json')); I=[int(v) for v in open('mo.txt').read().replace('\n',',').split(',') if v.strip()]; R={}; S=Image.new('RGB',(16*120,20*92)); d=ImageDraw.Draw(S)
for q,i in enumerate(I):
  k=K[i]; a=cat(k); w0,h0=a.size; b=a.resize((64,int(64*h0/w0)) if w0>h0 else (int(64*w0/h0),64)); A=np.asarray(b).astype(float); h,w,_=A.shape
  L=A@[.3,.59,.11]; m=L<min(118,np.median(L[:int(h*.25)])*.8 if np.median(L[:int(h*.25)])>90 else 118); m[:int(h*.12)]=0; m[int(h*.97):]=0
  m=N.binary_opening(m,np.ones((2,2))); m=N.binary_closing(np.pad(m,4),np.ones((4,4)))[4:-4,4:-4]; l,n=N.label(m); hay=None
  if n:
    c=1+np.argmax(N.sum(m,l,range(1,n+1))); y,x=np.where(l==c); 
    if len(x)>.1*w*h: 
      # gộp các mảng lớn ngang nhau
      big=[j for j in range(1,n+1) if (l==j).sum()>.25*len(x)]; y,x=np.where(np.isin(l,big)); hay=[np.percentile(x,2)/w,(np.percentile(x,98)+1)/w,1-(np.percentile(y,98)+1)/h,1-np.percentile(y,2)/h]
  if not hay or hay[1]-hay[0]<.3 or hay[3]-hay[2]<.3: hay=[.14,.86,.06,.62]
  R[k]=[round(float(v),2) for v in hay]
  if q<320:
    t=a.copy(); t.thumbnail((118,90)); X,Y=q%16*120,q//16*92; S.paste(t,(X,Y)); W,H=t.size; d.rectangle([X+hay[0]*W,Y+(1-hay[3])*H,X+hay[1]*W,Y+(1-hay[2])*H],outline='yellow')
S.save('kh.jpg'); json.dump(R,open('/home/user/visite-lycee/v37/tp/den_nha.json','w'),separators=(',',':')); print(len(R))
