"""Nhà trong lòng ô phố (không giáp phố chính) : chân nhà thật của Overture, chiều cao Google Open Buildings 2023 → v37/tp/loi_pho.bin
Chạy sau cả chuỗi chay.sh : python3 loi_pho.py <repo> <v37/tp/>
Mỗi nhà 7 số int16 : x/8, y/8 (đơn vị map chia 8), rộng, sâu, góc × 10000, cao, màu mái (0 đỏ .. xem v37/loi_pho.js). Bỏ : nhà đã có (khối thô, nhà vẽ kỹ), mặt đường, nước, map trường."""
import sys,os,json,re,numpy as np
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ghep.py'); s=open(G).read(); s=s[:s.index('# ---- nhà\n')]; sys.argv[0]=G
exec(compile(s,G,'exec'))
import pyarrow.parquet as pq
J=json.load(open(O+'/thanh_pho.json')); DO=json.load(open(O+'/khoi_do.json'))
def rect(x,y,w,d,a):
  c,s=math.cos(a),math.sin(a); return Polygon([(x+i*w/2*c-j*d/2*s,y+i*w/2*s+j*d/2*c) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
co=[rect(*k[:5]) for v in J['cells'].values() for k in v['k']]+[Polygon(e['p']).buffer(0) for e in DO['da']]
b=pq.read_table(D+'building.parquet',columns=['id','geometry']).to_pylist(); TB=Transformer.from_crs(4326,CRS,always_xy=True)
g0=shapely.transform(shapely.from_wkb([x['geometry'] for x in b]),lambda c:np.column_stack(TB.transform(c[:,0],c[:,1])))
gm=shapely.transform(g0,Hm); zo=shapely.union_all([zone]); shapely.prepare(zo); ok=shapely.contains(zo,shapely.centroid(gm))&(shapely.area(g0)>9); g0,gm=g0[ok],gm[ok]; ids=[x['id'] for x,o in zip(b,ok) if o]; print('chân nhà trong vùng',len(gm))
Z=np.load(D+'ht.npz'); H=Z['a']; x0,y1=int(Z['x0']),int(Z['y1']); UT=Transformer.from_crs(CRS,32648,always_xy=True)
tc=STRtree(co); cam=[maskN,nuoc,surf]; [shapely.prepare(c) for c in cam]
A=np.array(shapely.area(gm)); che=np.zeros(len(gm)); i,j=tc.query(gm,predicate='intersects'); np.add.at(che,i,shapely.area(shapely.intersection(gm[i],np.array(co)[j]))/A[i])
bo=che>.12
for c in cam: k=shapely.intersects(c,gm)&~bo; bo[k]|=shapely.area(shapely.intersection(gm[k],c))/A[k]>.06
print('giữ',(~bo).sum()); out=[]
for q in np.flatnonzero(~bo):
  g=g0[q]; r=g.minimum_rotated_rectangle; c=np.array(r.exterior.coords); e1,e2=c[1]-c[0],c[2]-c[1]
  if np.hypot(*e1)<np.hypot(*e2): e1,e2=e2,-e1
  f=math.sqrt(g.area/r.area); C=np.array((g if f<.92 else r).centroid.coords[0]); w,d=np.hypot(*e1)*f,np.hypot(*e2)*f; P=Hm(np.array([C,C+e1/np.hypot(*e1)*3])); a=math.atan2(*(P[1]-P[0])[::-1])
  u,v=UT.transform(*C); u,v=int(u-x0),int(y1-v); W5=H[1,max(0,v-2):v+3,max(0,u-2):u+3]; h=max(3.2,float(np.percentile(W5,75)) if W5.size else 3.2)
  t=int(hashlib.sha1(ids[q].encode()).hexdigest()[:4],16); h*=.92+.16*(t%97)/97
  if min(w,d)<2.2: continue
  out.append([round(P[0][0]/8),round(P[0][1]/8),round(w*U_),round(d*U_),round(a*1e4),round(h*U_),t&0x7fff])
out.sort(key=lambda e:(e[0]*8//12288,e[1]*8//12288)); a=np.array(out,np.int32); assert np.abs(a).max()<32768,np.abs(a).max(0); a.astype('<i2').tofile(O+'/loi_pho.bin'); print(len(out),'nhà',a.nbytes//2/1e6,'MB ; rộng, sâu, cao trung vị',np.median(a[:,[2,3,5]],0)/U_)
