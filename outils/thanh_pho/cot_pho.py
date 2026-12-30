"""Cột đèn, cột điện, tủ, biển báo, bồn cây và dây điện từng phố, đọc trên ảnh khảo sát 25/12/2026 (không phải tự rải).
python3 cot_pho.py <v37/tp/> <thư mục bảng>  →  tp/cot.json (v37/cot.js đọc), bang_cot.csv
Quang Trung : chân cột tính từ điểm ảnh (mắt máy ảnh cao 2,5 m, ngẩng 14°), sai khoảng 1 m. Trần Hưng Đạo : thd_do.json. Hai Bà Trưng : đo dọc phố, sai khoảng 1 m. Dây : nối các cột thấy có dây ; số sợi và độ võng áng chừng."""
import sys,json,math,csv,os,re
import numpy as np
from shapely.geometry import LineString,Point
TP,RA=sys.argv[1:3]; G=os.path.dirname(os.path.abspath(__file__)); M=39.37
K=4353300.;kx=K*math.cos(math.radians(20.9418));th=math.radians(2.43); MC=json.load(open(G+'/mat_cat.json'))
def xy(la,lo): e=(lo-106.3366481)*kx;n=(la-20.941861)*K; return 1364+e*math.cos(th)+n*math.sin(th),1836-e*math.sin(th)+n*math.cos(th)
def inv(x,y): a,b=x-1364,y-1836; e=a*math.cos(th)-b*math.sin(th); n=a*math.sin(th)+b*math.cos(th); return round(20.941861+n/K,6),round(106.3366481+e/kx,6)
P=dict(P1=(20.9390301,106.3334189),P2=(20.9392278,106.3334642),P3=(20.9393121,106.333486),P4=(20.9394775,106.3335299),P4b=(20.9395603,106.3335516),P5=(20.9397335,106.3335948),P6=(20.9399987,106.3336659),P6b=(20.940087,106.3336901),P7=(20.9402788,106.3337313),P8=(20.9404584,106.3337687),P9=(20.9407195,106.3338402),P10=(20.9409892,106.333898),P11=(20.9412606,106.3339553),P11b=(20.9413495,106.3339698),P12=(20.9415268,106.3340081),P13=(20.9417092,106.3340513))
ANH={17:('P1',283),22:('P3',283),23:('P1',103),25:('P4',103),35:('P6',280),43:('P5',320),45:('P5',103),46:('P7',100),55:('P8',100),56:('P9',101),57:('P9',281),58:('P10',281),59:('P10',101),60:('P11',281),62:('P12',282),63:('P12',102),67:('P6b',325),68:('P13',103),72:('P11b',101),73:('P11b',281),75:('P7',310),76:('P4b',283)}
noi=lambda t,s: float(np.interp(s,*zip(*t)))
class Pho:
  def __init__(q,k): q.c=MC[k]; q.t=LineString(q.c['truc'])
  def u(q,s): a,b=q.t.interpolate(max(0,s-40)),q.t.interpolate(min(q.t.length,s+40)); v=np.array([b.x-a.x,b.y-a.y]); return v/np.hypot(*v)
  def diem(q,s,o): p=q.t.interpolate(s);u=q.u(s); return p.x-u[1]*o*M,p.y+u[0]*o*M      # o : mét, dương = bên trái
  def go(q,s,b): return noi(q.c['tim'],s)+b*q.nua(s)
  def nua(q,s): return noi(q.c['long'],s) if isinstance(q.c['long'],list) else q.c['long']
  def nha(q,s,b): return noi(q.c['tim'],s)+b*noi(q.c['trai' if b>0 else 'phai'],s)
  def ra(q,s,b): u=q.u(s); return (u[1]*b,-u[0]*b)      # hướng từ vỉa hè bên b ra lòng đường
