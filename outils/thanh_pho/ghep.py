"""Nối thành phố vào map trường : toạ độ Hammer, map trường đúng tỉ lệ ; dãy nhà v6 phía tây được lùi về chỗ thật (doi.json, chạy doi.py trước) ; chỉ nắn vài mét ở các mối nối.
python3 -I ghep.py <repo> <v37/tp/>"""
import pickle,json,math,sys,os,base64,collections,hashlib,numpy as np,shapely
from shapely.geometry import Polygon,box,LineString,Point,MultiPolygon
from shapely import STRtree
from scipy.interpolate import RBFInterpolator
from scipy.spatial import HalfspaceIntersection,ConvexHull
from scipy.optimize import linprog
from pyproj import Transformer
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import nan_pho as NP_,doc_lap as DLP,vong as V1,thd_long as THL
import pyarrow.parquet as pq,shapely.ops
REPO,O=sys.argv[1:3]; D='/home/user/hd/data/'; os.makedirs(O,exist_ok=True)
B=pickle.load(open(D+'built2.pkl','rb')); U_=39.37
CRS='+proj=tmerc +lat_0=20.941625 +lon_0=106.336191 +k=1 +ellps=WGS84'
T=Transformer.from_crs(CRS,4326,always_xy=True); TI=Transformer.from_crs(4326,CRS,always_xy=True)
K=4353300.;kx=K*math.cos(math.radians(20.9418));th=math.radians(2.43)
def LL(lo,la):
  e=(np.asarray(lo)-106.3366481)*kx;n=(np.asarray(la)-20.941861)*K; return np.stack([1364+e*math.cos(th)+n*math.sin(th),1836-e*math.sin(th)+n*math.cos(th)],-1)
def H0(c): lo,la=T.transform(c[:,0],c[:,1]); return LL(lo,la)
# ---- kéo cong : [thật → trong map]
def line(name,cl=None):
  L=[shapely.transform(r['l'],H0) for r in B['roads'] if r['n']==name]; return shapely.line_merge(shapely.union_all(L))
def along(L,p,d,s):   # điểm trên phố, cách p một đoạn d, về phía bắc (s=1) hay nam (-1)
  L=min(getattr(L,'geoms',[L]),key=lambda g:g.distance(Point(p))); c=L.project(Point(p)); a,b=L.interpolate(c+d),L.interpolate(max(0,c-d)); q=a if (a.y-b.y)*s>0 else b; return (q.x,q.y)
DOI=json.load(open(O+'/doi.json')); gx,gy=DOI['goc']; tx,ty=DOI['toi']; cq,sq=math.cos(math.radians(DOI['quay'])),math.sin(math.radians(DOI['quay']))
def lui(p): p=np.asarray(p,float); x,y=p[...,0]-gx,p[...,1]-gy; return np.stack([tx+cq*x-sq*y,ty+sq*x+cq*y],-1)
QT=(-8992.9,2510.8); HB=(-5655.7,2325.6)
qt,hb=line('Phố Quang Trung'),line('Phố Hai Bà Trưng')
def gan(L,p):   # điểm thật gần nhất → đúng đầu phố của map
  p=lui(p); q=shapely.ops.nearest_points(L,Point(p))[0]; return ((q.x,q.y),tuple(p))
cnE=lui((-2877,1836)); hbm=tuple(lui((-2877-(-5632+5655.7)/cq*-1,1836)))
tay=line('Phố Nguyễn Văn Tố') if any(r['n']=='Phố Nguyễn Văn Tố' for r in B['roads']) else line('Đường Nguyễn Văn Tố')
CT=[(QT,tuple(lui((gx,gy)))),gan(tay,(-13840,1836)),gan(tay,(-10000,1836)),gan(qt,(-5890,3600)),gan(qt,(-6612,75)),
    (HB,hbm),(along(hb,HB,2750,-1),)*2,((-3072,2147),(-3072,1836)),((-2372,-900),(-2230,-900)),((-2529,-2270),(-2500,-2270)),((-2897,-5741),(-2897,-5741)),
    ((1577,-5364),(1364,-5364)),((1361,7600),(1364,7600)),((-14327,-3000),(-14327,-3000)),((-8000,7000),(-8000,7000)),((-3000,6000),(-3000,6000)),((-10500,-3600),(-10500,-3600))]
