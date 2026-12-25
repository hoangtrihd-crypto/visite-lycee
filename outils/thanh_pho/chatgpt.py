"""Mặt tiền do ChatGPT (ImageGen) vẽ lại theo ảnh đường phố, anh LE để trong Dropbox Jeu_web/anh_chatgpt → v37/nha/anh2.webp, anh2.js (tờ ảnh thứ hai, có chỗ trong suốt).
python3 chatgpt.py <v37/nha/> [xem.png]      ảnh nguồn đã cắt lề nằm sẵn trong tu_lieu_cg/ ; thêm ảnh mới : python3 chatgpt.py nhap <thư mục anh_chatgpt> tên_file=mã …
Mỗi mặt tiền cắt theo tầng ; ghép sẵn mép sàn + lan can thành một tấm cho mặt trước ban công."""
import sys,os,json,numpy as np
from PIL import Image
from scipy import ndimage as N
KHO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tu_lieu_cg')
def tach(I,lo=0,nguong=0):   # nền trắng → trong suốt ; lo = 1 : cả các lỗ trắng bên trong (lan can)
  a=np.asarray(I.convert('RGB')).astype(int); w=a.min(-1)>(nguong or (249 if lo else 246)); l,_=N.label(w); n=np.bincount(l.ravel()); b=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1])
  if lo: b|=set(np.where(n>(120 if nguong else 400))[0])
  b.discard(0); m=N.binary_opening(~np.isin(l,list(b)),iterations=1); y=np.where(m.sum(1)>8)[0]; x=np.where(m.sum(0)>8)[0]
  k=N.binary_erosion(m,iterations=2+(nguong>0),border_value=1) if not lo or nguong else N.binary_erosion(m); j=N.distance_transform_edt(~k,return_indices=True)[1]; c=a[j[0],j[1]].astype(np.uint8)      # viền trắng : lấy màu của phần bên trong
  return Image.fromarray(np.dstack([c,(m*255).astype(np.uint8)])).crop((x[0],y[0],x[-1]+1,y[-1]+1))
