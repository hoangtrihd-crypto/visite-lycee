"""Nắn các phố quanh trường theo số đo thật (26/12/2026) : một chỗ duy nhất giữ tim đường, bề rộng, và phép dời nhà.
Nguồn : bó vỉa, mặt nhà đo trên Street View (máy cao 2,5 m, nhìn thẳng sang hai bên), vị trí so với mái nhà trên ảnh vệ tinh ; chỗ ghi ĐOÁN thì không có ảnh.
ghep.py và via.py gọi các hàm ở đây ; dời nhà : python3 -I nan_pho.py <v37/tp/>  (sau các bảng nhà từng phố, trước via.py ; chạy lại được) → khoi_do.json, doi.json (« nan »)."""
import json,sys,os,math,numpy as np
M=39.37
I=lambda x,T:np.interp(x,*zip(*sorted(T)))
# ---- tim đường mới (đơn vị map)
# Nguyễn Văn Tố : 4 điểm chụp 6/2025 thẳng hàng tới 10 cm, tim thật ở nam tim cũ 1,1 - 1,3 m
NVT=[(-17348.2,3144.2),(-16545,3105),(-16431,2988),(-15341,2910),(-12927,2738),(-11003,2608),(-9440,2501),(-9003,2470)]
# Canh Nông tây : Quang Trung → Hai Bà Trưng, phố cong nhẹ về nam ; đông : nối vào map trường (y 1688..1984 ở x = -3072, không sửa)
CNT=[(-9003,2470),(-8584,2440),(-7381,2300),(-6387,2250),(-5607,2207)]
CND=[(-5607,2207),(-5200,2180),(-4700,2112),(-4100,2013),(-3600,1927),(-3072,1836)]
# Phạm Hồng Thái : đo lại 26/12/2026, 46 điểm chụp 7/2017 (lệch tim không quá 0,7 m) và mái nhà trên vệ tinh ; tim cũ lệch bắc 3 - 5 m ở đầu tây, lệch nam 3 - 4 m ở đầu đông
PHT=[(-21603,-5930),(-21159,-6099),(-20781,-6236),(-20403,-6282),(-19985,-6310),(-19517,-6344),(-19048,-6367),(-18745,-6376),(-18463,-6386),(-17927,-6387),(-17066,-6439),(-16287,-6469),(-15495,-6484),(-14182,-6518),(-13658,-6526),(-12831,-6528),(-12004,-6550),(-11286,-6558),(-10193,-6572),(-8840,-6600),(-7993,-6624),(-7506,-6647),(-6842,-6676),(-6123,-6696),(-5366,-6734),(-4959,-6747),(-4536,-6763),(-4094,-6781),(-3706,-6786),(-3262,-6800),(-2855,-6824),(-2205,-6879),(-2157,-6883)]
# Đô Lương : ngã Quang Trung đo (tim ở nam 2,9 m), phía tây theo mái nhà ; mét về nam, vuông góc với phố
DL=[(-17622,1.0),(-16500,2.0),(-11600,2.0),(-10417,2.9)]
# Đoàn Thị Điểm, đoạn bắc nam : theo mái nhà trên vệ tinh (không có Street View) ; mét về đông
DTD=[(-3956,0),(-3000,0),(-2227,.8),(-1700,1.5),(260,1.5),(526,1.5)]
# Hai Bà Trưng, Thi Sách → Canh Nông : phình về đông, giữa hai mặt tiền (sv_pho.py) và vệ tinh ; mét về đông theo y
HBT=[(-3600,0),(-3146,.2),(-2314,.5),(-1969,.9),(-1604,1.4),(-1209,2.0),(-807,2.7),(-407,3.2),(-9,3.4),(384,3.2),(731,2.7),(989,2.1),(1399,1.0),(1822,0),(2276,0)]
HBTX=[(-5686,-6379),(-2124,-5991),(-474,-5868),(731,-5754),(2276,-5607)]      # tim cũ : y → x
DTDX=[(-3956,-4819),(-2227,-4488),(-963,-4344),(260,-4216)]
# ---- bề rộng, mét : [x hoặc y dọc phố, tim → bó vỉa trái, phải, tim → mặt nhà trái, phải] ; trái = bắc (phố đông tây) hoặc tây (phố bắc nam)
MAT={
 'nvt':[(-17385,2.29,2.29,3.8,3.8),(-16600,3.35,3.35,6.0,7.2),(-15341,3.35,3.35,6.0,7.4),(-14300,3.25,3.25,6.0,6.0),(-9700,3.25,3.25,5.9,5.9),(-9003,3.25,3.25,5.9,6.6)],
 'cnt':[(-9003,3.05,3.05,3.6,4.8),(-8000,3.05,3.05,4.2,4.8),(-7381,3.0,3.0,4.75,4.75),(-6387,3.1,3.1,5.9,4.9),(-5607,3.05,3.05,5.85,5.0)],
 'cnd':[(-5607,3.05,3.05,5.75,5.05),(-4100,3.05,3.05,5.75,5.05),(-3500,3.5,3.5,6.1,5.8),(-3072,3.76,3.76,6.4,6.4),(-2980,3.76,3.76,6.4,6.4)],
 'pht':[(-21159,3.00,3.00,5.5,5.3),(-19987,3.00,3.00,5.4,5.2),(-19039,3.00,3.00,5.1,5.0),(-18689,2.86,2.86,4.8,4.7),(-17939,2.50,2.50,4.3,4.3),(-16291,2.52,2.52,4.3,4.3),(-15491,2.53,2.53,4.7,4.5),(-13692,2.54,2.54,5.1,5.0),(-12842,2.54,2.54,5.2,5.1),(-10292,2.50,2.50,5.0,4.9),(-8892,2.59,2.59,4.9,4.8),(-7993,2.65,2.65,5.1,5.1),(-6894,2.70,2.70,5.4,5.4),(-5395,2.70,2.70,5.4,5.4),(-4196,2.70,2.70,5.3,5.4),(-3696,2.70,2.70,5.2,5.2),(-2205,2.70,2.70,5.2,5.2)],
 'dl':[(-17622,2.75,2.75,4.75,5.5),(-11600,2.8,2.8,4.8,5.4),(-11300,2.8,2.8,6.2,5.3),(-10417,2.9,2.9,6.2,5.2)],
 'ts':[(-5991,2.95,2.95,4.95,4.65),(-2500,2.95,2.95,4.95,4.65)],                # lòng 5,9, hè 2,0 và 1,7 : đo ở đầu Hai Bà Trưng (2019)
 'dtd':[(-2500,2.4,2.4,3.6,3.6),(-1900,2.0,2.0,3.2,3.2),(800,2.0,2.0,3.2,3.2)],          # ĐOÁN
 'hbt':[(-2300,2.64,2.64,4.4,4.7),(-740,2.64,2.64,4.55,5.0),(60,2.64,2.64,5.4,5.2),(476,2.64,2.64,5.8,5.3),(900,3.0,5.5,5.7,6.9),(1364,3.3,5.9,5.9,7.4),(1816,4.04,6.75,6.4,9.3),(2300,4.04,6.75,6.4,9.3)],   # đo 36 điểm chụp 2019 (cach trong o_pho/hai_ba_trung.json)
}
# góc phố bo tròn : (ngã tư), bán kính mét theo góc ; QT x NVT/CN phía nam đo (goc_do.json), còn lại ĐOÁN 2 m
# đầu bắc Hai Bà Trưng : lòng đường rộng gấp đôi, dải phân cách trồng cây chia hai làn (tim cũ, mét dọc từ Canh Nông x mét về đông ; đo trên ảnh 2019 ở hai điểm chụp cách Canh Nông 12 m và 22 m)
def hbt_diem(d,o):
  y=2276-d; dx,dy=147,1545; l=math.hypot(dx,dy); return I(y,HBTX)+o*M*dy/l,y-o*M*dx/l
