# Hồ Bạch Đằng trong v37 : mặt bằng bờ hồ, bán đảo, công viên bắc, góc tây nam, dải bờ nam và đông → v37/tp/ho_bach_dang.json
# python3 so_do.py <gốc repo> [ảnh vệ tinh đã nắn, chỉ để soát, không đưa vào repo] ; cây đọc từ cay.json (cay_ve_tinh.py)
# Toạ độ chép tay từ ảnh vệ tinh qua ba khung ảnh B, D, T (điểm ảnh → toạ độ map). Các mảng không chồng nhau : cứ mảng khai trước thì thắng.
import sys,json,math,random,numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
G=sys.argv[1]; TP=G+'/v37/tp/'; HERE=G+'/outils/thanh_pho/ho_bach_dang/'
B=lambda *p:[(1900+5.75*x,21400-5.75*y) for x,y in p]
D=lambda *p:[(1900+3.125*x,-4300-3.125*y) for x,y in p]
T=lambda *p:[(1900+3.125*x,-10200-3.125*y) for x,y in p]
def tron(P,n=2):
  for _ in range(n):
    Q=[P[0]]
    for a,b in zip(P[:-1],P[1:]): Q+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
    P=Q+[P[-1]]
  return P
loi=lambda P,w:LineString(tron(P)).buffer(w/2,quad_segs=4,cap_style='round')
tr=lambda x,y,r,k=1:affinity.scale(Point(x,y).buffer(r,quad_segs=12),1,k)
def cung(x,y,r0,r1,a0,a1,n=14):
  a=np.radians(np.linspace(a0,a1,n)); return Polygon([(x+r1*math.cos(t),y+r1*math.sin(t)) for t in a]+[(x+r0*math.cos(t),y+r0*math.sin(t)) for t in a[::-1]])
# ---- vùng làm : đất giữa mép nước và vỉa hè các phố quanh hồ
J=json.load(open(TP+'thanh_pho.json')); V=json.load(open(TP+'via.json')); H=json.load(open(G+'/v31/ho/ho.json'))
def tg(a):
  q=np.array(a,float).reshape(-1,3,2); m=(q[:,:,0].max(1)>300)&(q[:,:,0].min(1)<17500)&(q[:,:,1].max(1)>-15000)&(q[:,:,1].min(1)<22000)
  return unary_union([p.buffer(.6,join_style='mitre') for p in shapely.polygons(q[m]) if p.area>1]) if m.any() else Polygon()
