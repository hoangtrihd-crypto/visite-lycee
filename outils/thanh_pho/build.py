import pyarrow.parquet as pq, shapely, numpy as np, json, collections, math
from shapely import STRtree, affinity
from shapely.geometry import LineString, Polygon, Point
from shapely.ops import transform, linemerge, unary_union
from pyproj import Transformer
D='/home/user/hd/data/'; LON,LAT=106.336191,20.941625
CRS=f'+proj=tmerc +lat_0={LAT} +lon_0={LON} +k=1 +x_0=0 +y_0=0 +ellps=WGS84'
T=Transformer.from_crs(4326,CRS,always_xy=True); U=Transformer.from_crs(CRS,32648,always_xy=True)
arr=lambda gs: shapely.transform(gs,lambda c: np.column_stack(T.transform(c[:,0],c[:,1])))
zone=arr(np.array([Polygon(json.load(open(D+'zone.json')))]))[0].buffer(0)
# --- roads
# phố nhỏ : chỉ quanh trường (RNHO mét, gốc = trường)
RNHO=900; NHO={'residential':(4.5,5.5),'living_street':(4,4.5),'unclassified':(5,6)}
DEF={**NHO,'trunk':(12,20),'primary':(10.5,15),'secondary':(9,13),'tertiary':(7.5,9)}
seg=[s for s in pq.read_table(D+'segment.parquet').to_pylist() if s['class'] in DEF]
G=arr(shapely.from_wkb([s['geometry'] for s in seg]))
b=pq.read_table(D+'building.parquet',columns=['id','geometry','sources','names','num_floors']).to_pylist()
BG=arr(shapely.from_wkb([x['geometry'] for x in b])); ok=shapely.intersects(BG,zone.buffer(80))
b=[x for x,o in zip(b,ok) if o]; BG=BG[ok]; BT=STRtree(BG); print('buildings in zone',len(b))
roads=[]; nw=collections.Counter()
for s,g in zip(seg,G):
  c=g.intersection(zone.intersection(Point(0,0).buffer(RNHO,quad_segs=24)) if s['class'] in NHO else zone)
  if c.is_empty: continue
  one=any((r.get('access_type')=='denied' and (r.get('when') or {}).get('heading')=='backward') for r in s['access_restrictions'] or [])
  w=DEF[s['class']][0 if one else 1]
  for q in s['width_rules'] or []:
    if q.get('value'): w=q['value']; nw['given']+=1
  link=any('is_link' in (f['values'] or []) for f in s['road_flags'] or [])
  if link: w=min(w,7)
  for l in getattr(c,'geoms',[c]):
    if l.geom_type!='LineString' or l.length<1: continue
    if l.length>12:
      P=shapely.line_interpolate_point(l,np.arange(3,l.length-2,6)); 
      i,d=BT.query_nearest(P,return_distance=True,all_matches=False)
      free=np.percentile(d,12); w2=max(4.5 if s['class']!='living_street' else 3.5,min(w,2*free-.6)) if s['class'] in NHO else max(.75*w,min(w,2*free-3)); nw['narrowed']+=w2<w-.5
    else: w2=w
    roads.append(dict(l=l,w=w2,c=s['class'],n=(s['names'] or {}).get('primary'),one=one,i=s['id']))
print('roads',len(roads),sum(r['l'].length for r in roads)/1000,nw)
surf=unary_union([r['l'].buffer(r['w']/2,quad_segs=3) for r in roads])
# --- first row by ray casting
o=[];e=[];rid=[]
for k,r in enumerate(roads):
  l=r['l']; t=np.arange(.5,l.length,1.5)
  if not len(t): continue
  p=shapely.get_coordinates(shapely.line_interpolate_point(l,t)); q=shapely.get_coordinates(shapely.line_interpolate_point(l,np.minimum(t+.5,l.length))); q0=shapely.get_coordinates(shapely.line_interpolate_point(l,np.maximum(t-.5,0)))
  v=q-q0; v/=np.linalg.norm(v,axis=1)[:,None]+1e-9; n=np.column_stack([-v[:,1],v[:,0]])
  for sg in(1,-1): o.append(p); e.append(p+sg*n*(r['w']/2+(18 if r['c'] in NHO else 45))); rid+= [k]*len(p)