print([(np.round(a).tolist(),b) for a,b in CT])
src=[a for a,b in CT]; dis=[(b[0]-a[0],b[1]-a[1]) for a,b in CT]
for y in (-4000,-2000,0,1836,3000,4500,6000): src.append((1700,y)); dis.append((0,0))   # Thanh Niên trước trường : đúng tỉ lệ, đứng yên
for y in list(range(9500,30000,2500)): src.append((1500,y)); dis.append((0,0))
for y in (-9500,-12000,-15000): src.append((1650,y)); dis.append((0,0))
for a in np.linspace(0,2*math.pi,48,endpoint=False): 
  for r in (25000,31000): src.append((-5000+r*math.cos(a),1500+r*math.sin(a))); dis.append((0,0))
for x in (6000,12000,18000):
  for y in range(-20000,20001,5000): src.append((x,y)); dis.append((0,0))
src=np.array(src,float); u,ix=np.unique(src.round(),axis=0,return_index=True); rb=RBFInterpolator(src[ix]/1e4,np.array(dis,float)[ix],kernel='linear',smoothing=0)
def W(p):
  p=np.asarray(p,float); r=np.hypot(p[:,0]+5000,p[:,1]-1500); k=np.clip((30000-r)/6000,0,1); q=p.copy(); m=k>0
  if m.any(): q[m]+=rb(p[m]/1e4)*k[m,None]
  return q.round(1)
Hm=lambda c:W(H0(c)); tr=lambda g:shapely.transform(g,Hm)
dens=lambda g,s:shapely.segmentize(g,s)
# ---- map trường
R=REPO+'/v14/'; m=json.load(open(R+'map.json')); bb=base64.b64decode(open(R+'map.txt').read()); C=m['collision']
I=np.frombuffer(bb,np.float32,C['count']*7,C['offset']).reshape(-1,7); NP=np.frombuffer(bb,np.int32,C['count']*7,C['offset']).reshape(-1,7)[:,6]
PL=np.frombuffer(bb,np.float32,C['planes']*4,C['planeOffset']).reshape(-1,4).copy(); ST=np.r_[0,np.cumsum(NP)]; I=I.copy(); I0=I[:,:6].copy(); LUI=set(DOI['khoi']); DN={}
for i in LUI:   # khối của dãy nhà v6 : quay + dời
  c=lui([(I0[i,x],I0[i,y]) for x in(0,3) for y in(1,4)]); dn=np.subtract(NP_.dich(*((c.min(0)+c.max(0))/2)),(c.min(0)+c.max(0))/2); c=c+dn; DN[i]=dn; I[i,[0,1]]=c.min(0); I[i,[3,4]]=c.max(0); P=PL[ST[i]:ST[i+1]]
  nx,ny=cq*P[:,0]-sq*P[:,1],sq*P[:,0]+cq*P[:,1]; P[:,0],P[:,1]=nx,ny; P[:,3]+=nx*(tx-cq*gx+sq*gy+dn[0])+ny*(ty-sq*gx-cq*gy+dn[1])
land=[];landD=[];wat=[]   # landD : dãy nhà v6 đã dời và nắn (mặt đất, đường, vỉa hè ở đó do ghep + via làm)
DECO=[(-14184,-13840,1260,2410),(-6430,-5320,3512,3765),(-7170,-6060,-122,130)]   # phố ngang giả ở đầu NVT, QT : bỏ
XOA_=shapely.union_all([Polygon(p) for p in NP_.XOA])
def indeco(c): return any(c[0]>a and c[0]<b and c[1]>d and c[1]<e for a,b,d,e in DECO)
for gi,g in enumerate(m['groups']):
  if g.get('model'): continue
  p=np.frombuffer(bb,np.float32,g['count']*3,g['offset']).reshape(-1,3,3); q=p[:,:,[0,2]]*[1,-1]; z=p[:,:,1]
  ar=abs((q[:,1,0]-q[:,0,0])*(q[:,2,1]-q[:,0,1])-(q[:,1,1]-q[:,0,1])*(q[:,2,0]-q[:,0,0]))/2
  k=(ar>60)
  if g['tex']=='R7_GRASS': continue
  dd=np.array([indeco(a.mean(0)) for a in q]); mv=np.zeros(len(q),bool); rr=DOI['tam'].get(str(gi),[])
  for t0,n in zip(rr[::2],rr[1::2]): mv[t0:t0+n]=1
  q0=q; q=np.where(mv[:,None,None],lui(q),q)
  cu_=q0[:,:,:].mean(1); bo_=mv&shapely.contains_xy(XOA_,cu_[:,0],cu_[:,1])   # nhà v6 đã bỏ : trả chỗ cho khối thô vệ tinh
  for i_ in np.nonzero(mv)[0]: q[i_]=[NP_.dich(*v) for v in q[i_]]
  for a,zz,de,dm in zip(q[k],z[k],dd[k]|bo_[k],mv[k]):
    if g['tex']=='R4_WATER': wat.append(Polygon(a))
    elif zz.max()>=15 and not de and not(dm and g['tex'] in('PAVEMENT001','SOL_CARROUGE','OPT_CUGROUNDA','SILO2_WET1B','SOL_HEXGRIS')): (landD if dm else land).append(Polygon(a))
