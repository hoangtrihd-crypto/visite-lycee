"""Nối thành phố vào map trường : toạ độ Hammer, map trường đúng tỉ lệ ; dãy nhà v6 phía tây được lùi về chỗ thật (doi.json, chạy doi.py trước) ; chỉ nắn vài mét ở các mối nối.
python3 -I ghep.py <repo> <v37/tp/>"""
import pickle,json,math,sys,os,base64,collections,hashlib,numpy as np,shapely
from shapely.geometry import Polygon,box,LineString,Point,MultiPolygon
from shapely import STRtree
from scipy.interpolate import RBFInterpolator
from scipy.spatial import HalfspaceIntersection,ConvexHull
from scipy.optimize import linprog
from pyproj import Transformer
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
PL=np.frombuffer(bb,np.float32,C['planes']*4,C['planeOffset']).reshape(-1,4).copy(); ST=np.r_[0,np.cumsum(NP)]; I=I.copy(); I0=I[:,:6].copy(); LUI=set(DOI['khoi'])
for i in LUI:   # khối của dãy nhà v6 : quay + dời
  c=lui([(I0[i,x],I0[i,y]) for x in(0,3) for y in(1,4)]); I[i,[0,1]]=c.min(0); I[i,[3,4]]=c.max(0); P=PL[ST[i]:ST[i+1]]
  nx,ny=cq*P[:,0]-sq*P[:,1],sq*P[:,0]+cq*P[:,1]; P[:,0],P[:,1]=nx,ny; P[:,3]+=nx*(tx-cq*gx+sq*gy)+ny*(ty-sq*gx-cq*gy)
land=[];wat=[]
DECO=[(-14184,-13840,1260,2410),(-6430,-5320,3512,3765),(-7170,-6060,-122,130)]   # phố ngang giả ở đầu NVT, QT : bỏ
def indeco(c): return any(c[0]>a and c[0]<b and c[1]>d and c[1]<e for a,b,d,e in DECO)
for gi,g in enumerate(m['groups']):
  if g.get('model'): continue
  p=np.frombuffer(bb,np.float32,g['count']*3,g['offset']).reshape(-1,3,3); q=p[:,:,[0,2]]*[1,-1]; z=p[:,:,1]
  ar=abs((q[:,1,0]-q[:,0,0])*(q[:,2,1]-q[:,0,1])-(q[:,1,1]-q[:,0,1])*(q[:,2,0]-q[:,0,0]))/2
  k=(ar>60)
  if g['tex']=='R7_GRASS': continue
  dd=np.array([indeco(a.mean(0)) for a in q]); mv=np.zeros(len(q),bool); rr=DOI['tam'].get(str(gi),[])
  for t0,n in zip(rr[::2],rr[1::2]): mv[t0:t0+n]=1
  q=np.where(mv[:,None,None],lui(q),q)
  for a,zz,de in zip(q[k],z[k],dd[k]):
    if g['tex']=='R4_WATER': wat.append(Polygon(a))
    elif zz.max()>=15 and not de: land.append(Polygon(a))
mapland=shapely.union_all(land,grid_size=.25).buffer(60,join_style='mitre').buffer(-60,join_style='mitre').difference(shapely.union_all([box(-3526,1904,-3072,3392),box(-3072,1984,-2872,3392),box(-3240,1535,-3072,1690),box(-2960,3085,-1820,3392)])); wat=shapely.union_all(wat,grid_size=.25)
print('mapland',mapland.bounds,mapland.area/1e6)
HO=json.load(open(REPO+'/v31/ho/ho.json')); lake=Polygon([p[:2] for p in HO['nuoc']]).buffer(0); dat=shapely.union_all([Polygon([p[:2] for p in q]).buffer(0) for q in HO['dat']])
L_=shapely.union_all([lake,wat]).buffer(4).buffer(-4).difference(shapely.union_all([dat,mapland]))
TRUONG=shapely.union_all([box(-3425,-830,1100,1690),box(-2872,1690,1100,3392)]); mask=shapely.union_all([mapland,TRUONG])
# ---- đường
zone=shapely.transform(dens(B['zone'],30),Hm).buffer(0)
rs=[]; cnW=lui((-3072,1836)); CNL=LineString([(-3000,1836),(-3072,1836),tuple(cnE),tuple(cnW),tuple(lui((-3400,1836)))])
rs.append((CNL,296.,dict(n='Phố Canh Nông',c='residential',w=296/U_,one=False)))   # đoạn từ ngõ đến Hai Bà Trưng : thẳng, đúng bề rộng của map
# Hai Bà Trưng, đoạn Thị Sách → Trần Hưng Đạo : trục OSM lệch tới 5 m, dời các nút về giữa hai dãy mặt tiền đo trên Street View (hai_ba_trung/sv_pho.py), các phố ngang đi theo
SUA=[((-6253,-5535),(-6379,-5686)),((-6315,-6859),(-6502,-6678)),((-6694,-8883),(-6767,-8874)),((-7032,-11743),(-7085,-11743)),
  ((-12292,-10661),(-12383,-10571)),((-11163,-6624),(-11234,-6542)),
  ((-18512,-8129),(-18486,-8075)),((-17292,-8631),(-17500,-8480)),((-16728,-6346),(-17050,-6340)),((-15290,-9466),(-15267,-9410)),((-9605,-11856),(-9573,-11783)),((-7196,-12875),(-7153,-12774)),((-5250,-13696),(-5226,-13578)),((-1902,-13964),(-1893,-13844)),((-1108,-14023),(-1100,-13913))]   # hai nút cuối : Quang Trung ở Trần Hưng Đạo, Phạm Hồng Thái (quang_trung.mjs)