QT,TH=Pho('QT'),Pho('THD'); C=[]; R=[]; TEN={}
for k,t in re.findall(r"^  (\w+): \{ ten: '([^']+)'",open(TP+'/../cot.js').read(),re.M): TEN[k]=t
def dat(pho,ten,k,s,b,o=None,q=None,anh='',chac='rõ',gc='',rong=False):
  """o : cách bó vỉa bao nhiêu mét ; rong : giữ đúng o, không kéo vào giữa bó vỉa và mặt nhà"""
  L=abs(pho.nha(s,b)-pho.go(s,b)); o=o if rong else min(max(o if o is not None else .55,.45),max(.5,L-.35)); x,y=pho.diem(s,pho.go(s,b)+b*o); r=pho.ra(s,b)
  if k.startswith('bien') and k!='bien_pho': r=(-r[0],-r[1])      # mặt biển quay về phía xe chạy tới
  if TEN.get(k) is None: raise SystemExit('không có mẫu '+k)
  C.append([k,round(x),round(y),round(r[0],3),round(r[1],3)]+([q] if q else [])); la,lo=inv(x,y); R.append(dict(stt=len(C)-1,pho=ten,ben=({1:'tây',-1:'đông'} if ten=='Quang Trung' else {1:'bắc',-1:'nam'})[b],mau=TEN[k],vi_do=la,kinh_do=lo,cach_bo_via_m=round(o,1),chac=chac,anh=anh,ghi_chu=gc)); return len(C)-1
def tu_anh(k,x,y):
  q,h=ANH[k];o=np.array(xy(*P[q]));p=math.radians(14);f=380*math.cos(p)-(380-y)*math.sin(p);u=(380-y)*math.cos(p)+380*math.sin(p);d=2.5*M*math.hypot(x-600,f)/-u;a=math.radians(h+2.43)+math.atan2(x-600,f);X=o+d*np.array([math.sin(a),math.cos(a)]); s=QT.t.project(Point(X));c=QT.t.interpolate(s);v=QT.u(s); return s,(v[0]*(X[1]-c.y)-v[1]*(X[0]-c.x))/M,d/M
# ---- Quang Trung : [mẫu, ảnh, x, y chân, ghi chú]
den=[(17,565,640,'góc Trần Hưng Đạo'),(22,345,740,'trước số 13 - 15'),(76,1090,740,'cạnh số 29'),(43,615,700,'góc Phạm Hồng Thái'),(35,475,745,'trước số 35D'),(67,850,562,'gần số 35I'),(75,1185,540,'sau nhà vàng kiểu Pháp'),(57,990,735,'cạnh chòi gác'),(58,120,590,''),(73,555,735,'cạnh số 49')]
for a,x,y,g in den:
  s,o,d=tu_anh(a,x,y); dat(QT,'Quang Trung','den_xanh',s,1,.55,anh=f'{a:03d}',chac='rõ' if d<8 else 'khá chắc',gc=g)
khac=[('den_tin_hieu',17,675,700,'góc Trần Hưng Đạo'),('tu_nho',17,624,690,'góc Trần Hưng Đạo'),('tu_lon',23,163,640,''),('bien_lung',23,524,626,'chỉ thấy lưng biển'),('bien_pho',23,597,635,'biển « Phố Quang Trung »'),('bien_lung',25,960,683,'chỉ thấy cọc'),('tu_lon',43,557,695,'nhãn TC1.6'),('bon_hoa',43,640,656,''),('bien_di_bo',43,877,599,'góc Phạm Hồng Thái'),('bien_cam_coi',45,645,714,'biển tròn sau cây'),
('bon_hoa',46,768,712,''),('tu_nho',55,413,662,''),('tu_nho',56,432,714,'nhãn TC2.6'),('bon_hoa',56,365,652,''),('bien_lung',56,1138,710,'chỉ thấy cọc'),('bon_hoa',57,382,748,''),('bon_hoa',57,1082,720,''),('bon_hoa',58,768,737,''),
('bon_hoa',59,263,670,''),('bon_hoa',59,499,683,''),('bon_hoa',59,745,685,''),('bon_hoa',59,1007,672,''),('bon_hoa',60,75,660,''),('bon_hoa',60,263,662,''),('bon_hoa',60,430,662,''),('bon_hoa',60,654,662,''),('bon_hoa',60,798,656,''),('bon_hoa',60,1005,662,''),
('bon_hoa',62,873,735,''),('bon_hoa',63,493,697,''),('tu_nho',63,580,687,'nhãn TC2.2'),('bon_hoa',68,384,702,''),('bien_go',72,100,610,'biển gờ giảm tốc'),('bien_cam_coi',73,236,609,'biển cấm bóp còi'),('tu_nho',73,658,712,'tủ cao'),('tu_lon',73,800,727,'nhãn TC1.3')]
da=[]
for k,a,x,y,g in khac:
  s,o,d=tu_anh(a,x,y); b=1 if o>0 else -1; q=abs(o-QT.go(s,b)); 
  if k=='bon_hoa' and 6000<s<11000: continue      # đoạn này lấy số đo lại trên dãy ảnh dài, xem BON
  if (o-QT.go(s,b))*b<0: q=.5
  X=np.array(QT.diem(s,QT.go(s,b)+b*q))
  if any(k==e[0] and np.hypot(*(X-e[1]))<1.3*M for e in da): continue
  da.append((k,X)); u=QT.u(s); dat(QT,'Quang Trung',k,s,b,q,anh=f'{a:03d}',chac='rõ' if d<8 else 'khá chắc',gc=g)
