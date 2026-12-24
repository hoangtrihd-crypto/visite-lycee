import pickle,json,hashlib,numpy as np,shapely,collections,os,sys
from shapely.geometry import box
import pyarrow.parquet as pq
from pyproj import Transformer
D='/home/user/hd/data/';O=sys.argv[1]; os.makedirs(O,exist_ok=True)
B=pickle.load(open(D+'built2.pkl','rb')); zone=B['zone'];R=B['roads']
T=Transformer.from_crs(4326,'+proj=tmerc +lat_0=20.941625 +lon_0=106.336191 +k=1 +ellps=WGS84',always_xy=True)
AL='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
def code(s,n=6):
  v=int(hashlib.sha1(s.encode()).hexdigest(),16); return ''.join(AL[(v>>(5*i))&31] for i in range(n))
names=sorted({r['n'] for r in R if r['n']}); ni={n:i for i,n in enumerate(names)}
truong=min((q for q in B['out'] if q['id']),key=lambda q:np.hypot(q['x'],q['y'])); print('truong',truong); truong['h']=11.; truong['cao_biet']=1 # trường ba tầng, vệ tinh không đo được
seen=set(); K=[]; reg={}
for q in B['out']:
  s=q['id'] or f"suy:{q['x']:.0f}:{q['y']:.0f}"; c=code(s); 
  if c in seen: c=code(s+'#')
  assert c not in seen; seen.add(c); reg[c]=s
  K.append([c,round(q['x'],1),round(q['y'],1),round(q['w'],1),round(q['d'],1),round(q['a'],3),round(q['h'],1),ni.get(R[q['r']]['n'],-1),0 if not q['id'] else 2 if q['h']<=3.3 and not q.get('cao_biet') else 1]+([q['n']] if q['n'] else []))
def tri(g):
  V=[]
  for p in getattr(g,'geoms',[g]):
    if p.geom_type!='Polygon' or p.area<1: continue
    for t in shapely.constrained_delaunay_triangles(p).geoms:
      c=shapely.get_coordinates(t)[:3]
      if (c[1,0]-c[0,0])*(c[2,1]-c[0,1])-(c[1,1]-c[0,1])*(c[2,0]-c[0,0])<0: c=c[::-1]
      V+=np.round(c,1).ravel().tolist()
  return V
surf=shapely.unary_union([r['l'].buffer(r['w']/2,quad_segs=4) for r in R]).intersection(zone)
walk=surf.buffer(3).intersection(zone).simplify(.15); surf=surf.simplify(.12)
w=shapely.from_wkb(pq.read_table(D+'water.parquet',columns=['geometry'])['geometry'].to_pylist())
w=[shapely.transform(g,lambda c:np.column_stack(T.transform(c[:,0],c[:,1]))) for g in w if g.geom_type.endswith('Polygon')]
w=shapely.unary_union([g.buffer(0) for g in w if g.area<1e9 and g.intersects(zone)]).intersection(zone).simplify(.5)
lab=collections.defaultdict(list)
for r in sorted(R,key=lambda r:-r['l'].length):
  if not r['n']: continue
  L=r['l'].length
  for t in np.arange(min(L/2,250),L,500):
    p=r['l'].interpolate(t)
    if all(np.hypot(p.x-a,p.y-b)>450 for a,b in lab[r['n']]): lab[r['n']].append((round(p.x),round(p.y)))
J=dict(goc=[20.941625,106.336191],ten=names,khoi=K,mat=tri(surf),he=tri(walk),nuoc=tri(w),vung=[[round(a,1),round(b,1)] for a,b in zone.exterior.coords],
 duong=[[[round(c,1) for p in r['l'].simplify(.2).coords for c in p],round(float(r['w']),1),int(r['one']),ni.get(r['n'],-1)] for r in R],
 nhan=[[ni[n],*p] for n,v in lab.items() for p in v])
json.dump(J,open(O+'/du_lieu.json','w'),ensure_ascii=False,separators=(',',':')); json.dump(reg,open(os.path.dirname(os.path.abspath(__file__))+'/ma_khoi.json','w'),separators=(',',':'))
print(len(K),collections.Counter(k[8] for k in K),{k:len(v) for k,v in J.items()},os.path.getsize(O+'/du_lieu.json'),zone.area/1e6,zone.bounds)