he=unary_union([tg(a) for a in V['he'].values()]+[tg(a[-1]) for a in V['xam']+V['lat']+V['nhua']]+[tg(V['duong'])]+[tg(c['r']) for c in J['cells'].values()]).buffer(2).buffer(-2)
ho=Polygon([p[:2] for p in H['nuoc']]).buffer(0); dat=unary_union([Polygon([p[:2] for p in q]).buffer(0) for q in H['dat']])
quanh=Polygon([(2040,-7900),(2040,-4850),(2380,-4480),(7200,-4400),(7200,-7900)]).union(Polygon([(2100,-13800),(4400,-14200),(9000,-14300),(17300,-11000),(17300,-3000),(12600,19800),(8800,20100),(5200,20900),(2020,21400),(2020,7620),(3300,7620),(3300,-4400),(16000,-3000),(16900,-7000),(2100,-7000)]).buffer(0))
V_=box(1950,-14300,17300,21500).difference(unary_union([he,ho.difference(dat),box(0,-4480,2380,7595),box(2000,-4700,3700,7595).difference(dat)])).buffer(-6).buffer(6)
hat=[(5000,18000),(2250,11000),(14000,8000),(11000,-12500),(2700,-9000),(5200,-7000),(2700,-6000),(3000,-13000)]
V_=unary_union([p for p in V_.geoms if p.area>2e4 and any(p.distance(Point(h))<250 for h in hat)])
# ---- mảng lát : [tên, vật liệu, hình]
cx,cy=5250,-6190; X,Y=7300,16070
bo_co=unary_union([Polygon(D((790,560),(800,500),(845,450),(880,452),(935,520),(915,590),(880,582),(820,585))),Polygon(D((782,665),(885,660),(895,720),(930,775),(880,785),(830,775),(795,735)))])
MANG=[('be_nuoc',tr(cx,cy,520)),
 ('co_day',bo_co),
 ('truc',Polygon([(2040,-6130),(4730,-6130),(4730,-6370),(2040,-6370)])),
 ('hong',unary_union([box(2040,-7330,3190,-4830).buffer(-30).buffer(30),box(3150,-6130,4420,-5945),box(3150,-6440,4300,-6370)])),
 ('hong',tr(cx,cy,690)),
 ('do',unary_union([loi(D((760,235),(815,240),(825,330),(840,420),(925,480)),170),loi(D((850,420),(780,500),(760,600)),100),loi(D((765,660),(785,740),(840,810),(880,870),(945,905),(1040,925),(1150,900),(1240,860),(1330,810),(1390,760),(1400,640),(1310,560),(1330,500),(1360,455),(1290,360),(1220,310),(1140,235)),135),loi(D((860,880),(910,960)),110),loi(D((1110,910),(1160,1010),(1205,1050)),110)])),
 ('nha_vuong',box(3560,-7060,3900,-6720)),
 # công viên bắc
 ('trang',tr(X,15455,205)),('tam',tr(X,Y,450)),('gach_hong',tr(X,Y,985)),
 ('cam',Polygon(B((867,1080),(1002,1080),(1013,1135),(1035,1175),(995,1215),(945,1232),(905,1220),(870,1195),(850,1170),(863,1130))).buffer(-20).buffer(20)),
 ('gach_hong',Polygon(B((868,1040),(1010,1040),(1008,1098),(866,1098)))),
 ('nen_trang',box(6980,17660,7595,18295).buffer(-40).buffer(40)),('vang',Polygon([(7290+600*math.cos(a)*(1.06 if i%2 else .92),17980+590*math.sin(a)*(1.04 if i%2 else .95)) for i,a in enumerate(np.linspace(0,2*math.pi,17)[:-1])])),
 ('bon_hoa',unary_union([LineString([(7293,18650),(7293,19130)]).buffer(62),LineString([(7293,17150),(7293,17310)]).buffer(62)])),
 ('xam',box(7010,16950,7575,19420)),('vang',tr(6224,17160,200,1.75)),
 ('dao_cau',unary_union([LineString([(6060,20010),(7050,19800)]).buffer(48),LineString([(7680,19620),(8680,19480)]).buffer(48)])),
 ('nhua',Polygon([(5000,20800),(5333,20466),(5563,20207),(6023,19948),(6655,19700),(7057,19316),(7575,19316),(7977,19440),(8782,19430),(9241,19600),(9400,20300),(6000,21000)])),
 ('cam',unary_union([tr(4410,19300,215),tr(5120,18370,110),box(2105,14700,2255,15450),box(2075,13930,2255,14180),Polygon(B((1785,1095),(1835,1095),(1858,1145),(1840,1168),(1775,1125)))])),
 ('gach_hong',unary_union([tr(9980,17360,205),tr(3530,17490,130)])),
 ('xam',tr(4490,16400,220)),
 ('xam',Polygon(B((1380,935),(1440,890),(1560,905),(1730,920),(1735,960),(1620,975),(1440,985),(1385,970))).buffer(-25).buffer(25)),
 ('loi',unary_union([loi(B(*p),w) for p,w in [
  (((150,185),(185,195),(202,235),(185,290),(172,340),(178,470),(183,560),(178,610),(195,640),(250,650),(290,690)),110),(((180,625),(130,615),(40,612)),100),(((190,198),(300,225),(370,245),(440,250),(580,285)),130),
  (((300,235),(315,300),(300,400),(270,440),(262,520),(270,570),(350,575),(420,580),(480,600),(530,635),(570,630),(590,590),(600,540),(600,490),(625,420),(650,340),(620,300),(580,285)),140),
  (((620,300),(680,320),(740,365),(800,400),(800,470),(850,545)),115),(((600,540),(700,545),(780,550),(860,560)),115),(((300,400),(330,435),(420,445),(480,420),(540,415),(612,450)),85),(((437,400),(430,445)),80),
  (((40,750),(150,760),(170,810),(175,870),(240,890),(330,860),(400,800)),100),(((290,690),(290,790),(370,810),(400,870),(450,870)),100),(((380,810),(400,780),(430,760),(470,770),(520,810),(540,840),(500,880),(450,870)),110),(((540,840),(640,800),(720,740)),90),(((600,715),(660,730),(720,720)),110),(((760,680),(770,620),(830,590)),90),
  (((1535,540),(1480,550),(1430,585),(1400,610),(1395,650),(1430,700),(1440,760),(1440,830),(1440,890)),115),(((1480,550),(1490,590),(1540,625),(1570,640),(1600,590),(1590,560)),95),(((1590,560),(1650,570),(1720,580),(1760,630),(1785,690),(1760,725),(1700,745),(1620,700),(1580,680),(1570,640)),115),(((1620,480),(1640,530),(1660,565)),110),
  (((1700,745),(1740,790),(1800,850),(1820,880),(1850,930),(1870,1000),(1875,1060),(1895,1130)),130),(((1785,700),(1820,790),(1835,850),(1820,880)),110),(((1735,940),(1790,900),(1830,890)),90),(((1395,650),(1300,660),(1180,690),(1050,660),(1000,620)),95),(((1440,830),(1300,850),(1180,870),(1090,890)),95),
  (((120,1040),(110,1130),(92,1180),(105,1240)),100)]]+[tr(1900+5.75*1575,21400-5.75*512,276+55).difference(tr(1900+5.75*1575,21400-5.75*512,276-50))])),
 # góc tây nam
 ('nha_be',unary_union([box(4060,-12300,4690,-10950),box(4690,-12220,4920,-11200)])),('quan',tr(5905,-12630,470)),
 ('hong',unary_union([Polygon(T((175,60),(320,55),(400,150),(180,160))),Polygon(T((170,450),(345,450),(345,550),(215,560),(170,540))),Polygon(T((1015,960),(1130,960),(1225,965),(1560,965),(1640,940),(1665,1000),(1630,1040),(1480,1050),(1330,1060),(1130,1030),(1020,1010)))])),
 ('tuong',tr(3050,-11140,140,1.65)),
 ('xam',unary_union([Polygon(T((1232,960),(1325,960),(1330,1190),(1230,1190))),Polygon(T((800,690),(980,690),(980,735),(800,735))),loi(T((195,150),(197,460)),110),box(3010,-11580,3075,-10690)])),
 ('loi',unary_union([loi(T(*p),w) for p,w in [(((345,520),(355,600),(385,640),(400,700),(430,740),(385,790),(395,870),(430,920),(480,960),(540,965),(600,960),(700,930),(750,905),(820,905),(890,930),(930,965),(990,990),(1030,985)),130),(((1095,380),(1080,620),(1070,800),(1080,965)),70)]]+[tr(1900+3.125*655,-10200-3.125*905,170),tr(1900+3.125*955,-10200-3.125*965,205)])),
 # bờ nam : khán đài tròn, sân nhỏ
 ('khan_dai',tr(11850,-11550,360)),('xam',unary_union([tr(8600,-12690,150),Polygon([(11080,-10760),(11900,-10560),(11950,-10760),(11140,-10960)])])),
 # bờ đông
 ('hong',unary_union([tr(15480,-3650,190),tr(14790,3250,170),tr(13750,9900,160)]))]
