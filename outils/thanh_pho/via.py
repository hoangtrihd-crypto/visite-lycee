"""Vỉa hè, gờ bó vỉa và chỗ trồng cây cho v37, tính từ thanh_pho.json và khoi_do.json (chạy lại sau ghep.py, do_anh.py, do_pho.py).
python3 -I via.py <v37/tp/>   →  via.json : he (tam giác vỉa hè theo ô), bo (gờ : đường gấp khúc, vỉa hè bên trái), cay ([x, y, loại, hạt])"""
import json,math,sys,os,collections,numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point,box
from shapely import STRtree
O=sys.argv[1]; J=json.load(open(O+'/thanh_pho.json')); D=json.load(open(O+'/khoi_do.json')); O_=J['o']; GO=9; NHO=3072   # GO : bề ngang mặt vát của gờ ; NHO : cạnh ô nhỏ khi cắt tam giác (va chạm tìm nhanh)
def hop(v):
  t=shapely.polygons(np.array(v,float).reshape(-1,3,2)); return shapely.union_all(t[shapely.area(t)>1],grid_size=.5).buffer(2,join_style='mitre').buffer(-2,join_style='mitre')
road=hop(sum((c['r'] for c in J['cells'].values()),[])); walk=hop(sum((c['h'] for c in J['cells'].values()),[])+D['he'])
# chỗ nối với map trường : đầu phố Chu Văn An hở một dải 65 đơn vị (va = tam giác đường và đất lấp vào) ; hai đầu Quang Trung, mặt đường của map rộng hơn nên vỉa hè dừng ở mép
CVA=box(-2345,-836,-2143,-764); road=road.union(CVA); walk=shapely.union_all([walk,box(-2391,-836,-2345,-764),box(-2143,-836,-2099,-764)])
QT=shapely.union_all([Polygon([(-9200,3900),(-8000,3900),(-8000,4113),(-9200,4432)]),Polygon([(-10100,854),(-8892,533),(-8892,1100),(-10100,1100)])])
# lòng đường đo trên ảnh khảo sát (mat_cat.json) : rộng và lệch hơn dữ liệu OSM ; phần thêm được vẽ bằng « duong »
MC=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/mat_cat.json')); LONG=[]
for k,c in MC.items():
  if k=='ghi_chu': continue
  t=LineString(c['truc']); L,P_=[],[]
  for s in np.arange(c['tu'],min(c['den'],t.length-30)+1,60):
    q=t.interpolate(s); a,b=t.interpolate(max(0,s-60)),t.interpolate(min(t.length,s+60)); u=np.array([b.x-a.x,b.y-a.y]); u/=np.hypot(*u); m=np.interp(s,*zip(*c['tim'])); L.append((q.x-u[1]*(m+c['long'])*39.37,q.y+u[0]*(m+c['long'])*39.37)); P_.append((q.x-u[1]*(m-c['long'])*39.37,q.y+u[0]*(m-c['long'])*39.37))
  LONG.append(Polygon(L+P_[::-1]).buffer(0))
road0=road; road=shapely.union_all([road,*LONG])
# vòng xoay, dải phân cách : lỗ nhỏ của mặt đường cũng có gờ
he0=walk.difference(road).difference(QT); he=shapely.union_all([p for p in he0.geoms if p.area>4000 and p.buffer(-14).area>500])
he=he.buffer(-6,join_style='round',quad_segs=4).buffer(6,quad_segs=4)
bien=box(*J['bien']); via=[]
L=shapely.line_merge(road.boundary.intersection(he.buffer(3)))
for l in getattr(L,'geoms',[L]):
  if l.geom_type!='LineString' or l.length<60: continue
  l=l.simplify(1.5); c=shapely.get_coordinates(l); k=len(c)//2; a,b=c[max(k-1,0)],c[max(k-1,0)+1]; m=(a+b)/2; d=(b-a)/np.hypot(*(b-a)); n=np.array([-d[1],d[0]])
  if not he.contains(Point(m+n*6)): c=c[::-1]
  via.append(c)
mat=he.difference(road.buffer(GO,quad_segs=3)).simplify(1.5)
print('gờ',len(via),'đoạn',round(sum(LineString(c).length for c in via)/39.37/1000,1),'km')
def tri(g):
  V=[]
  for p in getattr(g,'geoms',[g]):
    if p.geom_type!='Polygon' or p.area<150: continue
    for t in shapely.constrained_delaunay_triangles(p).geoms:
      c=shapely.get_coordinates(t)[:3]; s=(c[1,0]-c[0,0])*(c[2,1]-c[0,1])-(c[1,1]-c[0,1])*(c[2,0]-c[0,0])
      if abs(s)<40: continue
      V+=np.round(c if s>0 else c[::-1]).astype(int).ravel().tolist()
  return V