mapland=shapely.union_all(land,grid_size=.25).buffer(60,join_style='mitre').buffer(-60,join_style='mitre').difference(shapely.union_all([box(-3526,1904,-3072,3392),box(-3072,1984,-2872,3392),box(-3240,1535,-3072,1690),box(-2960,3085,-1820,3392)])); wat=shapely.union_all(wat,grid_size=.25)
print('mapland',mapland.bounds,mapland.area/1e6)
HO=json.load(open(REPO+'/v31/ho/ho.json')); lake=Polygon([p[:2] for p in HO['nuoc']]).buffer(0); dat=shapely.union_all([Polygon([p[:2] for p in q]).buffer(0) for q in HO['dat']])
L_=shapely.union_all([lake,wat]).buffer(4).buffer(-4).difference(shapely.union_all([dat,mapland]))
TRUONG=shapely.union_all([box(-3425,-830,1100,1690),box(-2872,1690,1100,3392)]); mask=shapely.union_all([mapland,TRUONG]); maskN=shapely.union_all([mask,shapely.union_all(landD,grid_size=.25).buffer(60,join_style='mitre').buffer(-60,join_style='mitre')])
# ---- đường
zone=shapely.transform(dens(B['zone'],30),Hm).buffer(0)
rs=[]; CNL=[LineString(NP_.CNT),LineString([*NP_.CND,(-3000,1836)])]
rs+=[(l,w,dict(n='Phố Canh Nông',c='residential',w=w/U_,one=True)) for l,w in zip(CNL,(240.,242.))]   # từ ngõ đến Quang Trung : theo số đo (nan_pho.py)
# Hai Bà Trưng, đoạn Thị Sách → Trần Hưng Đạo : trục OSM lệch tới 5 m, dời các nút về giữa hai dãy mặt tiền đo trên Street View (hai_ba_trung/sv_pho.py), các phố ngang đi theo
SUA=[((-6253,-5535),(-6379,-5686)),((-6315,-6859),(-6502,-6685)),((-6694,-8883),(-6767,-8874)),((-7032,-11743),(-7085,-11743)),
  ((-14332,2886),(-14442,2893)),((-12292,-10661),(-12383,-10571)),((-11163,-6624),(-11238,-6559)),
  ((-18512,-8129),(-18486,-8075)),((-17292,-8631),(-17338,-8547)),((-16728,-6346),(-16950,-6443)),((-15290,-9466),(-15267,-9410)),((-9605,-11856),(-9573,-11783)),((-7196,-12875),(-7153,-12774)),((-5250,-13696),(-5226,-13578)),((-1902,-13964),(-1893,-13844)),((-1108,-14023),(-1100,-13913))]   # hai nút cuối : Quang Trung ở Trần Hưng Đạo, Phạm Hồng Thái (quang_trung.mjs)
# dòng cuối : tim đường Trần Hưng Đạo dời 1,5 – 3 m lên bắc, đầu phố Tô Hiệu theo ảnh Street View chính thức 6/2025 (bản trước dời nhầm 4,4 m sang tây : mảng xám trên vệ tinh là tường hông VPBank, không phải lòng đường)
SUA+=[((-24097,14019),(-24090,13959)),((-21293,14421),(-21286,14361)),((-24412,17015),(-24435,17229)),((-24443,17311),(-24435,17229)),((-24634,19126),(-24630,19086)),((-25025,17090),(-25039,17223)),((-26389,17004),(-26403,17137)),((1367,20477),(1367,20368)),((-782,20933),(-782,20824)),((-19588,-18557),(-19516,-18550))]   # miệng ngõ hai bên Hồng Quang, ngõ cạnh khách sạn Thanh Niên : theo khe giữa các nhà trên dãy ảnh 6/2025
SUA+=[((25281,-5451),(25480,-5330)),((25092,-4910),(25290,-4790)),((49277,1675),(49440,1675)),((49210,1318),(49400,1318)),((49031,360),(49240,360)),((48670,-1574),(48850,-1574))]   # đầu phố Tống Duy Tân, phố Nguyễn Hữu Cầu gần cầu Phú Lương : theo ảnh vệ tinh
def sua(c):
  c=c.copy()
  for a,b in SUA: c[np.hypot(*(c-np.array(a)).T)<25]=b
  return c