BON=[(1,2.,[7869,8164,9560,9863,10364,10587,10705,10784,10994]),(-1,1.7,[6210,6642,6788,8505,9041,9149,9379,9520,9755,9878,10004])]      # bồn cây khu cơ quan, dọc phố đo trên dãy ảnh dài 6/2025
for b,q,L in BON:
  for s in L: dat(QT,'Quang Trung','bon_hoa',s,b,q,anh='quang_trung/goc',chac='rõ')
s,o,d=tu_anh(72,335,710); QTd=dat(QT,'Quang Trung','cot_den',s,-1,.6,anh='072',chac='khá chắc',gc='cột xám sau tán cây, không rõ có đèn')
# ---- Trần Hưng Đạo : đồ vật đọc trên ảnh 6/2025 (thd_do.json) ; dây điện ở phố này đã đi ngầm
TD=json.load(open(G+'/thd_do.json')); D=[]; day=lambda *w:[D.append([a,b,w[-1]]) for a,b in zip(w[:-2],w[1:-1])]
for k,s,b,q,cach,ch,g in TD['cot']: dat(TH,'Trần Hưng Đạo',k,s,b,.6 if not cach else cach-abs(TH.go(s,b)),q,'6/2025',['chưa chắc','khá chắc','rõ'][ch],g,rong=bool(cach))
for s,b,m in TD['o_che']: dat(TH,'Trần Hưng Đạo','o_cho',s,b,1.7,{'mau':m},'6/2025','khá chắc','ô che bán hàng',rong=True)
for s,b in TD['cot_co']: dat(TH,'Trần Hưng Đạo','cot_co',s,b,2.2,None,'6/2025','rõ','trước ngân hàng',rong=True)
a_,b_,c_=TD['rao_ktx']
for i,s in enumerate(np.arange(a_,b_,115)): dat(TH,'Trần Hưng Đạo','rao_tru',float(s),1,c_-TH.go(float(s),1),{'co':1},'6/2025','rõ','rào ký túc xá',rong=True)
for s,t,h in TD['bang_ron']:      # băng rôn chăng ngang đường, buộc vào cây hai bên
  p,q=(np.array(TH.diem(d,TH.go(d,b)+b*.9)) for d,b in((s,1),(t,-1))); v=q-p; l=np.hypot(*v); C.append(['bang_ron',round(p[0]),round(p[1]),round(v[0]/l,3),round(v[1]/l,3),{'dai':round(l/M,1),'cao':h}]); la,lo=inv(*p); R.append(dict(stt=len(C)-1,pho='Trần Hưng Đạo',ben='',mau=TEN['bang_ron'],vi_do=la,kinh_do=lo,cach_bo_via_m='',chac='khá chắc',anh='6/2025',ghi_chu='chăng ngang đường'))
# ---- Hai Bà Trưng : cột đo trên 36 điểm chụp 2019 [mẫu, dọc phố (đơn vị map, từ đầu bắc), bên, tuỳ chọn, ghi chú]
sys.path.insert(0,G); import nan_pho as NP_
KD=json.load(open(TP+'/khoi_do.json'))['da']
HB=json.load(open(TP+'/../nha/hai_ba_trung.json'))['truc']; HT=LineString(HB)
def cot_hbt(k,s,ben,q=None,g='',cach=2.95,chac='rõ',doc=0):      # cach : mét từ tim đường ; doc 1 : quay mặt dọc phố
  b=1 if ben=='đông' else -1; c=HT.interpolate(s); d=HT.interpolate(s+30); u=np.array([d.x-c.x,d.y-c.y]); u/=np.hypot(*u); n=np.array([-u[1],u[0]])*b; X=np.array([c.x,c.y])+n*cach*M; X=np.array([X[0]+NP_.dich_hbt(*X),X[1]]); r=u*doc if doc else -n
  C.append([k,round(X[0]),round(X[1]),round(r[0],3),round(r[1],3)]+([q] if q else [])); la,lo=inv(*X); R.append(dict(stt=len(C)-1,pho='Hai Bà Trưng',ben=ben,mau=TEN[k],vi_do=la,kinh_do=lo,cach_bo_via_m=round(cach-2.64,1),chac=chac,anh='2019',ghi_chu=g)); return len(C)-1