# phố lát đá xám (mat_cat.json) : tách riêng, xoay viên theo phố ; dải vàng cách mặt tiền 1,15 m
XAM=[];VANG=[];con=mat
for k,c in MC.items():
  if k=='ghi_chu': continue
  t=LineString(c['truc']); q=c['truc']
  for a,b in zip(q,q[1:]):
    z=con.intersection(LineString([a,b]).buffer(max(e[1] for e in c['trai']+c['phai'])*39.37+75,cap_style='flat')); con=con.difference(z.buffer(.01))
    if z.is_empty: continue
    goc=math.atan2(b[1]-a[1],b[0]-a[0]); x0,y0,x1,y1=z.bounds
    for i in range(int(x0//NHO),int(x1//NHO)+1):
      for j in range(int(y0//NHO),int(y1//NHO)+1):
        v=tri(z.intersection(box(i*NHO,j*NHO,(i+1)*NHO,(j+1)*NHO)))
        if v: XAM.append([round(goc,4),v])
  for b,ben in((1,'trai'),(-1,'phai')):
    L=[]
    for s in np.arange(c['tu'],min(c['den'],t.length-30)+1,60):
      p=t.interpolate(s); e,f=t.interpolate(max(0,s-60)),t.interpolate(min(t.length,s+60)); u=np.array([f.x-e.x,f.y-e.y]); u/=np.hypot(*u); o=(np.interp(s,*zip(*c['tim']))+b*(np.interp(s,*zip(*c[ben]))-1.15))*39.37; L.append((p.x-u[1]*o,p.y+u[0]*o))
    g=LineString(L).simplify(1).intersection(mat.buffer(-12))
    for l in getattr(g,'geoms',[g]):
      if l.length>60: w=np.round(shapely.get_coordinates(l)).astype(int).tolist(); VANG+=[[*m,*n] for m,n in zip(w,w[1:])]
mat=con
ps=[p for p in mat.geoms if p.geom_type=='Polygon' and p.area>1]; T=STRtree(ps); HE=collections.defaultdict(list); x0,y0,x1,y1=mat.bounds
for i in range(int(x0//NHO),int(x1//NHO)+1):
  for j in range(int(y0//NHO),int(y1//NHO)+1):
    b=box(i*NHO,j*NHO,(i+1)*NHO,(j+1)*NHO); k=T.query(b,'intersects')
    for q in k: HE[f'{i*NHO//O_},{j*NHO//O_}']+=tri(ps[q].intersection(b))
# cây : cách gờ 1 m, cứ 8–10 m một cây ở phố có vỉa hè rộng ; tránh nhà, tránh góc phố
nha=[]
for c in J['cells'].values():
  for x,y,w,d,a,*_ in c['k']:
    s,k=math.sin(a),math.cos(a); nha.append(Polygon([(x+i*w/2*k-j*d/2*s,y+i*w/2*s+j*d/2*k) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]))
nha+=[Polygon(e['p']) for e in D['da']]; N=STRtree(nha); rng=np.random.default_rng(37); shapely.prepare(he); shapely.prepare(road); cay=[]
for c in via:
  l=LineString(c)
  if l.length<500: continue
  loai=int(rng.integers(3)); s=200+rng.uniform(0,200)
  while s<l.length-180:
    p,q=l.interpolate(s),l.interpolate(s+4); d=np.array([q.x-p.x,q.y-p.y]); d/=np.hypot(*d)+1e-9; o=np.array([p.x-d[1]*38,p.y+d[0]*38]); P=Point(o); xa=np.array([p.x-d[1]*62,p.y+d[0]*62])
    if he.contains(P.buffer(22)) and he.contains(Point(xa)) and not len(N.query(P.buffer(46),'intersects')) and road.distance(P)>26: cay.append([round(o[0]),round(o[1]),loai if rng.random()<.8 else int(rng.integers(3)),int(rng.integers(1000))])
    s+=rng.uniform(310,420)
TRONG=[(-6900,-8233,230)]; cay=[c for c in cay if all(np.hypot(c[0]-x,c[1]-y)>r for x,y,r in TRONG)]   # không trồng cây che cổng chùa Thiên Phúc
# cây thật đã khảo sát (cay/cay_pho.py) : bỏ cây tự rải ở Quang Trung và quanh cây thật ở Trần Hưng Đạo ; cây vỉa hè kéo về cách bó vỉa 1 m, tránh lòng đường
that=[]; F=O+'/cay_pho.json'
if os.path.exists(F):
  KB=STRtree([LineString(c) for c in via]); LK=[LineString(c) for c in via]; QTx=LineString([(-12400,-10631),(-11234,-6542),(-10417,-3240),(-9487,755),(-8992,2510)]).buffer(560,cap_style='flat')
  for x,y,m,h,t,d,san in json.load(open(F)):
    P=Point(x,y)
    if y>700 and -11000<x<-8000 and not san: continue   # đoạn Quang Trung nằm trong map trường (v6) đã có cây sẵn
    if not san:
      l=LK[KB.nearest(P)]; s=l.project(P); p,q=l.interpolate(max(0,s-3)),l.interpolate(min(l.length,s+3)); c=l.interpolate(s); v=np.array([q.x-p.x,q.y-p.y]); v/=np.hypot(*v)+1e-9; X,Y=c.x-v[1]*38,c.y+v[0]*38
      if math.hypot(X-x,Y-y)<180: x,y=X,Y   # xa hơn : đoạn phố thuộc map trường (không có bó vỉa ở đây) hoặc góc phố, giữ chỗ đo
    that.append([round(x),round(y),m,h,t,d])
  XY=np.array([t[:2] for t in that]); cay=[c for c in cay if not QTx.contains(Point(c[:2])) and np.hypot(*(XY-c[:2]).T).min()>330]
print('cây thật',len(that),'cây tự rải',len(cay),'tam giác vỉa hè',sum(map(len,HE.values()))//6)
json.dump(dict(duong=tri(CVA)+tri(road.difference(road0)),xam=XAM,vang=VANG,dat=tri(box(-2872,-836,240,-764)),he=HE,bo=[np.round(c).astype(int).ravel().tolist() for c in via],cay=cay,that=that),open(O+'/via.json','w'),separators=(',',':')); print(os.path.getsize(O+'/via.json')/1e6,'MB')