# ---- lối dạo men bờ : song song mép nước, cách 5 m, chừa chỗ đã lát
mep=ho.exterior.difference(dat.buffer(8)).difference(box(0,-4480,3300,7600)); dn=[p for p in getattr(mep,'geoms',[mep])]
dai_bo=shapely.simplify(ho.difference(dat).union(box(2380,-4480,3300,7595)),12).buffer(30).buffer(-30)
def men(cach,rong,vung): return dai_bo.buffer(cach+rong,quad_segs=5).difference(dai_bo.buffer(cach,quad_segs=5)).intersection(vung)
bac=box(1950,7600,17000,21500); nam=box(5250,-14300,17500,-8100).union(box(12000,-8100,17500,8000)); tn=box(1950,-10350,5000,-7750)
DAO=box(2300,-7900,7100,-4400)
MANG+=[('do',men(75,95,DAO.intersection(box(5400,-7900,7100,-4400)))),('loi',unary_union([men(200,125,bac),men(190,110,nam),men(230,115,tn),men(75,95,DAO.intersection(box(3150,-7900,5400,-7000)))]))]
MANG.append(('loi',unary_union([loi([(11850,-11900),(11820,-12250),(11700,-12500)],110),loi([(11950,-11200),(12050,-11000)],160),loi([(13950,-10250),(14150,-10650),(14320,-11000)],110),loi([(9900,-12500),(9950,-12900)],100)])))
kin=Polygon(); LOP={}
for ten,g in MANG:
  g=g.intersection(V_).difference(kin).buffer(-3).buffer(3)
  if g.is_empty: continue
  kin=kin.union(g); LOP[ten]=unary_union([LOP.get(ten,Polygon()),g])