NHA=[]      # (mét dọc phố, bên, cách tim đường, giữa mặt tiền)
for e in KD:
  if e.get('so') and not e.get('ma') and e.get('mt'):
    ax,ay,bx,by=e['mt']; X=np.array([(ax+bx)/2,(ay+by)/2]); l=HT.project(Point(X)); c,d=HT.interpolate(l),HT.interpolate(l+30); NHA.append((l/M,1 if (d.x-c.x)*(X[1]-c.y)-(d.y-c.y)*(X[0]-c.x)>0 else -1,HT.distance(Point(X)),X,np.hypot(bx-ax,by-ay)))
H=[cot_hbt(*e) for e in(('cot_vuong',850,'đông',{'hop':4},'trên dải phân cách, nhiều hộp công tơ',.65),('cot_vuong',2450,'tây',{'hop':4},'ngõ cạnh số 85'),('cot_tron',4365,'tây',{'hop':5},'trước số 57, có đèn'),('cot_tron',5785,'đông',{'hop':3},'trước số 72'),('cot_vuong',6920,'đông',{'hop':4},'giữa số 64 và 62'),('cot_vuong',7830,'đông',{'hop':3},'góc Chợ Con'),
('cot_goc',9185,'tây',None,'góc Phạm Hồng Thái, nhiều hộp và cáp'),('cot_tron',10806,'tây',{'hop':4},'cạnh chùa Thiên Phúc'),('cot_vuong',11995,'tây',{'hop':4},'có đèn'),('cot_tron',13060,'đông',{'hop':2},'cột mảnh, hơi nghiêng'),('cot_tron',13314,'tây',{'hop':4},''),('cot_tron',14700,'tây',{'hop':4},'góc Trần Hưng Đạo, có đèn'))]
day(*H,'ha'); day(*H[6:],'cap')
for e in(('bien_pho',7985,'tây',None,'biển « Phố Hai Bà Trưng »'),('bien_di_bo',4440,'đông',None,'góc Thi Sách'),('bien_di_bo',14600,'tây',None,''),('bien_nguoc',7490,'tây',None,'gần Chợ Con'),('bien_nguoc',9150,'tây',None,'góc Phạm Hồng Thái')): cot_hbt(*e,3.05,'khá chắc',1)
VAO=[]      # dây vào nhà : cột gần nhất, cùng bên tối đa 24 m, khác bên tối đa 12 m
for l,b,o,X,w in NHA:
  Q=[(math.hypot(C[i][1]-X[0],C[i][2]-X[1])/M,i) for i in H]; Q=[(d,i) for d,i in Q if d<(24 if (R[i]['ben']=='đông')==(b>0) else 13)]
  if Q: d,i=min(Q); c=HT.interpolate(l*M); v=(X-np.array([c.x,c.y])); v/=np.hypot(*v); Y=X-v*.05*M; VAO.append([i,round(Y[0]),round(Y[1]),4.1+(int(l*7)%5)*.12])
# ---- Nguyễn Văn Tố, Canh Nông : cột, biển đọc trên dãy ảnh dài 6/2025 [mẫu, dọc phố (nguyen_van_to.mjs), bên, tuỳ chọn, cách bó vỉa m, ghi chú, chắc]
NC=json.load(open(G+'/nvt_cn.json')); NL=LineString([p for p in NP_.NVT if p[0]>=-17385]+NP_.CNT[1:]+NP_.CND[1:]+[(-2400,1836)])
def diem_nc(s,o): c,d=NL.interpolate(max(0,s-30)),NL.interpolate(s+30); u=np.array([d.x-c.x,d.y-c.y]); u/=np.hypot(*u); p=NL.interpolate(s); return np.array([p.x-u[1]*o*M,p.y+u[0]*o*M]),u
def cot_nc(k,s,b,q=None,cach=.5,g='',chac='rõ',doc=0):      # b : 1 bắc, -1 nam ; doc : mặt biển quay dọc phố (1 đông, -1 tây)
  o=b*(noi(NC['bo']['bac' if b>0 else 'nam'],s)+cach); X,u=diem_nc(s,o); r=u*doc if doc else -np.array([-u[1],u[0]])*b
  if TEN.get(k) is None: raise SystemExit('không có mẫu '+k)
  C.append([k,round(X[0]),round(X[1]),round(r[0],3),round(r[1],3)]+([q] if q else [])); la,lo=inv(*X); R.append(dict(stt=len(C)-1,pho='Nguyễn Văn Tố' if s<8500 else 'Canh Nông',ben='bắc' if b>0 else 'nam',mau=TEN[k],vi_do=la,kinh_do=lo,cach_bo_via_m=round(cach,1),chac=chac,anh='6/2025',ghi_chu=g)); return len(C)-1
