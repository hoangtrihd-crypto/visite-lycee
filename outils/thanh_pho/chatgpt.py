"""Mặt tiền do ChatGPT (ImageGen) vẽ lại theo ảnh đường phố, anh LE để trong Dropbox Jeu_web/anh_chatgpt → v37/nha/anh2.webp, anh2.js (tờ ảnh thứ hai, có chỗ trong suốt).
python3 chatgpt.py <v37/nha/> [xem.png]      ảnh nguồn đã cắt lề nằm sẵn trong tu_lieu_cg/ ; thêm ảnh mới : python3 chatgpt.py nhap <thư mục anh_chatgpt> tên_file=mã …
Mỗi mặt tiền cắt theo tầng ; ghép sẵn mép sàn + lan can thành một tấm cho mặt trước ban công."""
import re,time,multiprocessing,hashlib,sys,os,json,math,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as N
KHO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tu_lieu_cg')
def tach(I,lo=0,nguong=0):   # nền trắng → trong suốt ; lo = 1 : cả các lỗ trắng bên trong (lan can)
  a=np.asarray(I.convert('RGB')).astype(int); w=a.min(-1)>(nguong or (249 if lo else 246)); l,_=N.label(w); n=np.bincount(l.ravel()); b=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1])
  if lo: b|=set(np.where(n>(120 if nguong else 400))[0])
  b.discard(0); m=N.binary_opening(~np.isin(l,list(b)),iterations=1); y=np.where(m.sum(1)>8)[0]; x=np.where(m.sum(0)>8)[0]
  k=N.binary_erosion(m,iterations=2+(nguong>0),border_value=1) if not lo or nguong else N.binary_erosion(m); j=N.distance_transform_edt(~k,return_indices=True)[1]; c=a[j[0],j[1]].astype(np.uint8)      # viền trắng : lấy màu của phần bên trong
  return Image.fromarray(np.dstack([c,(m*255).astype(np.uint8)])).crop((x[0],y[0],x[-1]+1,y[-1]+1))