HBT_DAO=[(455,915),(.98,2.45)]      # dọc phố (đơn vị map), ngang (mét)
def hbt_dao():
  from shapely.geometry import LineString
  (a,b),(p,q)=HBT_DAO; r=(q-p)/2*M; return LineString([hbt_diem(a+r,(p+q)/2),hbt_diem(b-r,(p+q)/2)]).buffer(r,quad_segs=6)
GOC=[((-9003,2470),dict(SW=1.5,SE=4.6,NW=2,NE=2)),((-5607,2207),2),((-5648,731),2),((-5971,-2124),2),((-4456,-2227),2),((-6379,-5686),2),((-6502,-6685),2),((-4819,-3956),2),((-2500,-2270),2),((-4239,2036),2),((-14442,2848),2),((-16545,2996),2)]
# Nguyễn Văn Tố, Canh Nông : bề rộng đo lại 26/12/2026, theo quãng đường dọc tim (nvt_cn.json) → theo x
NC=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'nvt_cn.json')))
def _mat_nc(T,d0):
  d=[d0]
  for a,b in zip(T,T[1:]): d.append(d[-1]+math.dist(a,b))
  v=lambda s:[round(float(np.interp(s,*zip(*NC[k][b]))),3) for k in('bo','nha') for b in('bac','nam')]
  S=sorted(set(d)|{s for k in('bo','nha') for b in('bac','nam') for s,_ in NC[k][b] if d[0]<s<d[-1]}); return [(round(float(np.interp(s,d,[p[0] for p in T])),1),*v(s)) for s in S],d[-1]
