# chạy ở gốc kho : python3 outils/thanh_pho/soi/tang.py → v37/tp/den_tang.json : khung cửa sổ trong ảnh các tầng trên, tên → [[x0,x1,z0,z1, độ sáng kính 0..255]…] (và tang.jpg để xem lại)
import re,json,sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
D='v37/nha/';s=open(D+'anh2.js').read()
T=json.loads(re.search(r'TO_ANH2 = (\[\[.*?\]\]);',s,re.S)[1]);E={m[0]:json.loads('['+m[1]+']') for m in re.findall(r'"?(cg_\w+_[2-8])"?: \[([^\]]*)\]',s)}
im={}
def cat(k):
  x,y,w,h,*r=E[k];t=r[-1]
  if t not in im:
    im.clear(); im[t]=Image.open(D+T[t-1][0].split('?')[0]).convert('RGB')
  return im[t].crop((x,y,x+w,y+h))
def tim(a):
  w0,h0=a.size; W=96; Hh=max(24,round(96*h0/w0)); 
  if Hh>140: W=round(W*140/Hh);Hh=140
  A=np.asarray(a.resize((W,Hh),Image.BOX)).astype(float); L=A@[.3,.59,.11]; h,w=L.shape
  t=np.percentile(L,72); m=L<min(t*.62,125)
  # viền ảnh (bóng) không phải cửa
  m[:max(1,int(h*.03))]=0; m[int(h*.97):]=0
  m=N.binary_opening(m,np.ones((2,2)))
  m=N.binary_closing(np.pad(m,4),np.ones((3,4)))[4:-4,4:-4]; m=N.binary_fill_holes(m)
  m=N.binary_opening(m,np.ones((max(3,h//14),max(3,w//24))))
  l,n=N.label(m); R=[]
  for c in range(1,n+1):
    y,x=np.where(l==c)
    x0,x1,y0,y1=np.percentile(x,3)/w,(np.percentile(x,97)+1)/w,np.percentile(y,3)/h,(np.percentile(y,97)+1)/h
    dt=len(x)/((x1-x0)*(y1-y0)*w*h)
    if (x1-x0)<.07 or (y1-y0)<.2 or dt<.55: continue
    if (x1-x0)*(y1-y0)>.82: continue   # cả tấm tối màu : bảng, tường
    v=L[int(y0*h):int(np.ceil(y1*h)),int(x0*w):int(np.ceil(x1*w))]; g=np.median(v)
    R.append([round(float(v),2) for v in (x0,x1,1-y1,1-y0)]+[int(g)])
  R.sort(key=lambda r:-(r[1]-r[0])*(r[3]-r[2])); B=(R[0][1]-R[0][0])*(R[0][3]-R[0][2]) if R else 0
  return [r for r in R if (r[1]-r[0])*(r[3]-r[2])>max(.022,.22*B)][:8]
if __name__=='__main__':
  K=sorted(E,key=lambda k:(E[k][-1],k)); R={}
  for k in K:
    r=tim(cat(k))
    if r: R[k]=r
  json.dump(R,open('v37/tp/den_tang.json','w'),separators=(',',':')); print(len(K),len(R),sum(map(len,R.values())))
  import random; random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1); Q=sorted(random.sample(K,140),key=lambda k:(E[k][-1],k)); S=Image.new('RGB',(14*130,10*104)); d=ImageDraw.Draw(S)
  for i,k in enumerate(Q):
    a=cat(k); a.thumbnail((126,100)); X,Y=i%14*130,i//14*104; S.paste(a,(X,Y)); W,H=a.size
    for x0,x1,z0,z1,_ in R.get(k,[]): d.rectangle([X+x0*W,Y+(1-z1)*H,X+x1*W,Y+(1-z0)*H],outline='yellow')
  S.save('tang.jpg',quality=88)
