"""Đóng gói các nhà Thanh Niên (GLB do ChatGPT dựng) cho v37 : mỗi nhà một ảnh ghép webp, hình khối chung một tệp nha.bin.
python3 dong.py <v37/cong_trinh/thanh_nien/>   (chạy lay.mjs trước : giải mã nhà 03 và 19)
nha.json : { mã : [số đỉnh, vị trí byte] } ; mỗi đỉnh 20 byte : vị trí mm int16×4, pháp tuyến int8×4, uv uint16×2, màu sRGB uint8×4"""
import sys,os,json,hashlib,io,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from doc import doc,F
from PIL import Image
O=sys.argv[1];CHE=(.675,.186,.878,.215);W=1024;HMAX=2048;DEM=4
def srgb(c): c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def dong(k):
  R=doc(k);G={}
  if k=='01':   # che số điện thoại trên biển
    for r in R:
      if r[5] is not None and not r[5].info.get('che'): r[5].info['che']=1; w,h=r[5].size; b=[int(v*q) for v,q in zip(CHE,(w,h,w,h))]; r[5].paste(r[5].convert('RGB').getpixel((b[0]-6,(b[1]+b[3])//2)),b)   # ảnh giống nhau (cùng byte) chỉ giữ một, cắt theo vùng thật sự dùng
  for r in R:
    if r[5] is None: continue
    im=r[5].convert('RGBA'); 
    if r[6] is None: im.putalpha(255)
    h=hashlib.md5(im.tobytes()).hexdigest(); u=r[3].reshape(-1,2); g=G.setdefault(h,dict(im=im,a=u.min(0),b=u.max(0),cao=0)); g['a']=np.minimum(g['a'],u.min(0)); g['b']=np.maximum(g['b'],u.max(0)); r_h[id(r)]=h
    # mật độ : điểm ảnh trên mét
    p=r[1].reshape(-1,3); d=np.linalg.norm(p.max(0)-p.min(0)); e=np.linalg.norm((u.max(0)-u.min(0))*im.size); g['cao']=max(g['cao'],e/max(d,.1)) if k!='19' else 220   # nhà 19 : ảnh trải nhiều mảnh, giữ một nửa cỡ
  L=[]
  for h,g in G.items():
    a,b=np.floor(g['a']*g['im'].size).astype(int),np.ceil(g['b']*g['im'].size).astype(int); b=np.maximum(b,a+2); w0,h0=g['im'].size; im=Image.new('RGBA',tuple(int(v) for v in b-a))
    for i in range(a[0]//w0,-(-b[0]//w0)):
      for j in range(a[1]//h0,-(-b[1]//h0)): im.paste(g['im'],(int(i*w0-a[0]),int(j*h0-a[1])))
    g.update(im=im,a=a,sz=(w0,h0),mat=im.getextrema()[3][0]<250); L.append(g)
  s=1.
  while 1:   # xếp kệ, thu nhỏ dần cho vừa
    for g in L: t=s*min(1,(110 if not g['mat'] else 130)/g['cao']); g['t']=min(t,(W-2*DEM)/g['im'].size[0])
    x=y=0;hang=0
    for g in sorted([g for g in L],key=lambda g:-g['im'].size[1]*g['t']):
      w,h=[max(2,round(v*g['t']))+2*DEM for v in g['im'].size]
      if x+w>W: x=0;y+=hang;hang=0
      g['o']=(x,y,w,h);x+=w;hang=max(hang,h)
    if x+16>W: x=0;y+=hang;hang=0
    tr=(x+8,y+8);H=y+max(hang,16)
    if H<=HMAX: break
    s*=.93
  H=(H+3)//4*4;A=Image.new('RGBA',(W,H),(255,255,255,255))
  for g in L:
    x,y,w,h=g['o'];q=np.asarray(g['im'].resize((w-2*DEM,h-2*DEM),Image.LANCZOS)).copy()
    if g['mat']:   # màu của phần trong suốt : lấy màu trung bình phần đặc, để mép không viền đen
      m=q[...,3]>128; q[...,:3][~m]=q[...,:3][m].mean(0)
    A.paste(Image.fromarray(np.pad(q,((DEM,DEM),(DEM,DEM),(0,0)),'edge')),(x,y))
  V=[]
  sc=np.array([13/.98]*3) if k=='19' else np.ones(3)
  for r in R:
    n=len(r[1])*3;p=(r[1].reshape(-1,3)*sc-([0,0,.26*sc[2]] if k=='19' else 0));u=r[3].reshape(-1,2)
    if r[5] is not None: g=G[r_h[id(r)]];u=((u*g['sz']-g['a'])*g['t']+np.array(g['o'][:2])+DEM)/(W,H)
    else: u=np.tile(np.array(tr)/(W,H),(n,1))
    v=np.zeros(n,dtype=[('p','<i2',4),('n','i1',4),('u','<u2',2),('c','u1',4)]);v['p'][:,:3]=np.round(p*1000);v['n'][:,:3]=np.round(r[2].reshape(-1,3)*127);v['u']=np.round(np.clip(u,0,1)*65535);v['c'][:,:3]=np.round(srgb(r[4][:3])*255);v['c'][:,3]=255;V.append(v)
  A.save(f'{O}/{k}.webp',quality=84,method=6,exact=True);q=np.concatenate(V);print(k,len(q)//3,'tam giác',A.size,os.path.getsize(f'{O}/{k}.webp')//1000,'KB',round(s,2),q['p'][:,:3].min(0),q['p'][:,:3].max(0));return q
r_h={};B=b'';J={}
for k in sorted([*F,'19']): q=dong(k);J[k]=[len(q),len(B)];B+=q.tobytes()
open(O+'/nha.bin','wb').write(B);json.dump(J,open(O+'/nha.json','w'),separators=(',',':'))