_T=[p for p in NVT if p[0]>=-17385]; MAT['nvt'],_d=_mat_nc(_T,0); MAT['cnt'],_d=_mat_nc(CNT,_d); MAT['cnd'],_d=_mat_nc(CND,_d); MAT['cnd'].append((-2980,3.76,3.76,6.4,6.4))
def dl_xy(x,y):
  a=math.radians(-14.3); d=I(x,DL)*M; dy=-d/math.cos(a); return (0,dy) if x<-10700 else (-.2475*d/math.cos(a)*(x+10700)/283,dy)   # đầu đông trượt dọc Quang Trung
TEN={'Phố Nguyễn Văn Tố':('nvt',0),'Phố Phạm Hồng Thái':('pht',0),'Phố Đô Lương':('dl',0),'Phố Thi Sách':('ts',0),'Phố Đoàn Thị Điểm':('dtd',1),'Phố Hai Bà Trưng':('hbt',1)}
def dai(c,ma,truc,kieu):
  """dải quanh đường gấp khúc c (đã chia nhỏ) : kieu 0 lòng đường, 1 đến mặt nhà + 1,5 m, 2 đến mặt nhà ; trả về hai mép"""
  c=np.asarray(c,float); c=c if c[-1][truc]>c[0][truc] else c[::-1]; t=np.gradient(c,axis=0); t/=np.hypot(*t.T)[:,None]+1e-9; i=1 if kieu==0 else 3; w=lambda j:np.interp(c[:,truc],[e[0] for e in MAT[ma]],[e[j] for e in MAT[ma]])*M+(59 if kieu==1 else 0); n=np.stack([-t[:,1],t[:,0]],1)
  return c+n*w(i)[:,None],c-n*w(i+1)[:,None]