DO_='ước đoán'      # chỗ giữa hai cột đọc được mà quãng dây quá dài : thêm cột
N1=[cot_nc(*e) for e in(('cot_tron',1135,-1,{'hop':3},.5,'',DO_),('cot_vuong',1880,-1,{'hop':3},.5,'có tủ điện dưới chân'),('cot_tron',2880,-1,{'hop':3},.5,''),('cot_tron',3700,-1,{'hop':4},.5,'',DO_),('cot_vuong',4640,-1,{'hop':2},.5,'cạnh chùa Phong Hanh',DO_),('cot_tron',5560,-1,{'hop':3},.5,'',DO_),('cot_vuong',6360,-1,{'hop':5},.5,'',DO_),('cot_vuong',7150,-1,{'hop':4},.5,'',DO_))]
N2=[cot_nc(*e) for e in(('cot_vuong',8710,-1,{'hop':2},.45,'góc Quang Trung',DO_),('cot_goc',9510,-1,None,.45,'nhiều công tơ, trước trung tâm vàng'),('cot_vuong',10420,-1,{'hop':4},.45,'',DO_),('cot_tron',11370,-1,{'hop':4},.45,''),('cot_vuong',11850,-1,{'hop':3},.5,'góc Hai Bà Trưng'),('cot_tron',12750,-1,{'hop':3},.5,''),('cot_vuong',13130,-1,{'hop':6},.5,'nhiều công tơ'),('cot_tron',13850,-1,{'hop':3},.5,'',DO_),('cot_tron',14560,-1,{'hop':3},.5,''))]
T_=cot_nc('tram',7968,-1,None,.75,'trạm biến áp hai cột trước số 22'); B1,B2=cot_nc('cot_goc',6915,1,None,.5,'nhiều công tơ'),cot_nc('cot_vuong',13110,1,{'hop':4},.5,'đầu ngõ 4')
day(*N1,T_,*N2,'ha'); day(*N1[5:],T_,*N2,'cap'); day(N1[7],B1,'ha'); day(N2[6],B2,'ha')
for e in(('bien_pho',8785,-1,None,.5,'biển « Phố Canh Nông »'),('bien_pho',8190,1,None,.5,'biển « Phố Nguyễn Văn Tố »','khá chắc'),('bien_do',8150,-1,None,.45,'','rõ',1),('bien_di_bo',11570,-1,None,.45,'trước ngã Hai Bà Trưng','rõ',-1),('bien_di_bo',11745,-1,None,.45,'','rõ',1),('thung_rac',5640,1,None,.7,'','khá chắc')): cot_nc(*e)
VNC=[]
for k_ in('nguyen_van_to','canh_nong'):      # dây vào nhà : cột gần nhất, sang đường được
  for e in KD:
    if str(e.get('ma') or '').startswith('NVT_' if k_[0]=='n' else 'CNG_'):
      X=min((np.array([(a[0]+b[0])/2,(a[1]+b[1])/2]) for a,b in zip(e['p'],e['p'][1:]+e['p'][:1])),key=lambda q:NL.distance(Point(q))); Q=[(math.hypot(C[i][1]-X[0],C[i][2]-X[1])/M,i) for i in[*N1,*N2,B1,B2]]; d_,i=min(Q)
      if d_<22: c=NL.interpolate(NL.project(Point(X))); v=np.array([X[0]-c.x,X[1]-c.y]); v/=np.hypot(*v); Y=X-v*.05*M; VNC.append([i,round(Y[0]),round(Y[1]),4.1+(int(X[0]*7)%5)*.12])
