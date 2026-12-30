"""Sửa tại chỗ một góc vỉa hè mà không phải chạy lại ghep.py, via.py : python3 -I va_via.py <v37/tp/>   (chạy lại được ; chay.sh chạy lại via.py thì chạy tệp này ngay sau)
va_via.json, mỗi mục : bo_via (mép hè mới), duong (nối tiếp bo_via thành đa giác mặt đường), he (nối tiếp bo_via ngược lại thành dải hè lấp lòng đường thừa), tim (tim đường thay khúc cũ kết thúc ở tim_cu)."""
import json,sys,os,shapely,numpy as np
from shapely.geometry import Polygon,LineString,box
O=sys.argv[1]; C_=O+'/cot.json'; cu_=open(C_).read(); C=json.loads(cu_); V=json.load(open(O+'/via.json')); J=json.load(open(O+'/thanh_pho.json')); VA=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'va_via.json')))
def hop(L): t=shapely.polygons(np.array(L,float).reshape(-1,3,2)); return shapely.union_all(t[shapely.area(t)>1],grid_size=.5).buffer(1.5,join_style='mitre').buffer(-1.5,join_style='mitre')
def tri(g):
  o=[]
  for p in getattr(g,'geoms',[g]):
    if p.geom_type!='Polygon' or p.area<150: continue
    for t in shapely.constrained_delaunay_triangles(p).geoms:
      c=shapely.get_coordinates(t)[:3]; s=(c[1,0]-c[0,0])*(c[2,1]-c[0,1])-(c[1,1]-c[0,1])*(c[2,0]-c[0,0])
      if abs(s)>=40: o+=np.round(c if s>0 else c[::-1]).astype(int).ravel().tolist()
  return o
def tach(L,vung):   # tam giác chạm vùng | còn lại
  a,b=[],[]
  for i in range(0,len(L),6): (a if Polygon(np.reshape(L[i:i+6],(3,2))).intersects(vung) else b).extend(L[i:i+6])
  return a,b
for m in VA:
  c=LineString(m['bo_via']); c=c.simplify(1); P=[*c.coords]
  for _ in range(3): P=[P[0],*[q for a,b in zip(P,P[1:]) for q in((.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]))],P[-1]]      # vuốt tròn (Chaikin)
  duong=Polygon([*P,*m['duong']]).buffer(0); he=Polygon([*P,*m['he']]).buffer(0).difference(duong); vung=duong.union(he).buffer(20)
  r=hop(sum((e['r'] for e in J['cells'].values() if e.get('r')),[])).intersection(vung.buffer(600)); lap=he.intersection(r)      # chỉ lấp hè lên chỗ đang là lòng đường
  # vỉa hè
  co=[]
  for k,L in V['he'].items():
    a,b=tach(L,vung)
    if not a: continue
    i,j=map(int,k.split(',')); g=hop(a).difference(duong); co.append(g); V['he'][k]=b+tri(g)
  lap=lap.difference(shapely.union_all(co).buffer(1)) if co else lap
  goc=(lambda q:min(V['he'],key=lambda k:min(abs(V['he'][k][0]-q.x)+abs(V['he'][k][1]-q.y),1e9) if V['he'][k] else 1e9))(lap.centroid) if not lap.is_empty else None
  if goc: V['he'][goc]+=tri(lap)
  # mặt đường
  V['duong']+=tri(duong.difference(r).difference(hop(tach(V['duong'],vung)[0]) if tach(V['duong'],vung)[0] else Polygon()))
  o=min((e for e in V['nhua'] if e[:-1]==m['nhua']),key=lambda e:min(abs(e[-1][i]-P[0][0])+abs(e[-1][i+1]-P[0][1]) for i in range(0,len(e[-1]),2)))
  cu=hop(sum((tach(e[-1],vung)[0] for e in V['nhua'] if e[:-1]==m['nhua']),[]) or [0]*6); o[-1]+=tri(duong.difference(cu))
  # gờ : bỏ các đoạn trong vùng, thêm mép mới, vỉa hè bên trái
  moi=[]; dai=LineString(P)
  for b in V['bo']:
    l=LineString(np.reshape(b,(-1,2)))
    if not l.intersects(vung): moi.append(b); continue
    for g in getattr(l.difference(vung),'geoms',[l.difference(vung)]):
      if g.length>30: moi.append([round(v) for q in g.coords for v in q])
  a=np.array(dai.interpolate(.5,normalized=True).coords[0]); b=np.array(dai.interpolate(.51,normalized=True).coords[0]); n=np.array([a[1]-b[1],b[0]-a[0]]); n/=np.hypot(*n); p=[tuple(q) for q in dai.simplify(1.5).coords]
  if duong.contains(shapely.Point(a+n*20)): p=p[::-1]
  dau=[np.array(b[:2]) for b in moi]; cuoi=[np.array(b[-2:]) for b in moi]      # nối liền vào gờ cũ
  i=min(range(len(moi)),key=lambda i:np.hypot(*(cuoi[i]-p[0]))); j=min(range(len(moi)),key=lambda j:np.hypot(*(dau[j]-p[-1]))); print(m['ten'],'| khe nối',round(float(np.hypot(*(cuoi[i]-p[0])))),round(float(np.hypot(*(dau[j]-p[-1])))))
  noi=[round(v) for q in p for v in q]; L=moi[i]+noi+(moi[j] if j!=i else []); moi=[x for k,x in enumerate(moi) if k not in(i,j)]+[L]; V['bo']=moi
  V['cay']=[c for c in V['cay'] if not duong.buffer(30).contains(shapely.Point(c[:2]))]; V['that']=[c for c in V['that'] if not duong.buffer(20).contains(shapely.Point(c[:2]))]
  for x,y,X,Y in m.get('cot',[]):      # cột đứng giữa lòng đường mới : dời lên hè
    for c in C['cot']:
      if c[1:3]==[x,y]: c[1:3]=[X,Y]
  # tim đường
  ten,r_,T=m['tim']; t=J['ten'].index(ten); q=m['tim_cu']; J['duong']=[d for d in J['duong'] if not(d[0]==t and tuple(d[2][-2:])==tuple(q))]+[[t,r_,[v for e in T for v in e]]]
json.dump(V,open(O+'/via.json','w'),separators=(',',':')); json.dump(J,open(O+'/thanh_pho.json','w'),separators=(',',':'),ensure_ascii=False)
gon=lambda x,**k:json.dumps(x,separators=(',',':'),**k)
open(C_,'w').write(gon(C,ensure_ascii='\\u' in cu_))