# dòng cuối : tim đường Trần Hưng Đạo dời 1,5 – 3 m lên bắc, đầu phố Tô Hiệu dời 6 m sang tây (đo trên ảnh vệ tinh, tran_hung_dao.mjs)
def sua(c):
  c=c.copy()
  for a,b in SUA: c[np.hypot(*(c-np.array(a)).T)<25]=b
  return c
for r in B['roads']:
  l=tr(dens(r['l'],12)); l=shapely.transform(l.simplify(4),sua)
  if r['n']=='Phố Canh Nông': l=l.difference(box(-6400,1000,-2900,3300))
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
  rs.append((l,float(r['w'])*U_,r))
surf=shapely.union_all([l.buffer(w/2,quad_segs=4) for l,w,_ in rs]).intersection(zone)
wk=shapely.union_all([l.buffer(w/2+(104 if r['n']=='Phố Canh Nông' else 100 if r['c'] not in('residential','living_street','unclassified') else 45),quad_segs=4) for l,w,r in rs]).intersection(zone)
# ---- sông hồ khác
w=[shapely.from_wkb(x) for x in pq.read_table(D+'water.parquet',columns=['geometry'])['geometry'].to_pylist()]
w=[g for g in w if g.geom_type.endswith('Polygon') and g.area<.01]
w=[shapely.transform(shapely.segmentize(g,3e-4),lambda c:W(LL(c[:,0],c[:,1]))).buffer(0) for g in w]
w=[g for g in w if g.intersects(zone) and g.intersection(lake).area<.3*g.area and g.area>4e5]
song=shapely.union_all(w).intersection(zone).simplify(12).difference(shapely.union_all([mask.buffer(200),lake.buffer(300),dat.buffer(300)]))
nuoc=shapely.union_all([song,L_])
# ---- nhà
blk=[];st=collections.Counter(); sp=surf; shapely.prepare(sp); shapely.prepare(mask); shapely.prepare(nuoc); shapely.prepare(zone)
C0=np.array([[q['x'],q['y']] for q in B['out']]); A0=np.array([q['a'] for q in B['out']]); e=np.stack([np.cos(A0),np.sin(A0)],1); f=np.stack([-e[:,1],e[:,0]],1)
c0=Hm(C0); ex=(Hm(C0+e*2)-Hm(C0-e*2))/4; fy=(Hm(C0+f*2)-Hm(C0-f*2))/4
det=ex[:,0]*fy[:,1]-ex[:,1]*fy[:,0]; print('det',np.percentile(det/U_**2,[0,1,5,50,99,100])); assert det.min()>0
def rect(x,y,w,d,a):
  c,s=math.cos(a),math.sin(a); return Polygon([(x+i*w/2*c-j*d/2*s,y+i*w/2*s+j*d/2*c) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
reg=json.load(open(D+'ma.json')) if os.path.exists(D+'ma.json') else None
AL='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
def code(s): v=int(hashlib.sha1(s.encode()).hexdigest(),16); return ''.join(AL[(v>>(5*i))&31] for i in range(6))
Qs=[]
for i,q in enumerate(B['out']):
  n=np.hypot(*ex[i]); wd,dp=q['w']*n,q['d']*det[i]/n; a=math.atan2(ex[i,1],ex[i,0]); x,y=c0[i]
  g=rect(x,y,wd,dp,a)
  if mask.intersection(g).area>.04*g.area: st['trong map']+=1; continue
  if nuoc.intersection(g).area>.5*g.area: st['nuoc']+=1; continue
  for _ in range(14):
    it=sp.intersection(g)
    if it.area<.02*g.area: break
    v=np.array([x,y])-np.array(it.centroid.coords[0]); v/=np.hypot(*v)+1e-6; x+=v[0]*10; y+=v[1]*10; wd*=.96; dp*=.96; g=rect(x,y,wd,dp,a)
  else: st['tren duong']+=1; continue
  if mask.intersection(g).area>.04*g.area: continue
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
  hs=np.c_[P[:,:3],-(P[:,3]-1)]     # thu vào 1 đơn vị
  r=linprog([0,0,0,-1],A_ub=np.c_[P[:,:3],np.ones(len(P))],b_ub=P[:,3]-1,bounds=[(None,None)]*3+[(0,None)])
  if r.status or r.x[3]<8: continue
  V=HalfspaceIntersection(hs,r.x[:3]).intersections; h=ConvexHull(V)
  for sx,eq in zip(h.simplices,h.equations):
    if eq[2]<-.9: continue
    t=V[sx]; 
    if np.dot(np.cross(t[1]-t[0],t[2]-t[0]),eq[:3])<0: t=t[::-1]
    lung.append(np.round(t,1).ravel().tolist()+[int(cx//240+cy//240)%10])
names=sorted({r['n'] for *_,r in rs if r['n']}); ni={n:i for i,n in enumerate(names)}
duong=[[ni[r['n']],round(w/2),np.round(shapely.get_coordinates(l)).astype(int).ravel().tolist()] for l,w,r in rs if r['n']]
vach=[np.round(shapely.get_coordinates(l)).astype(int).ravel().tolist() for l0,w,r in rs if not r['one'] and w>220 for l in getattr(l0.difference(mask),'geoms',[l0.difference(mask)]) if l.length>300]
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