VAO+=VNC; print('NVT, CN : dây vào nhà',len(VNC))
# ---- vạch sơn Quang Trung, đọc trên ảnh 040, 048, 049, 064, 077 và góc Trần Hưng Đạo : mép đường trắng, tim đường vàng đứt, vạch sang đường, ô giảm tốc vàng
SON=dict(t=[],v=[])
def o_son(m,s0,s1,a,b):      # hình bình hành : dọc phố s0 → s1 (đơn vị map), ngang a → b (mét tính từ tim ; bên trái dương), chia khúc 4 m để theo đường cong
  n=max(1,math.ceil((s1-s0)/160))
  for i in range(n):
    u,v=s0+(s1-s0)*i/n,s0+(s1-s0)*(i+1)/n; f=lambda s,o:QT.diem(s,noi(QT.c['tim'],s)+o); SON[m].append([round(w,1) for q in(f(u,a),f(v,a),f(v,b),f(u,b)) for w in q])
W=QT.nua(0); NGA=[(3880,4520),(7430,7880),(13330,13790)]; QUA=[810,3900,4500,7440,7870,13800]; DAU,CUOI=900,14700      # ba ngã tư ; vạch sang đường (phía bắc ngã Nguyễn Văn Tố : nhìn thấy trên Street View) ; sau 11640 vạch mép và tim ĐOÁN, như đoạn dưới
for a,b in zip([DAU]+[e for _,e in NGA],[e for e,_ in NGA]+[CUOI]):
  for q in(1,-1): x=sorted((q*(W-.4),q*(W-.55))); o_son('t',a,b,*x)
o_son('t',7430,7880,-(W-.4),-(W-.55))      # Đô Lương chỉ có ở phía tây
for s in QUA:
  o=-W+.75
  while o+.4<W-.6: o_son('t',s-60,s+60,o,o+.4); o+=1
o_son('t',930,942,0,W-.6); o_son('v',942,1500,-.08,.08); s=1620   # vạch dừng ở làn vào ngã tư Trần Hưng Đạo
while s<CUOI-60:
  if not any(a-90<s<b+30 for a,b in NGA) and not any(abs(s-c)<110 for c in QUA): o_son('v',s,s+60,-.08,.08)
  s+=60+177
for c,a,b in((3330,-W+.7,W-.7),(5420,.25,W-.7)):      # ô vạch ngang giảm tốc trước số 29 và 38
  for i in range(6): o_son('v',c+i*32,c+i*32+5,a,b)
  for o in(a,b-.12): o_son('v',c,c+165,o,o+.12)
# vạch sang đường đầu Nguyễn Văn Tố, Canh Nông (nhìn trên Street View, vệ tinh) ; phố nhỏ ở đây không có vạch tim, vạch mép
for ma,T_,x in(('nvt',NP_.NVT,-9270),('cnt',NP_.CNT,-8790)):
  y=float(NP_.I(x,T_)); y2=float(NP_.I(x+50,T_)); u=np.array([50,y2-y]); u/=np.hypot(*u); n=np.array([-u[1],u[0]]); w=float(NP_.I(x,[(e[0],e[1]) for e in NP_.MAT[ma]])); o=-w+.45
  while o+.4<w-.3: SON['t'].append([round(float(v),1) for a,b in((-55,o),(55,o),(55,o+.4),(-55,o+.4)) for v in np.array([x,y])+u*a+n*b*M]); o+=.95
# Nguyễn Văn Tố, Canh Nông : tim đường vàng đứt (ảnh 6/2025), chừa ngã Bắc Sơn, Quang Trung, Hai Bà Trưng
s=900
while s<14300:
  if not any(a<s+30<b for a,b in((560,1080),(8060,9080),(11440,11900))):
    P_=[(diem_nc(a,noi(NC['bo']['bac'],a)/2-noi(NC['bo']['nam'],a)/2+o)[0]) for a,o in((s,-.06),(s+60,-.06),(s+60,.06),(s,.06))]; SON['v'].append([round(float(w),1) for q in P_ for w in q])
  s+=60+177
