"""Đường Thanh Niên trước cổng trường (LE 30/12/2026) : đường đôi chạy liên tục, công viên bờ hồ hẹp lại.  python3 truoc_cong.py <repo>  →  v37/tp/truoc_cong.json (v37/truoc_cong.js đọc)
Map trường v14 dùng chung cho nhiều bản nên không sửa : truoc_cong.js bỏ mặt đường, hè, cỏ cũ trong dải x = 1192 … MEP lúc tải, rồi vẽ hình ở đây vào.
Số đo : vong1_so_do.json (Thanh Niên), đã nắn trong vong1.py cho khớp bó vỉa tây có sẵn (x = 1192) ; bó vỉa đông x = 1885."""
import sys,os,json,math,numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point,box
R=sys.argv[1]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vong1 as V1, nan_truong as NT
M=39.37; NAM,BAC,W,E=V1.NAM,V1.BAC,V1.W0,V1.E0; MEP=2000.      # chỗ CŨ : bó vỉa tây, đông, mép đông của hè mới (từ đây là cỏ công viên) ; chỗ thật theo y : NT.nx (nan_truong.py)
TN=V1.TN; O=3000; YY=np.arange(NAM,BAC+1,129.06); doc_=lambda x:np.array([[NT.nx(x,y),y] for y in YY]); dai=lambda a,b:Polygon([*doc_(a),*doc_(b)[::-1]]); Z=dai(W,E); g_=lambda x,y:NT.nx(x,y)
GIAI=[g.intersection(box(0,NAM,4000,BAC)) for g in(V1.P[2],V1.P[3],V1.P[4])]; duong=Z.difference(shapely.union_all(GIAI)); he=dai(E,MEP)
def tri(g):
  o=[]
  for p in getattr(g,'geoms',[g]):
    if p.geom_type!='Polygon' or p.area<60: continue
    for t in shapely.constrained_delaunay_triangles(p).geoms:
      c=shapely.get_coordinates(t)[:3]; s=(c[1,0]-c[0,0])*(c[2,1]-c[0,1])-(c[1,1]-c[0,1])*(c[2,0]-c[0,0])
      if abs(s)>20: o+=np.round(c if s>0 else c[::-1],1).ravel().tolist()
  return o
def chia(g,*dau): return [[*dau,t] for i in range(-3,3) for t in[tri(g.intersection(box(0,i*O,4000,(i+1)*O)))] if t]
def vong(g): return np.round(shapely.get_coordinates(shapely.geometry.polygon.orient(g).exterior),1).ravel().tolist()      # ngược chiều kim đồng hồ : bên trái là trong đảo
hop_=lambda g:shapely.get_coordinates(g.exterior.simplify(2))
# gờ quanh dải phân cách ; mũi ở hai chỗ hở sơn đỏ trắng, đầu cắt ở mép map trường để hở (nối với dải của thành phố)
bo=[];do=[]
for g in GIAI:
  c=LineString(shapely.geometry.polygon.orient(g).exterior.coords).difference(shapely.union_all([box(0,BAC-1,4000,BAC+9),box(0,NAM-9,4000,NAM+1)])); c=shapely.line_merge(c)
  mui=shapely.union_all([box(0,b,4000,b+100) for b in(g.bounds[1],g.bounds[3]-100) if min(abs(b-NAM),abs(b+100-BAC))>5])
  for v,q in((bo,c.difference(mui)),(do,c.intersection(mui))):
    q=shapely.line_merge(q) if q.geom_type!='LineString' else q; v+=[np.round(shapely.get_coordinates(l),1).ravel().tolist() for l in getattr(q,'geoms',[q]) if l.length>4]
bo.append(np.round(doc_(E)[::-1],1).ravel().tolist())
rao=[]
for g in GIAI:
  b=g.buffer(-.62*M,quad_segs=4)
  for q in getattr(b,'geoms',[b]): rao.append(np.round(hop_(q),1).ravel().tolist())