def tim(ten,x,y):
  """độ dời của nút (x, y) nằm trên tim cũ của một phố"""
  if ten=='Phố Nguyễn Văn Tố' and x>-17400: return ((-11 if x>-9100 else 0),I(x,NVT)-y)
  if ten=='Phố Canh Nông' and x<-3072:
    if x<-8900: return (-11,2470-y)
    return ((I(y,HBT)*0),I(x,CNT if x<-5607 else CND)-y)
  if ten=='Phố Phạm Hồng Thái': return (0,I(x,PHT)-y)
  if ten=='Phố Đô Lương': return dl_xy(x,y)
  if ten=='Phố Đoàn Thị Điểm':
    if x<-4430 and y>300: return ((2.7*(-4420-x)+1.5*(x+5754))/1334*M,0)
    return (I(y,DTD)*M,0)
  if ten=='Phố Hai Bà Trưng' and y>-3600: return (I(y,HBT)*M,0) if y<2200 else (0,2207-2276)
  return (0,0)
PHO_NAN=['Phố Nguyễn Văn Tố','Phố Canh Nông','Phố Phạm Hồng Thái','Phố Đô Lương','Phố Đoàn Thị Điểm','Phố Hai Bà Trưng']
# ---- phép dời dãy nhà v6 (doi.json) và dãy Canh Nông : mặt cắt ngang cũ [-252, -148, 148, 252] (mặt nhà, bó vỉa quanh tim cũ c, đơn vị map) → mặt cắt đo được, theo x ; sau mặt nhà cả nhà đi theo mặt tiền rồi tắt dần (f)
CU=[(-16626,3045),(-8993,2511),(-5632,2276),(-3072,1836)]      # tim cũ của hai dãy ấy
# bảng dời giữ nguyên bản đo đầu tiên (không tính lại từ MAT) : chỉ còn vài nhà v6 trên phố Quang Trung đi theo nó
BANG=[[-16600,-321,-169,95,199],[-16545,-327,-175,89,193],[-15341,-336,-177,87,191],[-14300,-283,-174,82,190],[-12927,-283,-176,80,187],[-11003,-277,-172,84,190],[-9700,-274,-170,86,191],[-9440,-284,-169,87,191],[-9050,-300,-170,86,191],[-8950,-231,-162,78,101],[-8584,-231,-162,78,109],[-8000,-259,-190,51,96],[-7381,-285,-216,20,89],[-6387,-272,-201,43,153],[-5632,-264,-188,53,163],[-5607,-264,-185,55,162],[-5200,-221,-142,98,205],[-4700,-203,-124,116,223],[-4100,-199,-120,120,227],[-3600,-223,-135,135,238],[-3500,-228,-138,138,240],[-3072,-252,-148,148,252]]
# hai dãy nhà, cây, cột, đồ đạc v6 của Nguyễn Văn Tố, Canh Nông và bốn góc Quang Trung : bỏ hẳn (vẽ lại ở nguyen_van_to.mjs, cong_trinh/nguyen_van_to.js). Đa giác theo toạ độ v6 (chưa dời), xét tâm tam giác, tâm cây và tâm khối va chạm
XOA=[[[-13900,3300],[-7005,3300],[-7005,2776],[-6900,2753],[-6330,2625],[-5790,2812],[-5230,2686],[-2880,2690],[-2880,1028],[-5170,1028],[-5170,790],[-6320,790],[-6600,718],[-7280,872],[-7317,1028],[-13900,1028]],[[-7600,2750],[-6900,2750],[-6330,2620],[-5790,2800],[-5000,2680],[-5000,4200],[-7600,4200]]]   # đa giác 2 : dãy v6 bắc Nguyễn Văn Tố, thay bằng quang_trung_bac_nha (vòng 14)
NAN=dict(xoa=XOA,c=[list(p) for p in CU],m=[-252,-148,148,252],b=BANG,f=[650,1500],z=-3.5,dau=[-17600,-16700])
def dich_cn(x,y):
  """phần dời bắc nam (dãy nhà Nguyễn Văn Tố, Canh Nông), giống hệt nanDoi trong v37/thanh_pho.js"""
  if x>-3072 or x<NAN['dau'][0]: return 0.
  d=y-I(x,CU); q=[float(I(x,[(r[0],r[i]) for r in NAN['b']])) for i in(1,2,3,4)]; m=NAN['m']; f0,f1=NAN['f']; k=min(1,max(0,(f1-abs(d))/(f1-f0)))*min(1,max(0,(x-NAN['dau'][0])/(NAN['dau'][1]-NAN['dau'][0])))
  return k*(q[0]-m[0] if d<=m[0] else q[3]-m[3] if d>=m[3] else float(np.interp(d,m,q))-d)