# Hai Bà Trưng : tim đường vàng đứt suốt phố, vạch sang đường ở Thi Sách, Chợ Con, Phạm Hồng Thái, Trần Hưng Đạo (ảnh 2019)
def hbt_son(m,s0,s1,a,b):
  Q=[]
  for s,o in((s0,a),(s1,a),(s1,b),(s0,b)):
    c,d=HT.interpolate(s),HT.interpolate(s+30); u=np.array([d.x-c.x,d.y-c.y]); u/=np.hypot(*u); X=np.array([c.x-u[1]*o*M,c.y+u[0]*o*M]); Q+=[round(float(X[0]+NP_.dich_hbt(*X)),1),round(float(X[1]),1)]
  SON[m].append(Q)
HNGA=[(-200,960),(1350,1800),(4180,4580),(7560,8180),(8830,9260),(14640,16000)]; HQUA=[4125,7500,8240,8790,9300,14600]
for s in HQUA:
  o=-2.3
  while o+.4<2.4: hbt_son('t',s-45,s+45,o,o+.4); o+=.92
o=-3.8      # vạch sang đường đầu Canh Nông, qua cả hai làn
while o+.4<6.6: hbt_son('t',335,435,o,o+.4); o+=.92
s=360
while s<14560:
  if not any(a-60<s<b for a,b in HNGA) and not any(abs(s+30-c)<130 for c in HQUA): hbt_son('v',s,s+60,-.06,.06)
  s+=60+177