NUT_=[]   # nút đầu phố đã nắn : [cũ, mới], để các phố khác nối vào đi theo
def nan(l,ten):
  c=shapely.get_coordinates(dens(l,300)); d=np.array([NP_.tim(ten,*p) for p in c]); NUT_.extend((tuple(c[i]),tuple(c[i]+d[i])) for i in range(len(c)) if np.hypot(*d[i])>1 and any(np.hypot(*(c[i]-v))<1 for v in shapely.get_coordinates(l))); return LineString(c+d).simplify(1.5)
for r in B['roads']:
  l=tr(dens(r['l'],12)); l=shapely.transform(l.simplify(4),sua)
  if r['n']=='Phố Canh Nông': l=l.difference(box(-9200,1000,-2900,3300))
  if r['n'] in NP_.PHO_NAN and l.geom_type=='LineString' and not l.is_empty: l=nan(l,r['n'])
  if l.is_empty: continue
  if r['n']=='Đường Thanh Niên':   # hai làn đông, tây nhập vào con phố một làn của map
    def nhap(c):
      c=c.copy()
      for i,(x,y) in enumerate(c):
        if 1650<x<2500 and (7000<y<11500 or -9500<y<-4700):
          k=np.clip((abs(y-1300)-(6300 if y>0 else 6664))/(3400),0,1); k=k*k*(3-2*k); c[i,0]=1450+(x-1450)*k
      return c
    l=shapely.transform(dens(l,300),nhap)
  if 'Trần Hưng Đạo' in (r['n'] or '') and l.intersects(box(-21700,-14500,-1000,-6400)): r=dict(r,w=10.4)   # mặt đường 10,4 m, đo trên ảnh vệ tinh (tran_hung_dao.mjs)
  if r['n']=='Phố Hai Bà Trưng' and l.bounds[3]<-2000: r=dict(r,w=5.28)   # từ Thi Sách về Trần Hưng Đạo : lòng đường 5,28 m, đo trên 34 ảnh Street View 2019
  if not l.is_empty and l.geom_type=='LineString' and min(np.hypot(*(shapely.get_coordinates(l)-np.array(q)).T).min() for q in((-14410,2891),(-4239,2036)))<40 and r['n'] not in('Phố Nguyễn Văn Tố','Phố Canh Nông'): r=dict(r,w=3.)   # hai ngõ phía bắc : khe giữa hai nhà đầu ngõ chỉ rộng 4 m (nguyen_van_to.mjs)
  rs.append((l,float(r['w'])*U_,r))
def theo_nut(c,n):   # đầu phố khác nối vào phố vừa nắn
  c=c.copy()
  for i in(0,-1):
    for u,v in NUT_:
      if np.hypot(*(c[i]-u))<30: c[i]=v; break
  return c
rs=[(l if r['n'] in NP_.PHO_NAN or r['n'] in('Phố Quang Trung','Phố Canh Nông') or l.geom_type!='LineString' else shapely.transform(l,lambda c:theo_nut(c,r['n'])),w,r) for l,w,r in rs]
rs=V1.nan_rs(DLP.nan_rs(rs))   # quảng trường Độc Lập : vòng xoay, đầu các phố (doc_lap.py)
# phố đã đo : lòng đường và vỉa hè theo bảng bề rộng (nan_pho.py), hai bên không đều nhau ; chỗ ngoài bảng giữ bề rộng của OSM
def cat_dai(l,n,kieu):
  if n=='Phố Canh Nông': ma,tr=('cnt' if l.centroid.x<-5607 else 'cnd'),0
  else: ma,tr=NP_.TEN[n]
  c=shapely.get_coordinates(dens(l,60)); v=c[:,tr]; lo,hi=NP_.MAT[ma][0][0],NP_.MAT[ma][-1][0]; trong=(v>=lo-1)&(v<=hi+1)&(np.abs(c[:,0]+9000)<10000)&(c[:,0]<-2160) if ma not in('pht','dl') else np.ones(len(c),bool)
  if ma in('nvt','hbt','dtd','ts') : trong&=(c[:,1]>-2300 if ma!='ts' else c[:,0]<-2450)
  o=[];g=[];j=0
  while j<len(c):
    k=j
    while k+1<len(c) and trong[k+1]==trong[j]: k+=1
    e=c[j:k+1] if not trong[j] else c[max(j,0):k+1]
    if trong[j] and len(e)>1: a,b=NP_.dai(e,ma,tr,kieu); o.append(shapely.union_all([Polygon([a[i],a[i+1],b[i+1],b[i]]).convex_hull for i in range(len(a)-1)]))
    if not trong[j]: e=c[max(j-1,0):k+2]; g.append(LineString(e) if len(e)>1 else Point(e[0]))
    j=k+1
  return o,g