def nan_thang(J,nguong=.07):   # lan can bị vẽ cong (ban công tròn) : dời từng cột cho tay vịn nằm ngang
  a=np.asarray(J); m=a[...,3]>128; x=np.arange(a.shape[1]); t=np.where(m.any(0),m.argmax(0),0).astype(float); c=np.polyfit(x,t,2); y=np.polyval(c,x); u=x/x[-1]
  g=[y[:len(x)//8].mean(),y[-len(x)//8:].mean()]; vong=(g[0]+g[1])/2-y[len(x)//2]
  if vong<a.shape[0]*nguong or np.abs(N.median_filter(t,61,mode='nearest')-y)[len(x)//30:-len(x)//30].max()>a.shape[0]*.06: return J   # chỉ khi cả dải cong đều
  y=np.clip(np.round(N.gaussian_filter1d(N.median_filter(t,61,mode='nearest'),25)).astype(int),0,None); k=a.shape[0]-int(vong*1.05); r=np.zeros((k,)+a.shape[1:],a.dtype)
  for i in x: h=min(k,a.shape[0]-y[i]); r[:h,i]=a[y[i]:y[i]+h,i]
  print('  kéo thẳng lan can cong',int(vong)); return Image.fromarray(r)
def cat_dai(J):   # gầm ban công GPT vẽ kèm mép trước, mép tường : bỏ dải khác màu ở cạnh trên, cạnh dưới (khung cùng màu cả hai cạnh thì giữ)
  a=np.asarray(J.convert('RGB')).astype(int); h=len(a); r=np.median(a,1); g=np.median(r[h*35//100:h*65//100],0); x=np.where(np.abs(r-g).max(1)>40)[0]
  t=max([y+3 for y in x if y<h*.3],default=0); b=min([y-2 for y in x if y>h*.7],default=h)
  if t and b<h and np.abs(np.median(r[:t],0)-np.median(r[b:],0)).max()<25: return J
  return J.crop((0,t,J.width,b))
def ban_cong(f,t):   # tờ ban công ba phần xếp dọc (lan can, viền sàn, gầm) → t_lc, t_vien, t_gam
  I=Image.open(f).convert('RGB'); m=np.asarray(I).min(-1)<246; r=N.binary_closing(m.mean(1)>.004,iterations=6); B=[q[0] for q in N.find_objects(N.label(r)[0]) if q[0].stop-q[0].start>14]
  if len(B)!=3: print('!!',t,'có',len(B),'phần :',[(q.start,q.stop) for q in B]); return
  for q,d in zip(B,('_lc','_vien','_gam')):
    x=np.where(m[q].mean(0)>.05)[0]; J=I.crop((x[0],q.start,x[-1]+1,q.stop))
    if d=='_lc': K=Image.new('RGB',(J.width+40,J.height+40),'white'); K.paste(J,(20,20)); c=np.asarray(J).min(-1); J=nan_thang(tach(K,1,225 if np.median(c[c<235])<150 else 0))   # lan can sẫm màu : bỏ sạch viền trắng
    elif d=='_vien': K=Image.new('RGB',(J.width+40,J.height+40),'white'); K.paste(J,(20,20)); K=tach(K); Q=nan_thang(K,.15); J=Q if Q is not K else J   # viền sàn cong : kéo thẳng
    elif d=='_gam':   # gầm hay bị vẽ hình thang : kéo bốn góc về hình chữ nhật, rồi bỏ mép
      c=np.asarray(J).min(-1)<246; h=J.height; y0,y1=round(h*.12),round(h*.88); g=[(lambda x:(x[0],x[-1]))(np.where(c[y])[0]) for y in (y0,y1)]
      t0,t1=[[g[0][i]+(g[1][i]-g[0][i])*(y-y0)/(y1-y0) for i in (0,1)] for y in (h*.04,h*.96)]
      e=J.width*.012; J=J.transform((J.width,round(h*.92)),Image.QUAD,(t0[0]+e,h*.04,t1[0]+e,h*.96,t1[1]-e,h*.96,t0[1]-e,h*.04),Image.BICUBIC); J=cat_dai(J)
    J.convert('RGBA').save(f'{KHO}/{t}{d}.webp',quality=92,method=6,exact=True); print(t+d,J.size)
if sys.argv[1]=='nhap':
  for q in sys.argv[3:]:
    f,t=q.split('=')
    if '_ban_cong' in f and 'dac' not in f: ban_cong(f'{sys.argv[2]}/{f}.png',t); continue
    A=Image.open(f'{sys.argv[2]}/{f}.png').convert('RGBA'); J=Image.new('RGBA',A.size,'white'); J.alpha_composite(A); tach(J,('lan_can' in f and 'dac' not in f) or t=='chua',238 if t=='chua' else 0).save(f'{KHO}/{t}.webp',quality=92,method=6,exact=True); print(t,Image.open(f'{KHO}/{t}.webp').size)
  sys.exit()
def mo(t):   # « tên@x0,y0,x1,y1 » : chỉ lấy một mảnh của tấm ảnh có nhiều mảnh
  t,_,o=t.partition('@'); I=Image.open(f'{KHO}/{t}.webp').convert('RGBA')
  if t.endswith('_tuong'):
    for x0,x1,y0,y1 in globals().get('NHA',{}).get(t[:-6],{}).get('keo',()): h=min(y1-y0,y0); I.paste(I.crop((x0,y0-h,x1,y0)).transpose(Image.FLIP_TOP_BOTTOM).resize((x1-x0,y1-y0),Image.LANCZOS),(x0,y0))   # dòng R của khoi_noi : xoá lan can vẽ phẳng
  return I.crop(tuple(map(int,o.split(',')))) if o else I
# đèn vẽ trong ảnh gầm : xoá khỏi ảnh (doi_den), nha.js dựng khối. Mã gầm : [kiểu o tròn / v hộp, x, y (phần bề rộng, bề sâu), cạnh m, màu vành, màu kính]
DEN={'LE11':[('v',.5,.5,.3)],'LE16':[('o',.49,.53,.36)],'LE17':[('v',.29,.56,.2),('v',.708,.56,.2)],'LE18':[('o',.503,.61,.32)],'LE19':[('o',.503,.61,.32)],'LE20':[('o',.5,.57,.52)],'LE27':[('o',x,.53,.2) for x in (.18,.5,.82)],
 'LW03':[('v',.5,.4,.2)],'LW04':[('o',x,.53,.2) for x in (.17,.5,.83)],'LW12':[('v',.285,.68,.24),('v',.708,.68,.24),('o',.496,.47,.3)],'LW13':[('o',.5,.48,.3)],'LW15':[('o',.5,.53,.34)],'LW19':[('o',.5,.5,.28)],'LW20':[('o',.5,.5,.34)],'LW21':[('o',.5,.56,.18)],'LW22':[('o',.5,.5,.18)],
 'LW23':[('v',.5,.42,.26)],'LW24':[('o',.5,.56,.3)],'LW28':[('o',.5,.5,.26)],'LW29':[('o',.5,.52,.4)],'LW31':[('o',.5,.42,.24)],'LW32':[('o',x,.57,.22) for x in (.178,.5,.835)],'LW33':[('o',.5,.53,.26)],'LW40':[('o',.5,.53,.34)],'LW51':[('o',.5,.51,.28)],'LW62':[('o',.5,.48,.28)],'LW67':[('o',.505,.5,.38)],
 'LW74':[('v',.5,.53,.36)],'LW78':[('o',.5,.53,.38)],'LW82':[('o',.5,.6,.28)],
 'DE001':[('o',.5,.55,.3)],'DE004':[('o',.5,.12,.22),('o',.5,.93,.22)],'DE005':[('o',.19,.45,.28),('o',.81,.45,.28)],'DE006':[('o',.5,.53,.32)],'DE008':[('o',.245,.57,.28),('o',.74,.57,.28)],'DE009':[('o',.25,.5,.28),('o',.745,.5,.28)],'DE010':[('o',.24,.55,.28),('o',.75,.55,.28)],'DE011':[('o',.24,.52,.24),('o',.75,.52,.24)],'DE012':[('o',.5,.5,.32)],'DE013':[('o',.495,.45,.26)],'DE015':[('v',.495,.48,.28)],'DE017':[('o',.497,.57,.4)],'DE019':[('o',.835,.55,.26)],'DE020':[('o',.22,.53,.28),('o',.775,.53,.28)],'DE021':[('o',.497,.57,.3)],'DE025':[('o',.5,.5,.15)],'DE032':[('o',.5,.5,.2)],'DE044':[('o',.5,.53,.3)],'DE055':[('o',.5,.5,.28)],'DE066':[('o',.497,.55,.3)],'DE071':[('o',.505,.47,.3)],'DE074':[('o',.18,.4,.18),('o',.5,.4,.18),('o',.825,.4,.18)],'DE078':[('o',.5,.5,.2)],'DE095':[('o',.497,.55,.3)]}
def doi_den(I,t):   # trả về (ảnh gầm đã xoá đèn, danh sách đèn cho nha.js)
  L=DEN.get(t.removesuffix('_gam'),[]); W,H=I.size; O=[]; I=I.copy()
  for k,x,y,c in L:
    r=lambda q:'#%02x%02x%02x'%tuple(np.asarray(I.convert('RGB').crop(q)).reshape(-1,3).mean(0).astype(int)); X,Y=x*W,y*H; a=c/4*W*.5; e=H*(.34 if c>.25 else .25)
    kinh=r((round(X-a*.3),round(Y-e*.15),round(X+a*.3)+1,round(Y+e*.15)+1)); vanh=r((round(X-a*.8),round(Y-e*.5),round(X-a*.55)+1,round(Y+e*.5)+1)); O.append([k,round(x,3),round(y,3),c,vanh,'#%02x%02x%02x'%tuple(round(int(kinh[j:j+2],16)*.55+248*.45) for j in (1,3,5))])   # kính sáng hơn vành
    m=(round(X-a*1.7),max(0,round(Y-e*1.35)),round(X+a*1.7),min(H,round(Y+e*1.35))); w,h=m[2]-m[0],m[3]-m[1]; M=Image.new('L',(w,h),0); M.paste(255,(round(w*.12),round(h*.1),round(w*.88),round(h*.9))); M=M.filter(ImageFilter.GaussianBlur(w*.045))
    I.paste(I.crop((m[0]-round(w*1.15),m[1],m[0]-round(w*1.15)+w,m[3])),m[:2],M)
  return I,O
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
# từ đợt 3 : mỗi nhà một dòng trong cg_nha.py ; ảnh thu về DPM điểm một mét, xếp vào các tờ anh3.webp, anh4.webp… (mỗi tờ tối đa 4096 × 4096)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from cg_nha import NHA,TOA
DPM=110; E={}; MAU={}
def soi(I):   # lan can nền trắng : bỏ các vệt trắng sót lại sát chỗ trong suốt (thanh sẫm màu)
  a=np.asarray(I).copy(); m=a[:,:,3]>128; t=a[:,:,:3].min(-1)>205; h,w=m.shape
  for _ in range(14): m&=~(t&N.binary_dilation(~m)&(np.arange(w)>w*.03)&(np.arange(w)<w*.97)&(np.arange(h)[:,None]<h*.84))
  a[:,:,3]=m*255; return Image.fromarray(a)
KINH_TRONG={'TNH_lc':150,'TSD_lc':150,'TTK_lc':232,'C24A_lc':238,'M77_lc':200,'Q40_lc':185,'M32_lc':205,'N02_lc':205,'N08_lc':185,'KS48_lc':200,'A6A_lc':205,'A86_lc':200,'A96_lc':185,'AHT60_lc':200}   # lan can kính : bỏ mặt kính, giữ tay vịn, trụ, kẹp ; TTK : lỗ trắng nhỏ giữa hoa sắt
def soi_kinh(I,n): a=np.asarray(I).copy(); a[:,:,3]=np.where(a[:,:,:3].min(-1)>n,0,a[:,:,3]); return Image.fromarray(a)
from sua_chu import sua_chu
def hang(H,i): n=len(H['cao']); c=H['cat']; return H['hang'][i] if 'hang' in H else (c[n-i],c[n-i+1])   # hàng điểm ảnh [trên, dưới] của tầng i (0 = trệt) ; hang : ghi riêng từng tầng khi ảnh thiếu hoặc thừa tầng
def ban_do(J,W,m,P):   # hàng điểm ảnh của một tầng → hàng trên tấm dán cao m mét. Ảnh vẽ sai tỉ lệ trên 12 % : giữ cỡ cửa, biển, chỉ co hoặc giãn các dải tường trơn ; hết tường trơn mới kéo cả tấm
  h=J.height; r=m*P/(h*W/J.width); u=np.full(h,1.)
  if not .88<=r<=1.12:
    a=np.asarray(J.convert('L').resize((160,h),Image.BOX)).astype(float); e=np.abs(np.diff(a,axis=1)).mean(1)+np.abs(np.diff(a,axis=0,prepend=a[:1])).mean(1); t=N.uniform_filter1d(e,max(3,h//150))<2.6
    t=N.binary_opening(t,iterations=max(2,h//120)); p=t.sum(); q=(1.06 if r>1 else .94)   # q : phần còn lại được kéo nhẹ
    if p: v=float(np.clip((r*h-(h-p)*q)/p,.3,2.6)); u[t]=v; u[~t]=max(.1,(r*h-p*v)/max(1,h-p))
  y=np.concatenate([[0],np.cumsum(u)]); return y/y[-1]
def keo(J,W,Y,cao):   # dán theo ban_do : từng dải co giãn đều một
  h=J.height; d=np.diff(Y); c=[0]+[i for i in range(1,h) if abs(d[i]-d[i-1])>1e-9]+[h]; T=Image.new('RGBA',(W,cao))
  for a,b in zip(c,c[1:]):
    y0,y1=round(Y[a]*cao),round(Y[b]*cao)
    if y1>y0: T.paste(J.resize((W,y1-y0),Image.LANCZOS,box=(0,a,J.width,b)),(0,y0))
  return T
def tach_bien(ma,H,I,GOC,BD):   # biển, bạt vẽ trên ảnh : cắt ra thành tấm riêng để dựng khối, chỗ cũ trên tường tô màu tường (có ảnh nhà trống _trong thì dùng ảnh đó)
  BB={}; c=H['cat']; cao=H['cao']; n=len(cao); P=1.4*H.get('dpm',DPM); W=I.width; x0=H.get('cat_x',(0,))[0]; k='cg_'+ma
  def z(y):   # hàng điểm ảnh → độ cao trên nền nhà (m)
    q=0
    for i in range(n):
      b,a=hang(H,i)
      if y>=b or i==n-1: Y=BD[i]; return q+((1-float(np.interp(y-b,np.arange(len(Y)),Y)))*cao[i] if b<=y<=a else (a-y)/(a-b)*cao[i])
      q+=cao[i]
  sx=lambda x:round((x-x0)/W*H['rong'],3); tb=lambda J:'#%02x%02x%02x'%tuple(np.median(np.asarray(J.convert('RGB')).reshape(-1,3),0).astype(int))
  def luu(t,J,w,h): E[t]=J.resize((max(8,round(w*P)),max(8,round(h*P))),Image.LANCZOS)
  trong=os.path.exists(f'{KHO}/{ma}_trong.webp'); xoa=[]   # _trong : cùng nhà, không mái bạt ; chỉ lấy phần nằm sau biển, bạt (chỗ khác giữ ảnh có đủ đồ thật)
  for i,B in enumerate(H.get('bien',[])):   # (x0,y0,x1,y1, cách tường, dày[, (x0,y0,x1,y1) chỗ đặt])
    q=B[6] if len(B)>6 else B[:4]; J=GOC.crop(B[:4]); s=[sx(q[0]),sx(q[2])]; h=[round(z(q[3]),3),round(z(q[1]),3)]; luu(f'{k}_b{i}',J,s[1]-s[0],h[1]-h[0]); BB.setdefault('bia',[]).append({'a':f'{k}_b{i}','s':s,'z':h,'o':B[4],'d':B[5],'m':tb(J)}); xoa.append((B[:4],1))
  for i,M in enumerate(H.get('bat',[])):   # (x0,y0,x1,y1, hàng gãy giữa mặt mái và diềm, nhô ra)
    a,y0,b,y1,yv,ra=M; s=[sx(a),sx(b)]; g=round((b-a)*.035); J=GOC.crop((a+g,y0,b-g,yv)); z1=z(y0); sut=max(z1-z(yv),ra*.35); t={'a':f'{k}_m{i}','s':s,'z':round(z1,3),'sut':round(sut,3),'ra':ra,'m':tb(J)}; luu(t['a'],J,s[1]-s[0],math.hypot(sut,ra))
    if y1-yv>6: t['r']=f'{k}_r{i}'; t['h']=round(z(yv)-z(y1),3); luu(t['r'],GOC.crop((a+4,yv,b-4,y1)),s[1]-s[0],t['h'])
    BB.setdefault('bam',[]).append(t); xoa.append(((a,y0,b,y1),.62))
  xoa+=[(o,1) for o in H.get('xoa',[])]
  if xoa:
    a=np.asarray(I).copy(); mau=np.array([int(H['mau'][j:j+2],16) for j in(1,3,5)]); r=np.random.default_rng(5); T=np.asarray(mo(ma+'_trong').resize(GOC.size,Image.LANCZOS)) if trong else None
    for (u,y0,v,y1),sang in xoa:
      e,f=max(0,u-x0),min(W,v-x0)
      if f<=e: continue
      if trong: a[y0:y1,e:f]=T[y0:y1,e+x0:f+x0]
      else: a[y0:y1,e:f,:3]=np.clip(mau*sang+r.normal(0,3,(y1-y0,f-e,1)),0,255)
      a[y0:y1,e:f,3]=255
    I=Image.fromarray(a)
  if BB: BB['bw']=H['rong']
  return I,BB
from khoi_noi.noi_pnl import NOI
for H in NHA.values():
  if 'rong' in H and H['rong']*H.get('dpm',DPM)>4000: H['dpm']=int(4000/H['rong'])   # nhà rất rộng : một tờ chỉ rộng 4096 điểm
from khoi_noi import phan_tram as PT; PT.ap(NHA,NOI,KHO)   # Trần Phú, Thanh Niên bắc, Tuệ Tĩnh : lồi lõm, mái che, ban công, cửa 2,2 đến 3 m
from khoi_noi import dinh_that; dinh_that.ap(NHA,mo)   # bỏ tường thừa trên đỉnh, dựng đỉnh theo đúng hình
def noi(ma,H,I,GOC,BD):   # độ nổi của mặt tiền (khoi_noi/noi_pnl.py) : ô điểm ảnh -> [s0, s1 (phần bề ngang), z0, z1 (m), sâu, màu thành, màu tường quanh, kiểu, chỗ gắn] cho noiTang trong nha.js
  xe,ds=NOI[ma]; c=H['cat']; cao=H['cao']; n=len(cao); W=I.width; ox=H.get('cat_x',(0,))[0]; Z=sum(cao); a=np.asarray(GOC.convert('RGB')).astype(float); h,w=a.shape[:2]; dinh=hang(H,n-1)[0]; R=[]
  gx=np.abs(np.diff(a,axis=1,prepend=a[:,:1])).sum(-1); gy=np.abs(np.diff(a,axis=0,prepend=a[:1])).sum(-1)
  def z(y):
    if y<dinh: return Z+(dinh-y)/max(1,dinh-c[0])*H['dinh']
    q=0
    for i in range(n):
      b,e=hang(H,i)
      if y>=b or i==n-1: Y=BD[i]; return q+(1-float(np.interp(min(y,e)-b,np.arange(len(Y)),Y)))*cao[i]
      q+=cao[i]
  def bat(g,v,lon):   # kéo mép ô về đường nét gần nhất trên ảnh
    if v<=5: return 0
    if v>=lon-5: return lon
    r=9; k=np.arange(max(1,v-r),min(lon,v+r+1)); p=g[k]*np.exp(-((k-v)/7.)**2); j=int(k[p.argmax()]); return j if g[j]>14 else v
  mau=lambda q:'#%02x%02x%02x'%tuple(np.median(q.reshape(-1,3),0).astype(int)) if q.size else H['mau']
  for d,kieu,vom,x0,x1,y0,y1,dn in ds:
    x0,x1,y0,y1=x0,min(x1,w),max(y0,c[0]),min(y1,h)
    if y1<=y0+3: continue   # nằm trên mép cắt của ảnh
    u=x0,x1,y0,y1
    if '!' not in kieu: X=gx[y0:y1].mean(0); Y=gy[:,x0:x1].mean(1); x0,x1,y0,y1=max(ox,bat(X,x0,w)),min(ox+W,bat(X,x1,w)),max(c[0],bat(Y,y0,h)),bat(Y,y1,h)
    if x1-x0<(u[1]-u[0])*.5: x0,x1=u[:2]
    if y1-y0<(u[3]-u[2])*.5: y0,y1=u[2:]
    kieu=kieu.replace('!',''); x0,x1=max(ox,x0),min(ox+W,x1); y1=hang(H,0)[1] if y1>=hang(H,0)[1]-14 else y1; k=5
    if 'lcm' in H and y0<dinh: y0=dinh
    if x1-x0<3 or y1-y0<3: print('  !! ô nổi quá nhỏ',ma,x0,x1,y0,y1); continue
    trong=mau(a[y0:y1,x0:x1] if d>0 else np.concatenate([a[y0:y1,x0:x0+k].reshape(-1,3),a[y0:y1,x1-k:x1].reshape(-1,3)])); ngoai=mau(np.concatenate([a[y0:y1,max(0,x0-9):max(0,x0-2)].reshape(-1,3),a[y0:y1,x1+2:x1+9].reshape(-1,3),a[max(0,y0-9):max(0,y0-2),x0:x1].reshape(-1,3)]))
    s=[round((x0-ox)/W,4),round((x1-ox)/W,4)]; O=lambda u,v,*q:R.append([*s,round(z(v),3),round(z(u),3),d,trong,ngoai,*q]) if z(u)-z(v)>.08 else None
    if 'v' in kieu: O(y0+vom,y1); O(y0,y0+vom,'v',dn)
    elif kieu: O(y0,y1,kieu,dn)
    elif y0<dinh<y1: O(dinh,y1); O(y0,dinh)
    else: O(y0,y1)
  return {'noi':R,**({'xe':xe} if xe else {})}
CHU_TUONG={'TQT','TBNB','TNDU','TRG','TKG','TDD','TKXL','TQU','TSP','P14','P6','C19','C8','B8','B46','B32A','B10A','THAN'}   # chữ sửa nằm ngay trên tường (không trong ô « bien ») : sửa cả ảnh tường
if sys.argv[1]=='noi':   # python3 chatgpt.py noi <v37/nha/> : chỉ tính lại độ nổi (noi_pnl.py), ghi thẳng vào mau_cg.js, không dựng lại các tờ ảnh (rồi chạy quy_hoach.mjs)
  def lam(ma):
    H=NHA[ma]; GOC=mo(ma+'_tuong'); I=GOC.crop((H['cat_x'][0],0,H['cat_x'][1],GOC.height)) if 'cat_x' in H else GOC; g=Image.new('RGBA',I.size,H['mau']); g.alpha_composite(I); W=round(H['rong']*H.get('dpm',DPM))
    return ma,noi(ma,H,I,GOC,PT.cua(H,[ban_do(cat(g,*hang(H,i)),W,H['cao'][i],H.get('dpm',DPM)) for i in range(len(H['cao']))]))
  with multiprocessing.get_context('fork').Pool() as p: Q=dict(p.map(lam,NOI))
  f=sys.argv[2]+'/mau_cg.js'; L=open(f).read().split('\n')
  for i,l in enumerate(L):
    ma=l.strip().split(':')[0][3:]
    if ma in Q: v=json.loads(l.strip().split(': ',1)[1].rstrip(',')); v[1]={k:e for k,e in v[1].items() if k not in('noi','xe')}|Q[ma]; L[i]=f'  cg_{ma}: {json.dumps(v,ensure_ascii=False)},'
  open(f,'w').write('\n'.join(L)); print('độ nổi :',len(Q),'nhà'); sys.exit()
for ma,H in NHA.items():
  I=mo(ma+'_tuong'); I=sua_chu(ma,I) if ma in CHU_TUONG else I
  if 'cat_x' in H: I=I.crop((H['cat_x'][0],0,H['cat_x'][1],I.height))
  GOC=sua_chu(ma,mo(ma+'_tuong')); P=H.get('dpm',DPM); W=round(H['rong']*P); c=H['cat']; n=len(H['cao']); g=Image.new('RGBA',I.size,H['mau']); g.alpha_composite(GOC.crop((H.get('cat_x',(0,))[0],0,H.get('cat_x',(0,0))[0]+I.width,I.height))); BD=PT.cua(H,[ban_do(cat(g,*hang(H,i)),W,H['cao'][i],P) for i in range(n)]); I,BB=tach_bien(ma,H,I,GOC,BD); k='cg_'+ma; tam=lambda y0,y1,m,J=I:cat(J,y0,y1).resize((W,round(m*P)),Image.LANCZOS)
  if 'lcm' in H: f,hl,g,hd=H['lcm']; E[k+'_dinh']=ghep(W,round((hl+hd)*DPM),(mo(f),0,0,W,round(hl*DPM)),(mo(g),0,round(hl*DPM)-2,W,round(hd*DPM)))   # lan can trên sân thượng
  elif H['dinh']: E[k+'_dinh']=tam(c[0],c[1],H['dinh'])
  if 'mai_y' in H: H['t1']['mai']['z']=round(PT.cao_do(H,BD,H['mai_y']),2)
  l=[]; nen=Image.new('RGBA',I.size,H['mau']); nen.alpha_composite(I)   # thân nhà : chỗ trong suốt lấy màu tường
  for i in range(n):
    ten=k+('_%d'%(i+1) if i else '_tret'); E[ten]=keo(cat(nen,*hang(H,i)),W,BD[i],round(H['cao'][i]*P))
    if not i: continue
    B=H['l'][i-1]; t={'k':'tuong','anh':ten}
    if B: t.update(ra=B['ra'],vien=['son',B['vien']])
    if B and 'rem' in B: t['rem']=B['rem']
    if B and B.get('hop'): t={'k':'tuong','cua':{'k':'khong'},'ra':B['ra'],'vien':['son',B['vien']],'lca':{'a':ten,'z':0,'cao':H['cao'][i]+.05,'san':H['cao'][i]}}
    elif B:
      f,lap,hl=B['lc']; d=B.get('dac'); hd=d[3] if d else .02; s=B.get('s'); w=round(W*((s[1]-s[0]) if s else 1)); L=mo(f); L=soi(L) if f.split('@')[0] in ('Q18_lc','Q10_lc','Q24_lc','Q26_lc','Q27_lc','Q34_lc','Q11_lc','Q48_lc','P5_lc','C27_lc','C11A_lc','C18_lc','C30_lc','C21_lc','N37_lc','K29_lc','K19_lc','K65_lc','N12_lc','N18_lc','KS06_lc','KS18_lc','KS20_lc','KS34_lc','LW04_lc') or f[0]=='A' and f[:4] not in('A6A_','A86_','A96_') else L; L=soi_kinh(L,KINH_TRONG[f.split('@')[0]]) if f.split('@')[0] in KINH_TRONG else L; t1=f'{k}_lc{f}{hd}'
      for t0,q in E.items():
        if t0.startswith(k+'_lc') and MAU.get(t0)==t1: break
      else:
        t0=f'{k}_lc{i+1}'; ds=[(L,round(j*w/lap),0,round(w/lap),round(hl*DPM))for j in range(lap)]
        if d: J=mo(d[0]); ds.append((J.crop((round(J.width*.02),d[1],round(J.width*.98),d[2])),0,round(hl*DPM)-2,w,round(hd*DPM)))
        E[t0]=ghep(w,round((hl+hd)*DPM),*ds); MAU[t0]=t1
      t['lca']={'a':t0,'z':-hd,'cao':round(hl+hd,2),**({'s':s} if s else {}),**({'song':B['song']} if 'song' in B else {}),**B.get('day',{})}
      if 'gam' in B: t['lca']['g']=f"cg_{B['gam']}"; G,den=doi_den(mo(B['gam']),B['gam']); t['lca'].update({'den':den} if den else {}); E.setdefault(t['lca']['g'],G.resize((w,round(B['ra']*DPM)),Image.LANCZOS))   # gầm ban công
    l.append(t)
  for t0,(rm,cm) in H.get('roi',{}).items(): E['cg_'+t0]=mo(t0).resize((round(rm*P),round(cm*P)),Image.LANCZOS)   # tấm rời cho phần dựng thêm (them) : tên ảnh -> (rộng, cao) m
  HA={}
  for ben,(f,rm,cm,lat) in H.get('hong',{}).items():   # mặt hông : (ảnh, bề ngang m, cao m, lật)
    E.setdefault('cg_'+f,mo(f+'_tuong').resize((round(rm*P),round(cm*P)),Image.LANCZOS)); HA[ben]={'a':'cg_'+f,'z':H['hong_z'],'lat':lat}
  MAU[k]=[H['ten']+{'T':', Trần Hưng Đạo','P':', Phạm Sư Mệnh','C':', Chợ Con','B':', Bắc Sơn','H':', Phạm Hồng Thái','M':', Hồ Chí Minh','N':', Nguyễn Văn Tố','K':', Canh Nông','A':', Hai Bà Trưng','L':', Phạm Ngũ Lão','D':', Bạch Đằng','S':', Ngã Sáu','U':', Nguyễn Du','X':', Xuân Đài','Y':', Thống Nhất','E':', Hồ Chí Minh phía tây'}.get(ma[0],', Quang Trung')+' (ảnh ChatGPT)',{'t':n,'w':H['rong'],'cao':H['cao'],'mau':H['mau'],'cu':H['cu'],**({'lieu':H['lieu']} if 'lieu' in H else {}),**({'hong':H['mau_hong']} if 'mau_hong' in H else {}),**({'hongAnh':HA} if HA else {}),**(noi(ma,H,I,GOC,BD) if ma in NOI else {}),**({'them':H['them']} if 'them' in H else {}),'t1':{'anh':k+'_tret',**H.get('t1',{})},**BB,'l':l,'mai':{'k':'bang','vien':H['mau'],**({'cao':H['gm']} if 'gm' in H else {}),**({'anh':{'a':k+'_dinh','ra':H.get('tho',[0])[0],'chan':H['chan'],**({'bo':H['bo']} if 'bo' in H else {}),**({'sau':H['sau']} if 'sau' in H else {}),**({'xuong':H['tho'][1]} if 'tho' in H else {})}} if H['dinh'] else {})}}]
for t in TOA: E['cg_'+t]=mo(t)   # tấm bề mặt của công trình lớn (v37/cong_trinh/*.js), giữ nguyên cỡ
S=4096; RA=sys.argv[1]; O={}; TO=[]
VIEC=[]
def nen(J,f,so):
  J.save(f'{RA}/{f}',quality=86,alpha_quality=90,method=6); J.resize((S//8,J.height//8),Image.BOX).save(f'{RA}/{f[:-5]}_nho.webp',quality=80,method=6); print(f,J.size,os.path.getsize(f'{RA}/{f}')//1024,'KB',flush=True)
  if len(sys.argv)>2: B=Image.new('RGBA',J.size,(110,140,200,255)); B.alpha_composite(J); B.convert('RGB').save(sys.argv[2].replace('.jpg',f'{so+1}.jpg'))
def xep(D,cao_max,nhom=lambda t:0):   # xếp các ảnh vào tờ, theo phố (nhom) rồi từ cao xuống thấp ; hết chỗ thì mở tờ mới. Mỗi tờ kèm bản _nho (1/8) cho nhìn xa
  T=Image.new('RGBA',(S,cao_max)); x=y=hang=0
  def ghi():
    cao=(y+hang+11)//4*4; so=len(TO)+1; J=T.crop((0,0,S,min(cao,cao_max))); f=f'anh{so+1}.webp'; TO.append([f,S,J.height])
    while sum(p.is_alive() for p in VIEC)>=os.cpu_count(): time.sleep(.1)
    VIEC.append(multiprocessing.get_context('fork').Process(target=nen,args=(J,f,so))); VIEC[-1].start()   # nén webp rất chậm : mỗi tờ một tiến trình riêng
  for t,J in sorted(D.items(),key=lambda e:(nhom(e[0]),-e[1].height)):
    w,h=J.size
    if x+w+8>S: x=0; y+=hang+8; hang=0
    if y+h+8>cao_max: ghi(); T=Image.new('RGBA',(S,cao_max)); x=y=hang=0
    T.paste(J.resize((w+8,h+8)),(x,y)); T.paste(J,(x+4,y+4)); hang=max(hang,h); a=np.asarray(J).reshape(-1,4); c=a[a[:,3]>128][:,:3].mean(0).astype(int); O[t]=[x+4,y+4,w,h,round(w/h,3),'#%02x%02x%02x'%tuple(c),'',len(TO)+1]; x+=w+8
  ghi()
# Xếp giữ chỗ (1/1/2027) : người chơi chỉ tải lại tệp đã đổi (sw.js), nên ảnh cũ nằm yên trong tờ cũ, chỉ nén lại tờ có ảnh đổi ; ảnh mới hoặc đổi cỡ vào
# chỗ trống của các tờ đó, tờ cuối, rồi tờ mới. to_anh.json giữ mã điểm ảnh của từng ảnh lần trước. GON=1 python3 chatgpt.py … : xếp lại gọn từ đầu (người chơi phải tải lại hết).
SO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'to_anh.json'); mau_tb=lambda J:(lambda a:'#%02x%02x%02x'%tuple(a[a[:,3]>128][:,:3].mean(0).astype(int)))(np.asarray(J).reshape(-1,4))
ma_anh=lambda J:hashlib.md5(repr(J.size).encode()+J.convert('RGBA').tobytes()).hexdigest()[:12]; MA={t:ma_anh(J) for t,J in {**D,**E}.items()}
def xep_giu(A,nhom):
  js=open(RA+'/anh2.js').read(); cu={m[1]:json.loads(m[2]) for m in re.finditer(r'^  (\w+): (\[.*\]),$',js,re.M)}; to=json.loads(re.search(r'TO_ANH2 = (.*);',js)[1]); truoc=json.load(open(SO))
  for f,w,h in to: TO.append([f.split('?')[0],w,h])
  trong={i:[(0,h,S,S-h)] if h<S else [] for i,(_,_,h) in enumerate(TO,1)}; ban=set(); them=[]   # trong : ô trống (x, y, rộng, cao) của từng tờ
  for t,q in cu.items():
    J=A.get(t)
    if J and J.size==(q[2],q[3]): O[t]=q if truoc.get(t)==MA[t] else q[:5]+[mau_tb(J)]+q[6:]; ban|=set() if truoc.get(t)==MA[t] else {q[7]}
    else: trong[q[7]].append((q[0]-4,q[1]-4,q[2]+8,q[3]+8))
  for t,J in sorted(((t,J) for t,J in A.items() if t not in O),key=lambda e:(nhom(e[0]),-e[1].height)):
    w,h=J.size; W,H=w+8,h+8; chon=None
    for i in sorted(ban|{len(TO)}):   # chỉ tờ đằng nào cũng phải tải lại, và tờ cuối
      v=[r for r in trong[i] if r[2]>=W and r[3]>=H]
      if v: chon=i,min(v,key=lambda r:(r[3]-H,r[2]-W)); break
    if not chon:
      if W>S or H>S: sys.exit(f'ảnh quá to cho một tờ : {t} {J.size}')
      TO.append([f'anh{len(TO)+2}.webp',S,0]); chon=len(TO),(0,0,S,S); trong[len(TO)]=[chon[1]]
    i,r=chon; x,y,a,b=r; trong[i].remove(r); trong[i]+=[q for q in ((x+W,y,a-W,H),(x,y+H,a,b-H)) if q[2]>8 and q[3]>8]; ban.add(i); them.append(t)
    TO[i-1][2]=max(TO[i-1][2],min(S,(y+H+3)//4*4)); O[t]=[x+4,y+4,w,h,round(w/h,3),mau_tb(J),'',i]
  for i in sorted(ban):
    T=Image.new('RGBA',(S,TO[i-1][2]))
    for t,q in O.items():
      if q[7]==i: J=A[t]; T.paste(J.resize((q[2]+8,q[3]+8)),(q[0]-4,q[1]-4)); T.paste(J,(q[0],q[1]))
    while sum(p.is_alive() for p in VIEC)>=os.cpu_count(): time.sleep(.1)
    VIEC.append(multiprocessing.get_context('fork').Process(target=nen,args=(T,TO[i-1][0],i-1))); VIEC[-1].start()
  phi=1-sum((q[2]+8)*(q[3]+8) for q in O.values())/sum(w*h for _,w,h in TO); print(f'giữ chỗ : {len(ban)} / {len(TO)} tờ phải nén lại, {len(them)} ảnh mới hoặc đổi cỡ, bỏ trống {phi:.0%}'+(' — nên xếp lại gọn (GON=1) vào một lần cập nhật lớn' if phi>.3 else ''))
NHOM=lambda t:{'N':'ZN','K':'ZK','A':'ZZ','L':'ZZL','D':'ZZM','E':'ZZN','U':'ZZP','X':'ZZQ'}.get(t[3],t[3])
if os.path.exists(SO) and os.path.exists(RA+'/anh2.js') and not os.environ.get('GON'): xep_giu({**D,**E},NHOM)
else: xep(D,8192); xep(E,4096,NHOM)   # phố thêm sau xếp vào tờ cuối, các tờ cũ giữ nguyên
for p in VIEC:
  p.join()
  if p.exitcode: sys.exit('nén ảnh hỏng')
js=lambda o:json.dumps(o,ensure_ascii=False)
open(RA+'/anh2.js','w').write('// làm bằng outils/thanh_pho/chatgpt.py : như anh.js, thêm số tờ ảnh ở cuối (1 = TO_ANH2[0]) ; TO_ANH2 : [file?v=mã nội dung (trình duyệt không lấy nhầm tờ cũ), rộng, cao]\nexport const TO_ANH2 = %s;\nexport const ANH2 = {\n%s\n};\n'%(js([[f"{f}?v={hashlib.md5(open(RA+'/'+f,'rb').read()).hexdigest()[:8]}",w,h] for f,w,h in TO]),'\n'.join(f'  {k}: {js(v)},' for k,v in O.items())))
open(RA+'/mau_cg.js','w').write('// làm bằng outils/thanh_pho/chatgpt.py từ cg_nha.py : mẫu nhà theo ảnh ChatGPT\nexport const MAU_CG = {\n%s\n};\n'%'\n'.join(f'  {k}: {js(v)},' for k,v in MAU.items() if isinstance(v,list)))
json.dump(MA,open(SO,'w'),indent=0,sort_keys=True)