print('HBT',[(C[i][1],C[i][2]) for i in H])
# vạch mép trắng uốn theo bó vỉa ở ngã tư Trần Hưng Đạo
for g in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'goc_do.json'))):
  if g.get('nga_tu')=='Quang Trung x Trần Hưng Đạo' and g['goc'] in('NE','NW'):
    l=LineString(g['bo_via']).segmentize(24); l=LineString([l.interpolate(i*24) for i in range(int(l.length//24)+1)]); nha=Point(g['mat_nha'][len(g['mat_nha'])//2]); a,b=[max((l.offset_curve(q*d*39.37) for q in(1,-1)),key=lambda k:k.distance(nha)) for d in(.4,.55)]
    P=[[k.interpolate(i/30,normalized=True).coords[0] for i in range(31)] for k in(a,b)]; SON['t']+=[[round(w,1) for q in(P[0][i],P[0][i+1],P[1][i+1],P[1][i]) for w in q] for i in range(30)]
# Trần Hưng Đạo : vạch mép trắng cách bó vỉa 0,4 m, tim đường vàng đứt, vạch sang đường ; chừa miệng phố ngang (thd_long.py)
import thd_long as THL
MI=[(b,g[0],g[1]) for b,ten,xa,g,*_ in THL.MIENG if g]+[(-1,3735,3996),(-1,9400,9800),(-1,10052,10338),(1,9488,11090)]; NGT=[(3380,4010),(9560,10960),(21190,21520)]
tm=lambda m,Q:SON[m].append([round(w,1) for q in Q for w in THL.P(*q)])
for b in(1,-1):
  for d in np.arange(1000,21900,80):
    if not any(b==k and a-130<d+40<c+130 for k,a,c in MI): e=d+80; tm('t',[(d,THL.kerb(d,b)-b*.4*M),(e,THL.kerb(e,b)-b*.4*M),(e,THL.kerb(e,b)-b*.52*M),(d,THL.kerb(d,b)-b*.52*M)])
for d in np.arange(1050,21900,118):
  if not any(a<d<c for a,c in NGT): z=THL.noi(THL.C['tim'],d)*M; tm('v',[(d,z-3),(d+39,z-3),(d+39,z+3),(d,z+3)])
for b,d0,d1,o0,o1 in((1,3440,3640,330,440),):      # miệng Bắc Sơn : vạch song song với lòng phố Bắc Sơn
  for i in range(6): x=d0-8+i*36; tm('t',[(x,b*o0),(x+17,b*o0),(x+17-43,b*o1),(x-43,b*o1)])
import doc_lap as DLP      # quảng trường Độc Lập
SON['t']+=DLP.son(); SON['v']+=DLP.son_vang(); nDL=len(C)
for k,x,y,a,b in DLP.do_dac():
  if k not in TEN: raise SystemExit('không có mẫu '+k)
  C.append([k,x,y,a,b]); la,lo=inv(x,y); R.append(dict(stt=len(C)-1,pho='Quảng trường Độc Lập',ben='',mau=TEN[k],vi_do=la,kinh_do=lo,cach_bo_via_m='',chac='khá chắc',anh='vệ tinh, Street View 6/2025',ghi_chu=''))
# cột, biển ở góc phố bo tròn : còn rơi vào lòng đường thì đưa qua bó vỉa gần nhất, cách 0,55 m
from shapely import STRtree
_v=json.load(open(TP+'/via.json')); _L=[LineString(np.array(c,float).reshape(-1,2)) for c in _v['bo']]; _T=STRtree(_L)
for c in C[:nDL]:
  P_=Point(c[1:3]); l=_L[_T.nearest(P_)]; s=l.project(P_); a,b=l.interpolate(max(0,s-3)),l.interpolate(min(l.length,s+3)); q=l.interpolate(s); v=np.array([b.x-a.x,b.y-a.y]); v/=np.hypot(*v)+1e-9
  if (v[0]*(P_.y-q.y)-v[1]*(P_.x-q.x))<0 and 2<l.distance(P_)<120: c[1],c[2]=round(q.x-v[1]*21.6),round(q.y+v[0]*21.6)      # vỉa hè nằm bên trái đường gờ
import vong as V1      # các vòng quanh trường
import shapely
for k in SON: SON[k]=[q for q,trong in zip(SON[k],shapely.contains_xy(V1.V_NGOAI,[np.mean(q[::2]) for q in SON[k]],[np.mean(q[1::2]) for q in SON[k]])) if not trong]      # vạch cũ trong vùng đã đo lại
t_,v_=V1.son(TP); SON['t']+=t_; SON['v']+=v_; n0=len(C); _c,_d=V1.do_dac(TP)
for ten,k,x,y,a,b,q,doan in _c:
  if k not in TEN: raise SystemExit('không có mẫu '+k)
  C.append([k,x,y,a,b]+([q] if q else [])); la,lo=inv(x,y); R.append(dict(stt=len(C)-1,pho=V1.S[ten]['ten'],ben='',mau=TEN[k],vi_do=la,kinh_do=lo,cach_bo_via_m='',chac='ước đoán' if doan else 'khá chắc',anh='vệ tinh, Street View',ghi_chu=''))
D+=[[a+n0,b+n0,k] for a,b,k in _d]
_h=[i+n0 for i,e in enumerate(_c) if e[0]=='pham_hong_thai' and e[1].startswith('cot')]; _x=LineString(V1.PHT['vung'])      # Phạm Hồng Thái : dây vào từng nhà, cột gần nhất
for e in KD:
  if str(e.get('ma') or '').startswith('PHT_'):
    X=min((np.array([(a[0]+b[0])/2,(a[1]+b[1])/2]) for a,b in zip(e['p'],e['p'][1:]+e['p'][:1])),key=lambda q:_x.distance(Point(q))); d_,i=min((math.hypot(C[i][1]-X[0],C[i][2]-X[1])/M,i) for i in _h)
    if d_<20: c=_x.interpolate(_x.project(Point(X))); v=np.array([X[0]-c.x,X[1]-c.y]); v/=np.hypot(*v); Y=X-v*.05*M; VAO.append([i,round(Y[0]),round(Y[1]),4.1+(int(X[0]*7)%5)*.12])
for i,c in enumerate(C):      # biển tên phố ghi đúng tên phố của nó (cot.js : PHO)
  if c[0]=='bien_pho' and len(c)<6: c.append({'chu':re.sub('^(Phố|Đường) | —.*','',next(r['pho'] for r in R if r['stt']==i))})
for a,b in {('cot_vuong',-5588,2058):(-5817,2017),('den_pha',-22175,-3282):(-22080,-3093)}.items():      # cột đo được giữa lòng đường : dời lên vỉa hè gần nhất
  for c in C:
    if c[0]==a[0] and math.hypot(c[1]-a[1],c[2]-a[2])<60: c[1:3]=b
json.dump(dict(cot=C,day=D,nha=VAO,son=SON),open(TP+'/cot.json','w'),separators=(',',':'),ensure_ascii=False)
os.makedirs(RA,exist_ok=True); w=csv.DictWriter(open(RA+'/bang_cot.csv','w',encoding='utf-8-sig',newline=''),R[0].keys()); w.writeheader(); w.writerows(R)
from collections import Counter; print(len(C),'cái',len(D),'đoạn dây')
if os.path.basename(TP.rstrip('/'))=='tp': import subprocess; subprocess.run([sys.executable,G+'/ban_cu.py',os.path.dirname(os.path.dirname(os.path.abspath(TP)))],check=True)      # miếng vá cho /v37/ (quanh trường như cũ)