co=V_.difference(kin).buffer(-1).buffer(1)
manh=unary_union([p for p in getattr(co,'geoms',[co]) if p.area<9000]); LOP['loi']=unary_union([LOP['loi'],manh]); co=co.difference(manh); LOP['co']=co   # vụn cỏ quá nhỏ : lát luôn
def tri(g):
  O=[]
  for p in getattr(g,'geoms',[g]):
    if p.geom_type!='Polygon' or p.area<150: continue
    for t in shapely.constrained_delaunay_triangles(p.simplify(3)).geoms:
      c=shapely.get_coordinates(t)[:3]
      if (c[1,0]-c[0,0])*(c[2,1]-c[0,1])-(c[1,1]-c[0,1])*(c[2,0]-c[0,0])<0: c=c[::-1]
      O+=np.round(c).astype(int).ravel().tolist()
  return O
def duong(g,ngan=60,sai=4):
  from shapely.ops import linemerge
  g=linemerge(g) if g.geom_type=='MultiLineString' else g; return [np.round(shapely.get_coordinates(l.simplify(sai))).astype(int).tolist() for l in getattr(g,'geoms',[g]) if l.geom_type=='LineString' and l.length>ngan]
lat=unary_union([LOP[k] for k in LOP if k not in('co','co_day','nha_be','be_nuoc','quan','bon_hoa','dao_cau')])
bo=lat.boundary.intersection(co.buffer(3)).intersection(V_.buffer(-8))
ke=unary_union([ho.difference(dat).boundary]).intersection(V_.buffer(12)).difference(box(0,-4470,3700,7590))
kq=dict(tam={k:tri(g) for k,g in LOP.items()},bo=duong(bo),ke=duong(ke,40,6))
# ---- cây, đèn, ghế
R=random.Random(12); C=json.load(open(HERE+'cay.json')) if len(sys.argv)<4 else []
import os
from shapely.prepared import prep
bai=unary_union([Polygon(B(*q)) for q in [((330,250),(420,250),(440,335),(340,330)),((285,430),(480,470),(470,545),(275,555)),((640,395),(700,440),(640,490)),((1340,760),(1430,760),(1435,900),(1370,920)),((60,95),(620,190),(600,235),(60,135)),((1240,335),(1600,405),(1770,440),(1750,480),(1590,450),(1240,370)),((1730,750),(1800,800),(1820,870))]]
  +[Polygon(T(*q)) for q in [((205,150),(520,150),(520,450),(205,450)),((430,740),(1080,690),(1080,960),(930,960),(800,890),(600,880),(480,950)),((1390,820),(1640,850),(1640,960),(1390,960)),((205,600),(480,600),(480,800),(290,800)),((980,420),(1100,420),(1100,700),(980,700))]]+[Polygon(D((1330,480),(1620,480),(1640,690),(1400,690)))])
rao=prep(kin.buffer(28).union(bai)); trongV=prep(V_.buffer(-35)); cay=[]; 
for x,y,t in C:
  p=Point(x,y)
  if trongV.contains(p) and not rao.contains(p): cay.append([x,y,t])