HO=[(540,745),(1285,2020),(-3295,-2480)]      # lối vào công viên : trước cổng trường, hai chỗ sang đường
y=NAM+60
while y<BAC-60:      # hàng cây thấp mép công viên, cứ 24 m chừa một lối
  b=min(y+945,BAC-60); L=LineString([(g_(MEP,v)+9,v) for v in np.linspace(y,b,8)]).difference(shapely.union_all([box(0,p,4000,q) for p,q in HO]))
  rao+=[[round(v,1) for p in l.coords for v in p] for l in getattr(L,'geoms',[L]) if l.length>150]; y+=945+110
bui=[]
for g in GIAI:
  y=g.bounds[1]+190; n=0
  while y<g.bounds[3]-190:
    x=g.intersection(LineString([(0,y),(4000,y)])).centroid.x; bui+=[[round(x+(j%2*2-1)*6),round(y+(j-1)*52),[.62,.5,.7][(n+j)%3]] for j in range(2+n%2)]; y+=354; n+=1
V1.TRUONG=Polygon(); t,v=V1.son(duong,{'thanh_nien':TN})
cot=[]
for d in TN['do_vat']:
  x,y,k=d['x'],d['y'],d['mau']
  if not(NAM<y<BAC and g_(W,y)<x<g_(MEP,y)): continue
  q='den_xanh_doi' if 'trống đồng' in k else 'den_xanh_doi_tron' if 'cột đèn' in k else 'bien_nguoc' if 'cấm đi ngược' in k else 'bien_do_xe' if 'chữ P' in k else k if k.startswith('bien_') else None
  if q=='bien_do_xe' or q is None: q='bien_cam_do' if 'cấm' in k.lower() else None
  if q is None: continue
  g=next((g for g in GIAI if g.buffer(60).contains(Point(x,y))),None)
  if g is not None: x=g.intersection(LineString([(0,y),(4000,y)])).centroid.x if g.buffer(-8).intersects(LineString([(0,y),(4000,y)])) else x
  else: x=g_(E,y)+24
  a=math.radians(d['huong_deg']); r=[1,0] if q.startswith('den') else [-math.cos(a),math.sin(a)]
  cot.append([q,round(x),round(y),round(r[0],3),round(r[1],3)])
# cây của map trường đứng trong lòng đường mới : dời ra hè mới, chỗ đã có cây thì bỏ
m=json.load(open(R+'/v14/map.json')); C=[(i,c[0],-c[2]) for i,c in enumerate(m['lodc']) if 1300<c[0]<MEP+10 and NAM<-c[2]<BAC and not 1560<c[0]<1600]
giu=[y for i,x,y in C if x>1900]; cay={}
for i,x,y in sorted(C,key=lambda c:-c[1]):
  if x>1900: continue
  k=min(([d for d in(0,-90,90,-180,180) if all(abs(y+d-w)>300 for w in giu) and not any(p-40<y+d<q+40 for p,q in HO)]),key=abs,default=None)
  if k is None: cay[i]=None
  else: cay[i]=[round(1926-x),k]; giu.append(y+k)
D=dict(mep=MEP,nan=NT.bang(),he=[],nhua=chia(duong,'tn',1.57),lat=chia(he,'tn_d',1.57),dao=dict(vien=tri(shapely.union_all(GIAI)),co=tri(shapely.union_all([g.buffer(-.4*M,quad_segs=4) for g in GIAI])),hoa=[['do',tri(shapely.union_all([g.buffer(-.9*M) for g in GIAI]))]],tue=[],rao=rao,bui=bui,bo=do),bo=bo,son=dict(t=t,v=v),cot=cot,cay=cay,san=[vong(g) for g in GIAI])
json.dump(D,open(R+'/v37/tp/truoc_cong.json','w'),separators=(',',':')); print(os.path.getsize(R+'/v37/tp/truoc_cong.json')//1000,'kB',len(t),'vạch',len(cot),'cột ; cây dời',sum(v is not None for v in cay.values()),'bỏ',sum(v is None for v in cay.values())); print(cot)
