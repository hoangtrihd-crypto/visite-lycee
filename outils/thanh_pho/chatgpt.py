"""Mặt tiền do ChatGPT (ImageGen) vẽ lại theo ảnh đường phố, anh LE để trong Dropbox Jeu_web/anh_chatgpt → v37/nha/anh2.webp, anh2.js (tờ ảnh thứ hai, có chỗ trong suốt).
python3 chatgpt.py <v37/nha/> [xem.png]      ảnh nguồn đã cắt lề nằm sẵn trong tu_lieu_cg/ ; thêm ảnh mới : python3 chatgpt.py nhap <thư mục anh_chatgpt> tên_file=mã …
Mỗi mặt tiền cắt theo tầng ; ghép sẵn mép sàn + lan can thành một tấm cho mặt trước ban công."""
import sys,os,json,numpy as np
from PIL import Image
from scipy import ndimage as N
KHO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tu_lieu_cg')
def tach(I,lo=0):   # nền trắng → trong suốt ; lo = 1 : cả các lỗ trắng bên trong (lan can)
  a=np.asarray(I.convert('RGB')).astype(int); w=a.min(-1)>(249 if lo else 246); l,_=N.label(w); n=np.bincount(l.ravel()); b=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1])
  if lo: b|=set(np.where(n>400)[0])
  b.discard(0); m=N.binary_opening(~np.isin(l,list(b)),iterations=1); y=np.where(m.sum(1)>8)[0]; x=np.where(m.sum(0)>8)[0]
  k=N.binary_erosion(m,iterations=2,border_value=1) if not lo else N.binary_erosion(m); j=N.distance_transform_edt(~k,return_indices=True)[1]; c=a[j[0],j[1]].astype(np.uint8)      # viền trắng : lấy màu của phần bên trong
  return Image.fromarray(np.dstack([c,(m*255).astype(np.uint8)])).crop((x[0],y[0],x[-1]+1,y[-1]+1))
if sys.argv[1]=='nhap':
  for q in sys.argv[3:]:
    f,t=q.split('='); tach(Image.open(f'{sys.argv[2]}/{f}.png'),'lan_can' in f and 'dac' not in f).save(f'{KHO}/{t}.webp',quality=92,method=6,exact=True); print(t,Image.open(f'{KHO}/{t}.webp').size)
  sys.exit()
mo=lambda t:Image.open(f'{KHO}/{t}.webp').convert('RGBA')
def ghep(w,h,*ds):   # tấm mặt trước ban công : ds = (ảnh, x, y, rộng, cao)
  T=Image.new('RGBA',(w,h)); 
  for I,x,y,a,b in ds: J=I.resize((a,b),Image.LANCZOS); T.alpha_composite(J,(x,y))
  return T
D={}
# nhà F, Lê Thanh Nghị (chưa rõ số) : rộng 4,8 m, 148 điểm ảnh một mét
F=mo('F_tuong'); cat=lambda I,a,b:I.crop((0,a,I.width,b)); D['cg_F_tret']=cat(F,1318,1752); D['cg_F_2']=cat(F,806,1268); D['cg_F_3']=cat(F,330,806); D['cg_F_dinh']=cat(F,0,330)
san,song,dac,tay=mo('F_san'),mo('F_song'),mo('F_dac'),mo('F_tay'); r=1056
D['cg_F_lc2']=ghep(r,278,(song,0,0,r//2,184),(song,r//2,0,r//2,184),(san,0,182,r,96)); k=r/dac.width; hd=round(dac.height*k); D['cg_F_lc3']=ghep(r,hd+10,(tay,round(406*k),0,round(1345*k),round(hd*.54)+8),(dac,0,10,r,hd))
S=2048; T=Image.new('RGBA',(S,4096)); x=y=hang=0; O={}
for t,J in sorted(D.items(),key=lambda e:-e[1].height):
  w,h=J.size
  if x+w+8>S: x=0; y+=hang+8; hang=0
  T.paste(J.resize((w+8,h+8)),(x,y)); T.paste(J,(x+4,y+4)); hang=max(hang,h); a=np.asarray(J).reshape(-1,4); c=a[a[:,3]>128][:,:3].mean(0).astype(int); O[t]=[x+4,y+4,w,h,round(w/h,3),'#%02x%02x%02x'%tuple(c),'',1]; x+=w+8
cao=(y+hang+11)//4*4; T=T.crop((0,0,S,cao)); RA=sys.argv[1]; T.save(RA+'/anh2.webp',quality=86,alpha_quality=90,method=6); print(len(O),'ảnh, cao',cao,os.path.getsize(RA+'/anh2.webp')//1024,'KB')
open(RA+'/anh2.js','w').write('// làm bằng outils/thanh_pho/chatgpt.py : như anh.js, thêm số tờ ảnh ở cuối (1 = anh2.webp)\nexport const CO_ANH2 = [%d, %d];\nexport const ANH2 = {\n%s\n};\n'%(S,cao,'\n'.join(f'  {k}: {json.dumps(v)},' for k,v in O.items())))
if len(sys.argv)>2: B=Image.new('RGBA',T.size,(110,140,200,255)); B.alpha_composite(T); B.convert('RGB').save(sys.argv[2])