o=np.vstack(o);e=np.vstack(e);rid=np.array(rid)
rays=shapely.linestrings(np.stack([o,e],1)); ri,bi=BT.query(rays,predicate='intersects')
d=shapely.distance(shapely.points(o[ri]),shapely.intersection(rays[ri],BG[bi]))
od=np.lexsort((d,ri)); ri,bi,d=ri[od],bi[od],d[od]; first=np.r_[True,ri[1:]!=ri[:-1]]; ri,bi,d=ri[first],bi[first],d[first]
hit=collections.defaultdict(collections.Counter)
for a,x,dd in zip(ri,bi,d): hit[x][rid[a]]+=1/(5+dd)
print('front row',len(hit))
# --- heights
Z=np.load(D+'ht.npz'); H=Z['a']; x0,y1=int(Z['x0']),int(Z['y1'])
def height(poly):
  c=poly.buffer(-.7); c=c if not c.is_empty else poly
  a,bb,cc,dd=c.bounds; X,Y=np.meshgrid(np.arange(a,cc+1,1),np.arange(bb,dd+1,1)); X,Y=X.ravel(),Y.ravel()
  m=shapely.contains_xy(c,X,Y)
  if not m.any(): X,Y=np.array([poly.centroid.x]),np.array([poly.centroid.y]); m=np.array([True])
  u,v=U.transform(X[m],Y[m]); i=np.clip((y1-v).astype(int),0,H.shape[1]-1); j=np.clip((u-x0).astype(int),0,H.shape[2]-1)
  return float(np.percentile(H[1,i,j],75)), float(H[2,i,j].mean())
out=[]; stat=collections.Counter()
for x in sorted(hit):
  g=BG[x]
  if not zone.contains(g.centroid) or g.area<8: stat['skip']+=1; continue
  R=g.minimum_rotated_rectangle; c=np.array(R.exterior.coords)
  e1,e2=c[1]-c[0],c[2]-c[1]; L1,L2=np.hypot(*e1),np.hypot(*e2)
  if L1<L2: e1,e2,L1,L2=e2,-e1,L2,L1
  a=math.atan2(e1[1],e1[0]); f=g.area/R.area; k=math.sqrt(f); w,dp=L1*k,L2*k
  C=(1-(f>.85))*np.array(g.centroid.coords[0])+(f>.85)*np.array(R.centroid.coords[0])
  mk=lambda C,w,dp: Polygon([(C[0]+sx*w/2*math.cos(a)-sy*dp/2*math.sin(a),C[1]+sx*w/2*math.sin(a)+sy*dp/2*math.cos(a)) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))])
  for _ in range(12):
    q=mk(C,w,dp); it=q.intersection(surf)
    if it.area<.02*q.area: break
    w*=.95; dp*=.95; v=C-np.array(it.centroid.coords[0]); C=C+v/(np.hypot(*v)+1e-6)*.4
  else: stat['on road']+=1; continue
  h,pr=height(g); stat['noheight']+=h<2.5; h=max(h,3.3)
  k=hit[x].most_common(1)[0][0]
  out.append(dict(id=b[x]['id'],x=C[0],y=C[1],w=w,d=dp,a=a,h=h,pr=pr,r=k,src=b[x]['sources'][0]['dataset'],n=(b[x]['names'] or {}).get('primary')))
print(len(out),stat,collections.Counter(q['src'] for q in out)); hs=[q['h'] for q in out]; print('h',np.percentile(hs,[5,25,50,75,95,100])); print('presence',np.percentile([q['pr'] for q in out],[1,5,10,25,50]))
import pickle; pickle.dump(dict(out=out,roads=roads,zone=zone,surf=surf),open(D+'built.pkl','wb'))
Q=[Polygon([(q['x']+sx*q['w']/2*math.cos(q['a'])-sy*q['d']/2*math.sin(q['a']),q['y']+sx*q['w']/2*math.sin(q['a'])+sy*q['d']/2*math.cos(q['a'])) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]) for q in out]
tr=STRtree(Q); i,j=tr.query(Q,predicate='intersects'); m=i<j; ar=shapely.area(shapely.intersection(np.array(Q)[i[m]],np.array(Q)[j[m]]))/np.minimum(shapely.area(np.array(Q)[i[m]]),shapely.area(np.array(Q)[j[m]])); print('overlap>30%',(ar>.3).sum(),'>10%',(ar>.1).sum())