def dich_hbt(x,y):
  if not -3600<y<2276: return 0.
  g=I(y,HBT)*M; u=x-I(y,HBTX); mo=lambda a,b:min(1,max(0,(b-abs(u))/(b-a)))
  if u<=0: return g*mo(315,1000)
  h=80*min(1,max(0,(y+2100)/350),1)*min(1,max(0,(700-y)/250)) if -2100<y<700 else 0; xd=I(y,DTDX)-I(y,HBTX)      # đông : chuyển dần sang độ dời của Đoàn Thị Điểm
  t=min(1,max(0,(u-315)/(xd-125-315))); a=g+(h-g)*t if h else g*mo(315,1000)
  return a if u<xd else h*max(0,1-(u-xd)/800)
def dich(x,y): return x+dich_hbt(x,y),y+dich_cn(x,y)
if __name__=='__main__':
  O=sys.argv[1]; D=json.load(open(O+'/khoi_do.json')); n0=D.pop('nan',None)
  if n0:
    for i,*v in n0: D['he'][i:i+6]=v
  for e in D['da']:
    if 'p0' in e: e['p']=e.pop('p0')
    if 'mt0' in e: e['mt']=e.pop('mt0')
    if 's0' in e: e['s']=e.pop('s0')
  L=[]
  for e in D['da']:   # góc sau nhà 33 Quang Trung (sâu ĐOÁN) nằm trên bó vỉa nam Phạm Hồng Thái vừa đo : lùi 1,5 m
    if e.get('ma')=='QT33': e['p0'],e['s0']=e['p'],e['s']; e['p'],e['s']=[[[q[0],q[1]-60] if q[0]<-12100 and q[1]>-6700 else q for q in e[k]] for k in('p','s')]
  for e in D['da']:
    if (e.get('ma') or '')[:2] in('QT','TH','LT','BS','NV','CN','QB'): continue
    q=[[round(float(v),1) for v in dich(*p[:2])] for p in e['p']]; m=max(math.hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(q,e['p']))
    if m<1: continue
    e['p0'],e['p']=e['p'],q
    if e.get('mt'): a=e['mt']; e['mt0']=a; e['mt']=[round(float(v),1) for v in(*dich(*a[:2]),*dich(*a[2:]))]
    L.append((e.get('so') or e.get('ma') or '?',round((e['mt'][0]-e['mt0'][0])/M if e.get('mt') else m/M,1)))
  D['nan']=[]
  for i in range(0,(min(v[0] for v in D['heDay'].values()) if D.get('heDay') else len(D['he'])),6):
    v=D['he'][i:i+6]; q=[round(float(w),1) for j in(0,2,4) for w in dich(*v[j:j+2])]
    if max(abs(a-b) for a,b in zip(v,q))>=1: D['nan'].append([i,*v]); D['he'][i:i+6]=q
  json.dump(D,open(O+'/khoi_do.json','w'),separators=(',',':'),ensure_ascii=False)
  J=json.load(open(O+'/doi.json')); J['nan']=dict(NAN,xe={'cnD':(-4500,round(float(I(-4500,CND)))),'cnE':CNT[-1],'cnG':CNT[2],'cnQT':CNT[0],'cnT':(-16530,2995)}); json.dump(J,open(O+'/doi.json','w'),separators=(',',':'))
  print('dời',len(L),'nhà ở',O,':',L); print('Nguyễn Văn Tố, Canh Nông [x, mặt nhà bắc, nam dời] mét :',[(r[0],round((r[4]-252)/M,1),round((r[1]+252)/M,1)) for r in NAN['b']])