def do_rong(l,w,r,them):
  if r['n']=='Phố Canh Nông' and l.centroid.x<-3000 or r['n'] in NP_.TEN and (r['n']!='Phố Thi Sách' or l.centroid.x<-2500):
    o,g=cat_dai(l,r['n'],1 if them else 0); u=shapely.union_all([*o,*(x.buffer(w/2+them,quad_segs=4) for x in g)]); return shapely.union_all([u.buffer(1).buffer(-1),*( [Point(p).buffer(w/2,quad_segs=4) for p in(l.coords[0],l.coords[-1])] if not them else [])])
  return l.buffer(w/2+them,quad_segs=4)
V1.RONG=lambda l,w,r:do_rong(l,w,r,0)
surf=shapely.union_all([do_rong(l,w,r,0) for l,w,r in rs]).intersection(zone)
wk=shapely.union_all([do_rong(l,w,r,100 if r['c'] not in('residential','living_street','unclassified') else 45) for l,w,r in rs]).intersection(zone)
surf=shapely.union_all([surf.difference(shapely.union_all([DLP.VUNG,V1.V])),DLP.DUONG,V1.long_duong(rs)]).difference(NP_.hbt_dao()); wk=wk.difference(V1.NGO).union(DLP.VUNG).union(V1.V)      # hai chỗ giữ đúng hình đo : quảng trường Độc Lập, vòng 1 quanh trường
# ---- sông hồ khác
w=[shapely.from_wkb(x) for x in pq.read_table(D+'water.parquet',columns=['geometry'])['geometry'].to_pylist()]
w=[g for g in w if g.geom_type.endswith('Polygon') and g.area<.01]
w=[shapely.transform(shapely.segmentize(g,3e-4),lambda c:W(LL(c[:,0],c[:,1]))).buffer(0) for g in w]
w=[g for g in w if g.intersects(zone) and g.intersection(lake).area<.3*g.area and g.area>4e5 and not g.intersects(Point(19500,-17000).buffer(400))]      # hồ Nguyễn Thiện Thuật : vẽ riêng, v37/cong_trinh/tam_giang.js
song=shapely.union_all(w).intersection(zone).simplify(12).difference(shapely.union_all([mask.buffer(200),lake.buffer(300),dat.buffer(300)]))
nuoc=shapely.union_all([song,L_,*[Polygon(k).buffer(0) for k in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/kenh_them.json'))['kenh']]])      # kênh giữa phố Lê Thanh Nghị (vòng 23)
# ---- nhà
blk=[];st=collections.Counter(); sp=surf; V1_=V1.V.buffer(-12); shapely.prepare(V1_); GAN_DO=shapely.union_all([DLP.VUNG,*(v.V for v in V1.VS[2:])]).buffer(200); shapely.prepare(GAN_DO); shapely.prepare(sp); shapely.prepare(mask); shapely.prepare(maskN); shapely.prepare(nuoc); shapely.prepare(zone)
C0=np.array([[q['x'],q['y']] for q in B['out']]); A0=np.array([q['a'] for q in B['out']]); e=np.stack([np.cos(A0),np.sin(A0)],1); f=np.stack([-e[:,1],e[:,0]],1)
c0=Hm(C0); ex=(Hm(C0+e*2)-Hm(C0-e*2))/4; fy=(Hm(C0+f*2)-Hm(C0-f*2))/4
det=ex[:,0]*fy[:,1]-ex[:,1]*fy[:,0]; print('det',np.percentile(det/U_**2,[0,1,5,50,99,100])); assert det.min()>0
def rect(x,y,w,d,a):
  c,s=math.cos(a),math.sin(a); return Polygon([(x+i*w/2*c-j*d/2*s,y+i*w/2*s+j*d/2*c) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
reg=json.load(open(D+'ma.json')) if os.path.exists(D+'ma.json') else None
AL='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
def code(s): v=int(hashlib.sha1(s.encode()).hexdigest(),16); return ''.join(AL[(v>>(5*i))&31] for i in range(6))
Qs=[]; TH0=[]
for i,q in enumerate(B['out']): n=np.hypot(*ex[i]); TH0.append([*NP_.dich(*c0[i]),q['w']*n,q['d']*det[i]/n,math.atan2(ex[i,1],ex[i,0])])
# nhà khối dọc các phố đã đo : xoay song song với phố, đưa mặt tiền về đúng khoảng cách đo được (nhà hàng đầu, dời không quá 4 m)
R0=[rect(*t) for t in TH0]; T0=STRtree(R0); SNAP=[]
for l,w,r in rs:
  if r['n'] not in NP_.TEN or r['n']=='Phố Hai Bà Trưng' or l.bounds[0]>-2600: continue
  ma,tr=NP_.TEN[r['n']]; c=shapely.get_coordinates(dens(l,60)); c=c if c[-1][tr]>c[0][tr] else c[::-1]; L0=LineString(c)
  for i in T0.query(L0.buffer(600),'intersects'):
    x,y,wd,dp,a=TH0[i]; s0=L0.project(Point(x,y))
    if not 60<s0<L0.length-60: continue
    A,B_=[np.array(L0.interpolate(s0+d).coords[0]) for d in(-60,60)]; t=(B_-A)/np.hypot(*(B_-A)); nn=np.array([-t[1],t[0]]); P=np.array(L0.interpolate(s0).coords[0]); h=1 if (np.array([x,y])-P)@nn>0 else -1
    ph=math.atan2(t[1],t[0]); da=(ph-a+math.pi/4)%(math.pi/2)-math.pi/4; a2=a+da if abs(da)<.26 else a
    if P[tr]<NP_.MAT[ma][0][0]-1 and ma!='dl' and ma!='pht': continue
    muc=np.interp(P[tr],[e[0] for e in NP_.MAT[ma]],[e[3 if h>0 else 4] for e in NP_.MAT[ma]])*U_; g=rect(x,y,wd,dp,a2); truoc=((shapely.get_coordinates(g)-P)@nn*h).min(); D_=muc-truoc
    if abs(D_)>158: continue
    if D_<-20:   # kéo ra phía phố : chỉ khi không có nhà nào đứng trước
      dai_=g.exterior.coords; st_=shapely.union_all([g,rect(x+nn[0]*h*D_,y+nn[1]*h*D_,wd,dp,a2)]).convex_hull.difference(g.buffer(3))
      if any(k!=i and st_.intersection(R0[k]).area>.15*st_.area for k in T0.query(st_,'intersects')): continue
    if not any(k==i for k,*_ in SNAP): SNAP.append((i,D_/U_,r['n'])); TH0[i]=[x+nn[0]*h*D_,y+nn[1]*h*D_,wd,dp,a2]
for ten in sorted({s[2] for s in SNAP}): v=np.abs([s[1] for s in SNAP if s[2]==ten]); print('nhà khối theo mặt phố',ten,len(v),'nhà, dời trung vị %.1f m, lớn nhất %.1f m'%(np.median(v),v.max()))
for i,q in enumerate(B['out']):
  x,y,wd,dp,a=TH0[i]
  g=rect(x,y,wd,dp,a)
  if maskN.intersection(g).area>.04*g.area: st['trong map']+=1; continue
  if DLP.VUNG.intersection(g).area>.3*g.area: st['quảng trường']+=1; continue
  if nuoc.intersection(g).area>.5*g.area: st['nuoc']+=1; continue
  for _ in range(24):      # vòng 1 : khối thô lấn vỉa hè đã đo thì lùi vào trong (tối đa 4,9 m)
    it=V1_.intersection(g)
    if it.area<.02*g.area: break
    v=np.array([x,y])-np.array(it.centroid.coords[0]); v/=np.hypot(*v)+1e-6; x+=v[0]*8; y+=v[1]*8; g=rect(x,y,wd,dp,a); st['bước lùi vòng 1']+=1
  for _ in range(14):
    it=sp.intersection(g)
    if it.area<(min(.02*g.area,900) if GAN_DO.intersects(g) else .02*g.area): break      # quanh các phố đã đo : không để lấn quá 0,6 m²
    v=np.array([x,y])-np.array(it.centroid.coords[0]); v/=np.hypot(*v)+1e-6; x+=v[0]*10; y+=v[1]*10; wd*=.96; dp*=.96; g=rect(x,y,wd,dp,a)
  else: st['tren duong']+=1; continue
  if maskN.intersection(g).area>.04*g.area: continue
  s=q['id'] or f"suy:{q['x']:.0f}:{q['y']:.0f}"
  blk.append([round(x),round(y),round(wd),round(dp),round(a,3),round(q['h']*U_),int(hashlib.sha1(s.encode()).hexdigest()[:4],16),code(s)]); Qs.append(g)
print('nhà',len(blk),st)
# ---- mặt đất
lop={}
HOKIN=shapely.union_all([L_,box(2140,-4700,3640,7590)]).difference(dat)   # không có đường nào trong hồ
road=surf.difference(shapely.union_all([mask,HOKIN])).simplify(4); walk=wk.difference(shapely.union_all([mask,nuoc])).simplify(6)
trong_=shapely.union_all([box(-3526,-900,-3072,3392),box(-2960,2100,-2600,3392),box(-2960,3085,-1820,3392)])   # chỗ trống sau nhà trong khu trường
dat_=zone.difference(shapely.union_all([shapely.union_all([mapland,TRUONG.difference(trong_)]).buffer(-8),nuoc,dat])).simplify(4)
O_=12288; cells=collections.defaultdict(lambda:dict(d=[],h=[],r=[],n=[],k=[]))
def tri(g):
  V=[]
  for p in getattr(g,'geoms',[g]):
    if p.geom_type!='Polygon' or p.area<200: continue
    for t in shapely.constrained_delaunay_triangles(p).geoms:
      c=shapely.get_coordinates(t)[:3]
      if (c[1,0]-c[0,0])*(c[2,1]-c[0,1])-(c[1,1]-c[0,1])*(c[2,0]-c[0,0])<0: c=c[::-1]
      V+=np.round(c).astype(int).ravel().tolist()
  return V
x0,y0,x1,y1=zone.bounds
for i in range(int(x0//O_),int(x1//O_)+1):
  for j in range(int(y0//O_),int(y1//O_)+1):
    bx=box(i*O_,j*O_,(i+1)*O_,(j+1)*O_)
    for k,g in dict(d=dat_,h=walk,r=road,n=song).items():
      v=tri(g.intersection(bx).buffer(0))
      if v: cells[f'{i},{j}'][k]=v
for b in blk: cells[f'{b[0]//O_},{b[1]//O_}']['k'].append(b)
# ---- vách bờ nước (nhìn) và tường chặn (va chạm)
def edges(g):
  o=[]
  for p in getattr(g,'geoms',[g]):
    if p.geom_type!='Polygon': continue
    for r in [p.exterior,*p.interiors]:
      c=shapely.get_coordinates(r); o+=[(*a,*b) for a,b in zip(c[:-1],c[1:]) if np.hypot(*(a-b))>1]
  return [(*(a+(b-a)*i/n),*(a+(b-a)*(i+1)/n)) for e in o for a,b in[(np.array(e[:2]),np.array(e[2:]))] for n in[max(1,math.ceil(np.hypot(*(b-a))/1500))] for i in range(n)]
Q=box(1000,-4702,3640,7596)
bo=[e for e in edges(nuoc) if not Q.contains(LineString([e[:2],e[2:]]).centroid) and not zone.exterior.distance(LineString([e[:2],e[2:]]).centroid)<5]
chan=[e for e in edges(nuoc.difference(surf.buffer(20))) if not Q.contains(LineString([e[:2],e[2:]]).centroid)]+edges(zone.simplify(150))
# tường sau lưng khu trường, chừa lối ra phố Chu Văn An
rao=[(-3430,-900,-2432,-900),(-2048,-900,240,-900),(-3430,-900,-3430,1540),(-2880,2130,-2880,3396),(-2880,3396,240,3396)]
# ---- lưng nhà của map (map cũ chỉ vẽ mặt trước)
lung=[]
for i in range(C['count']):
  a=I[i]; s=a[3:6]-a[:3]
  if a[5]>1000 or a[0]<-50000 or s[0]<70 or s[1]<70 or s[2]<70 or a[2]>330 or a[5]<100: continue
  cx,cy=(a[0]+a[3])/2,(a[1]+a[4])/2
  if -2070<cx<1100 and -120<cy<1560: continue        # trường
  if cx>1100: continue
  if indeco(((I0[i,0]+I0[i,3])/2,(I0[i,1]+I0[i,4])/2)): continue
  P=PL[ST[i]:ST[i+1]]
  hs=np.c_[P[:,:3],-(P[:,3]-(4 if i in LUI else 1))]     # thu vào 1 đơn vị ; nhà đã nắn : 4, và từng góc đi theo hình vẽ
  r=linprog([0,0,0,-1],A_ub=np.c_[P[:,:3],np.ones(len(P))],b_ub=P[:,3]-1,bounds=[(None,None)]*3+[(0,None)])
  if r.status or r.x[3]<8: continue
  V=HalfspaceIntersection(hs,r.x[:3]).intersections; h=ConvexHull(V)
  if i in LUI: V[:,:2]=[NP_.dich(*(v-DN[i])) for v in V[:,:2]]; V[:,2]+=NP_.NAN['z']
  for sx,eq in zip(h.simplices,h.equations):
    if eq[2]<-.9: continue
    t=V[sx]; 
    if np.dot(np.cross(t[1]-t[0],t[2]-t[0]),eq[:3])<0: t=t[::-1]
    lung.append(np.round(t,1).ravel().tolist()+[int(cx//240+cy//240)%10])
names=sorted({r['n'] for *_,r in rs if r['n']}); ni={n:i for i,n in enumerate(names)}
THT=THL.T.buffer(320)      # Trần Hưng Đạo : vạch sơn ở cot_pho.py
rong_that=lambda l,w,r: 6.5*U_ if r['n']=='Phố Nguyễn Văn Tố' and l.centroid.x>-16600 else 8.6*U_ if r['n']=='Đại lộ Trần Hưng Đạo' and THT.contains(l) else w   # bề rộng đã đo, để ô tô được chạy (xe_duong.js)
duong=[[ni[r['n']],round(rong_that(l,w,r)/2),np.round(shapely.get_coordinates(l)).astype(int).ravel().tolist()] for l,w,r in rs if r['n']]
vach=[np.round(shapely.get_coordinates(l)).astype(int).ravel().tolist() for l0,w,r in rs if not r['one'] and w>220 and r['n'] not in NP_.TEN for d in[l0.difference(shapely.union_all([mask,DLP.VUNG,V1.V,*([THT] if r['n']=='Đại lộ Trần Hưng Đạo' else [])]))] for l in getattr(d,'geoms',[d]) if l.length>300]
SAN=[(-3526,1984,-2872,3392),(-3526,1690,-3072,1984),(-3526,-900,-3205,1690),(-3240,1545,-3072,1690),(-3240,-900,-3072,-112)]
IN=lambda E:[np.round(e).astype(int).tolist() for e in E]
J=dict(o=O_,cells=cells,bo=IN(bo),chan=IN(chan),rao=rao,lung=lung,ten=names,duong=duong,vach=vach,san=SAN,bien=[round(v) for v in zone.bounds])
json.dump(J,open(O+'/thanh_pho.json','w'),default=int,ensure_ascii=False,separators=(',',':'))
print('ô',len(cells),'bờ',len(bo),'chặn',len(chan),'lưng',len(lung),os.path.getsize(O+'/thanh_pho.json')/1e6)
# ---- hình kiểm tra
from PIL import Image,ImageDraw
X0,X1,Y0,Y1,S=-21000,6000,-10000,13000,14
im=Image.new('RGB',((X1-X0)//S,(Y1-Y0)//S),'#cfe');d=ImageDraw.Draw(im)
def pol(g,c):
  for p in getattr(g,'geoms',[g]):
    if p.geom_type=='Polygon':
      for t in shapely.constrained_delaunay_triangles(p).geoms: d.polygon([((x-X0)/S,(Y1-y)/S) for x,y in shapely.get_coordinates(t)[:3]],fill=c)
bxx=box(X0,Y0,X1,Y1)
for g,c in((dat_,'#bc9'),(walk,'#dcb'),(road,'#555'),(nuoc,'#59c'),(mapland,'#c8a0d0')): pol(g.intersection(bxx),c)
for g in Qs: d.polygon([((x-X0)/S,(Y1-y)/S) for x,y in g.exterior.coords],fill='#b43')
for e in rao: d.line([((e[0]-X0)/S,(Y1-e[1])/S),((e[2]-X0)/S,(Y1-e[3])/S)],fill='red',width=2)
im.save('/home/user/hd/ghep.png')