# liễu : hàng giữa lối dạo và mép nước
lieu=[]; rong=[]
for l in ke.geoms if hasattr(ke,'geoms') else [ke]:
  pass
from shapely.ops import linemerge
kl=linemerge(ke) if ke.geom_type!='LineString' else ke; nuoc=prep(ho.difference(dat)); lat_=prep(unary_union([LOP[k] for k in LOP if k in('cam','hong','xam','khan_dai','quan','gach_hong','nha_be')]).buffer(60)); lat2=prep(lat.buffer(14))
for l in getattr(kl,'geoms',[kl]):
  s=120.
  while s<l.length-60:
    a,b=l.interpolate(s-5),l.interpolate(s+5); nx,ny=-(b.y-a.y)/10,(b.x-a.x)/10; k=-1 if nuoc.contains(Point(a.x+nx*40,a.y+ny*40)) else 1; d=48+R.random()*22; x,y=a.x+k*nx*d,a.y+k*ny*d; p=Point(x,y)
    if V_.contains(p) and not lat_.contains(p) and not lat2.contains(p) and R.random()<.85:
      if R.random()<(.42 if x>13000 and y>-3000 else .24): lieu.append([round(x),round(y),round(6.2+R.random()*2.6,1),round(4.6+R.random()*2,1)])   # video flycam : liễu thưa, phần lớn là cây tán rộng ngả ra mặt nước
      else: rong.append([round(x),round(y),R.choice(['long_nao','sau','loc_vung','phuong','long_nao','bang','muong']),round(6.8+R.random()*2.6,1),round(7.4+R.random()*3,1)])
    s+=250+R.random()*130