if sys.argv[1]=='nhap':
  for q in sys.argv[3:]:
    f,t=q.split('='); tach(Image.open(f'{sys.argv[2]}/{f}.png'),('lan_can' in f and 'dac' not in f) or t=='chua',238 if t=='chua' else 0).save(f'{KHO}/{t}.webp',quality=92,method=6,exact=True); print(t,Image.open(f'{KHO}/{t}.webp').size)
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
# nhà 95, A, D, Lê Thanh Nghị : lan can lặp hai lần cho đúng cỡ con tiện, thanh sắt
B=mo('95_tuong'); D['cg_95_tret']=cat(B,1194,B.height); D['cg_95_2']=cat(B,682,998); D['cg_95_3']=cat(B,438,682); D['cg_95_4']=cat(B,152,438); D['cg_95_dinh']=cat(B,0,152)
r=1400; lc=mo('95_lc'); D['cg_95_lc']=ghep(r,398,(lc,0,0,r//2,130),(lc,r//2,0,r//2,130),(cat(B,998,1194),0,126,r,272))
A=mo('A_tuong'); D['cg_A_tret']=cat(A,1186,A.height); D['cg_A_2']=cat(A,842,1186); D['cg_A_3']=cat(A,522,842); D['cg_A_4']=cat(A,204,522); D['cg_A_dinh']=cat(A,0,204)
lc=mo('A_lc'); D['cg_A_lc']=ghep(r,270,(lc,0,0,r//2,178),(lc,r//2,0,r//2,178),(mo('A_san'),0,176,r,94))
N_=mo('D_tuong'); D['cg_D_tret']=cat(N_,1155,N_.height); D['cg_D_2']=cat(N_,824,1155); D['cg_D_3']=cat(N_,0,824)
# đợt 2 : năm nhà Lê Thanh Nghị, ba nhà cũ phía bắc số 19 Hai Bà Trưng (tầng trệt, các tầng, đỉnh hoặc hộp nhô ra)
from PIL import ImageDraw,ImageFont
PHONG='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
I=mo('113'); I.paste(I.crop((3,1410,52,1455)),(3,1350)); D['cg_113_tret']=cat(I,1095,I.height); D['cg_113_2']=cat(I,508,1050); D['cg_113_3']=cat(I,0,460)   # biển số trên ảnh vẽ sai (111) : xóa, trò chơi tự gắn 113
I=mo('NK'); D['cg_NK_tret']=cat(I,1322,I.height); D['cg_NK_2']=cat(I,935,1268); D['cg_NK_3']=cat(I,555,880); D['cg_NK_4']=cat(I,0,548)
I=mo('91'); d=ImageDraw.Draw(I); d.rectangle((3,948,692,1062),fill=(10,92,66,255)); d.text((347,1005),'GIA DỤNG TỔNG HỢP',font=ImageFont.truetype(PHONG,52),fill=(255,255,255,255),anchor='mm')   # biển trên ảnh có tên thật : thay bằng tên chung
D['cg_91_tret']=cat(I,940,I.height); D['cg_91_2']=cat(I,655,935); D['cg_91_3']=cat(I,322,608); D['cg_91_4']=cat(I,0,315)
I=mo('KD'); D['cg_KD_tret']=cat(I,1255,I.height); D['cg_KD_2']=cat(I,1002,1255); D['cg_KD_3']=cat(I,0,1000)
I=mo('NV'); D['cg_NV_tret']=cat(I,830,I.height); D['cg_NV_2']=cat(I,235,830); D['cg_NV_dinh']=cat(I,0,235)
D['cg_HT40']=mo('HT40'); D['cg_HT42']=mo('HT42'); I=mo('HT41'); D['cg_HT41']=I.crop((1180,0,I.width,I.height))
# cổng chùa Thiên Phúc : ảnh vẽ lại mang tên hư cấu, viết lại tên thật của chùa
C=mo('chua'); d=ImageDraw.Draw(C); nen=tuple(np.median(np.asarray(C.crop((695,285,960,330))).reshape(-1,4),0).astype(int)); d.rectangle((700,278,970,334),fill=nen); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',24); d.text((835,309),'CHÙA THIÊN PHÚC',font=f,fill=(38,34,30,255),anchor='mm'); D['cg_chua']=C
S=4096; T=Image.new('RGBA',(S,8192)); x=y=hang=0; O={}
for t,J in sorted(D.items(),key=lambda e:-e[1].height):
  w,h=J.size
  if x+w+8>S: x=0; y+=hang+8; hang=0
  T.paste(J.resize((w+8,h+8)),(x,y)); T.paste(J,(x+4,y+4)); hang=max(hang,h); a=np.asarray(J).reshape(-1,4); c=a[a[:,3]>128][:,:3].mean(0).astype(int); O[t]=[x+4,y+4,w,h,round(w/h,3),'#%02x%02x%02x'%tuple(c),'',1]; x+=w+8
cao=(y+hang+11)//4*4; T=T.crop((0,0,S,cao)); RA=sys.argv[1]; T.save(RA+'/anh2.webp',quality=86,alpha_quality=90,method=6); print(len(O),'ảnh, cao',cao,os.path.getsize(RA+'/anh2.webp')//1024,'KB')
open(RA+'/anh2.js','w').write('// làm bằng outils/thanh_pho/chatgpt.py : như anh.js, thêm số tờ ảnh ở cuối (1 = anh2.webp)\nexport const CO_ANH2 = [%d, %d];\nexport const ANH2 = {\n%s\n};\n'%(S,cao,'\n'.join(f'  {k}: {json.dumps(v)},' for k,v in O.items())))
if len(sys.argv)>2: B=Image.new('RGBA',T.size,(110,140,200,255)); B.alpha_composite(T); B.convert('RGB').save(sys.argv[2])