cayg=[c for c in cay if all(math.hypot(c[0]-q[0],c[1]-q[1])>110 for q in lieu) and all(math.hypot(c[0]-q[0],c[1]-q[1])>170 for q in rong)]
LO=dict(bac=['sau','xa_cu','long_nao','phuong','hoa_sua','bang_lang','muong','sao_den','nhan','loc_vung','sau','phuong'],dao=['sau','long_nao','loc_vung','bang','sau','da_si','bang_lang'],nam=['phuong','sau','bang_lang','sao_den','muong','xa_cu','loc_vung','phuong','hoa_sua'],dong=['phuong','sau','bang','muong','bang_lang','loc_vung','hoa_sua'])
CAO=dict(xa_cu=1.35,sao_den=1.45,phuong=.86,da_si=1.05,bang_lang=1.05,muong=1.0)
def loai(x,y):   # cây cùng loài hay đứng cụm : chọn theo ô 14 m, thỉnh thoảng lẫn cây khác
  K=['sao_den','long_nao','sao_den'] if y>14300 and x<2900 else LO['dao' if DAO.contains(Point(x,y)) else 'bac' if y>13000 else 'dong' if x>13000 and y>-8000 else 'nam']; r=random.Random((x//550)*911+(y//550)*37); return K[int((r.random() if R.random()<.6 else R.random())*len(K))]
cayl=[]
for x,y,t in cayg:
  l=loai(x,y); k=max(5,1.1*t*(1.12 if l=='phuong' else .62 if l=='sao_den' else 1)*(.9+R.random()*.25)); cayl.append([x,y,l,round(min(15,t*CAO.get(l,1.05)*(.95+R.random()*.35)+.8),1) if not DAO.contains(Point(x,y)) else round(5.8+R.random()*2.4,1),round(k,1)])
kq.update(lieu=lieu,cay=cayl+rong,vung=[np.round(shapely.get_coordinates(p.simplify(30).exterior)).astype(int).tolist() for p in getattr(V_,'geoms',[V_])])
# đèn, ghế dọc lối : đi trên mép lối, đứng lùi vào cỏ
den=[];ghe=[]; mep_l=unary_union([LOP['loi'],LOP['do']]).union(LOP['xam'])
for i,l in enumerate(bo.geoms if bo.geom_type!='LineString' else [bo]): pass
bl=linemerge(bo); tranh=[(c[0],c[1]) for c in cayg+rong]+[(c[0],c[1]) for c in lieu]
xa=lambda x,y,P,d:all((x-a)**2+(y-b)**2>d*d for a,b,*_ in P)
for l in sorted(getattr(bl,'geoms',[bl]),key=lambda l:-l.length):
  s=100.
  while s<l.length-50:
    a,b=l.interpolate(s-6),l.interpolate(s+6); nx,ny=-(b.y-a.y)/12,(b.x-a.x)/12
    for k in(1,-1):
      if co.contains(Point(a.x+k*nx*26,a.y+k*ny*26)):
        nx*=k;ny*=k; x,y=a.x+nx*22,a.y+ny*22; g=math.degrees(math.atan2(-ny,-nx))
        if xa(x,y,den,800) and xa(x,y,tranh,45): den.append([round(x),round(y),round(g)])
        elif xa(x,y,ghe,620) and xa(x,y,den,120) and xa(x,y,tranh,45): ghe.append([round(a.x+nx*26),round(a.y+ny*26),round(g)])
        break
    s+=70
# bụi cây thấp, mảng lá đỏ rải trên cỏ gần lối đi
bui=[]; tr2=tranh+den+ghe; gan=lat.buffer(210); cp=prep(co.buffer(-45)); gp=prep(gan); x0,y0,x1,y1=V_.bounds
while len(bui)<150:
  x,y=R.uniform(x0,x1),R.uniform(y0,y1); p=Point(x,y)
  if cp.contains(p) and gp.contains(p) and xa(x,y,tr2,70) and xa(x,y,bui,300):
    for _ in range(R.choice([1,2,3,3,5])):
      a,b=x+R.uniform(-70,70),y+R.uniform(-70,70)
      if cp.contains(Point(a,b)) and xa(a,b,tr2,48): bui.append([round(a),round(b),round(R.uniform(.3,.75),2),int(R.random()<.28)])
kq.update(den=den,ghe=ghe,bui=bui)
json.dump(kq,open(TP+'ho_bach_dang.json','w'),separators=(',',':'))
print({k:len(v)//6 for k,v in kq['tam'].items()},'bờ lối',len(kq['bo']),'kè',len(kq['ke']),'cây',len(cayl)+len(rong),'liễu',len(lieu),'đèn',len(den),'ghế',len(ghe),os.path.getsize(TP+'ho_bach_dang.json')//1000,'kB')
import pickle,os; os.makedirs('/tmp/bd',exist_ok=True); pickle.dump(dict(V=V_,LOP=LOP,co=co,lat=lat),open('/tmp/bd/kq.pkl','wb'))
if len(sys.argv)>2:
  import cv2
  I=cv2.imread(sys.argv[2]); k=2; I=cv2.resize(I,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); I=(255*(I/255.)**.6).astype(np.uint8); q=lambda c:np.array([[(x-300)/10,(22000-y)/10] for x,y in c]).round().astype(np.int32)
  MAU=dict(co=(0,120,0),loi=(220,220,220),do=(80,80,220),hong=(160,140,255),cam=(0,120,255),vang=(60,230,255),be_nuoc=(255,160,0),xam=(150,150,150),gach_hong=(150,130,230))
  L=I.copy()
  for t,g in LOP.items():
    for p in getattr(g,'geoms',[g]):
      if p.geom_type=='Polygon' and t!='co': cv2.fillPoly(L,[q(p.exterior.coords)]+[q(r.coords) for r in p.interiors],MAU.get(t,(255,0,255)))
  I=cv2.addWeighted(I,.55,L,.45,0)
  for p in getattr(V_,'geoms',[V_]): cv2.polylines(I,[q(p.exterior.coords)],True,(0,255,255),2)
  for x,y,*t in cayg: cv2.circle(I,tuple(int(v) for v in q([(x,y)])[0]),max(3,int(t[0]*39/20)),(60,255,60),1)
  for x,y,*_ in lieu: cv2.circle(I,tuple(int(v) for v in q([(x,y)])[0]),7,(255,255,0),2)
  for x,y,*_ in den: cv2.circle(I,tuple(int(v) for v in q([(x,y)])[0]),3,(0,0,255),-1)
  cv2.imwrite('/tmp/bd/kt.jpg',I)
