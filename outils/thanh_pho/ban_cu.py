"""Bản /v37/ giữ quanh trường như anh LE vẽ : đường Thanh Niên trước cổng một dải 8,7 m. Dữ liệu tp/ là của bản mới (/v38/, đường đôi) ; tệp này làm miếng vá cho hai đầu nối.
python3 ban_cu.py <repo>            →  v37/tp/ban_37.json (chạy sau cot_pho.py, mỗi khi via.json, thanh_pho.json, cot.json đổi)
python3 ban_cu.py <repo> goc <thư mục có cu_via.json, cu_thanh_pho.json, cu_cot.json>  →  ban_cu_goc.json (đã làm 30/12/2026 từ commit c863fa8, không cần làm lại)"""
import sys,os,json,numpy as np,shapely
from shapely.geometry import LineString,Point,box
R=sys.argv[1]; G=os.path.dirname(os.path.abspath(__file__))+'/ban_cu_goc.json'
V=shapely.union_all([box(1000,-7200,2420,-5300),box(1000,7600,2420,9260)]); shapely.prepare(V)
TAM=[('via',('duong',)),('via',('dao','vien')),('via',('dao','co'))]; NHOM=[('via',k) for k in('xam','nhua','lat')]; DUONG=[('via',('bo',)),('via',('dao','rao')),('via',('dao','bo')),('thanh_pho',('vach',))]; DIEM=[('via',('cay',),0),('via',('that',),0),('via',('dao','bui'),0),('via',('dao','tue'),0),('cot',('cot',),1)]
def lay(J,p):
  for k in p: J=J[k]
  return J
def tri6(L): return [L[i:i+6] for i in range(0,len(L),6)]
def tri(g):
  o=[]
  for p in getattr(g,'geoms',[g]):
    if p.geom_type!='Polygon' or p.area<20: continue
    for t in shapely.constrained_delaunay_triangles(p).geoms:
      c=shapely.get_coordinates(t)[:3]; s=(c[1,0]-c[0,0])*(c[2,1]-c[0,1])-(c[1,1]-c[0,1])*(c[2,0]-c[0,0])
      if abs(s)>10: o.append(np.round(c if s>0 else c[::-1],1).ravel().tolist())
  return o
def tach(T):      # tam giác → [chạm vùng], phần ngoài vùng, phần trong vùng
  if not T: return [],[],[]
  a=np.array(T,float).reshape(-1,3,2); P=shapely.polygons(a); k=np.nonzero(shapely.intersects(V,P))[0]; k=[i for i in k if P[i].intersection(V).area>1]
  tr=[T[i] if V.contains(P[i]) else None for i in k]; n=[]; tg=[]
  for i,t in zip(k,tr):
    if t is not None: tg.append(t)
    else: n+=tri(P[i].difference(V)); tg+=tri(P[i].intersection(V))
  return [T[i] for i in k],n,tg
def tach_d(L):      # đường gấp khúc
  c=[e for e in L if len(e)>3 and LineString(np.array(e).reshape(-1,2)).intersects(V)]; f=lambda g:[np.round(shapely.get_coordinates(l),1).ravel().tolist() for l in getattr(g,'geoms',[g]) if l.geom_type=='LineString' and l.length>3]
  n=[];t=[]
  for e in c: l=LineString(np.array(e).reshape(-1,2)); n+=f(l.difference(V)); t+=f(l.intersection(V))
  return c,n,t
hoa=lambda J:next(t for m,t in reversed(J['via']['dao']['hoa']) if m=='do'); I_HOA=lambda J:max(i for i,(m,t) in enumerate(J['via']['dao']['hoa']) if m=='do')
def ten_duong(J): T=J['thanh_pho']; return [[T['ten'][t],r,p] for t,r,p in T['duong']]
if len(sys.argv)>2:
  J={k:json.load(open(f'{sys.argv[3]}/cu_{k}.json')) for k in('via','thanh_pho','cot')}; o={}
  for f,p in TAM: o['/'.join((f,*p))]=tach(tri6(lay(J[f],p)))[2]
  o['hoa']=tach(tri6(hoa(J)))[2]
  for f,k in NHOM: o[f'{f}/{k}']=[[*e[:-1],[v for t in q for v in t]] for e in J[f][k] for q in[tach(tri6(e[-1]))[2]] if q]
  o['he']={k:q for k,t in J['via']['he'].items() for q in[tach(tri6(t))[2]] if q}
  o['cells']={k:q for k,c in J['thanh_pho']['cells'].items() for q in[{h:tach(tri6(c[h]))[2] for h in 'dhr'}] if any(q.values())}
  for f,p in DUONG: o['/'.join((f,*p))]=tach_d(lay(J[f],p))[2]
  for f,p,i in DIEM: o['/'.join((f,*p))]=[e for e in lay(J[f],p) if V.contains(Point(e[i:i+2]))]
  o['son']={k:[e for e in J['cot']['son'][k] if V.contains(Point(np.mean(e[::2]),np.mean(e[1::2])))] for k in 'tv'}
  o['ten_duong']=[e for e in ten_duong(J) if LineString(np.array(e[2]).reshape(-1,2)).intersects(V.buffer(400))]
  json.dump(o,open(G,'w'),separators=(',',':'),ensure_ascii=False); print(os.path.getsize(G)//1000,'kB'); sys.exit()
C=json.load(open(G)); J={k:json.load(open(f'{R}/v37/tp/{k}.json')) for k in('via','thanh_pho','cot')}; o={k:[] for k in J}
def them(f,p,k,bo,moi):
  B={json.dumps(e) for e in bo}; M={json.dumps(e) for e in moi}; bo=[e for e in bo if json.dumps(e) not in M]; moi=[e for e in moi if json.dumps(e) not in B]      # giống nhau : thôi
  if bo or moi: o[f].append([list(p),k,bo,moi])
for f,p in TAM: b,n,_=tach(tri6(lay(J[f],p))); them(f,p,6,b,n+C['/'.join((f,*p))])
i=I_HOA(J); b,n,_=tach(tri6(hoa(J))); them('via',('dao','hoa',i,1),6,b,n+C['hoa'])
phang=lambda e:[v for w in e for v in(phang(w) if isinstance(w,list) else[w])]
for f,k in NHOM:
  bo=[];moi=[]
  for e in J[f][k]:
    b,n,_=tach(tri6(e[-1]))
    if b: bo.append(e); S={json.dumps(t) for t in b}; moi.append([*e[:-1],[v for t in [*(t for t in tri6(e[-1]) if json.dumps(t) not in S),*n] for v in t]])
  o[f].append([[k],0,[phang(e) for e in bo],[e for e in moi if e[-1]]+C[f'{f}/{k}']])
for k in {*C['he'],*J['via']['he']}:
  b,n,_=tach(tri6(J['via']['he'].get(k,[]))); them('via',('he',k),6,b,n+C['he'].get(k,[]))
for k in {*C['cells'],*J['thanh_pho']['cells']}:
  for h in 'dhr': b,n,_=tach(tri6(J['thanh_pho']['cells'][k][h])); them('thanh_pho',('cells',k,h),6,b,n+C['cells'].get(k,{}).get(h,[]))
for f,p in DUONG: b,n,_=tach_d(lay(J[f],p)); them(f,p,0,b,n+C['/'.join((f,*p))])
for f,p,i in DIEM:
  b=[e for e in lay(J[f],p) if V.contains(Point(e[i:i+2]))]; m=C['/'.join((f,*p))]
  them(f,p,0,[e[:3] for e in b] if f=='cot' else b,m)
for k in 'tv': them('cot',('son',k),0,[e for e in J['cot']['son'][k] if V.contains(Point(np.mean(e[::2]),np.mean(e[1::2])))],C['son'][k])
T=J['thanh_pho']['ten']; cu={json.dumps(e) for e in C['ten_duong']}; nay=ten_duong(J); co={json.dumps(e) for e in nay}
ten={e[0] for e in C['ten_duong']}; o['thanh_pho'].append([['duong'],0,[phang(e) for e,n in zip(J['thanh_pho']['duong'],nay) if n[0] in ten and json.dumps(n) not in cu and LineString(np.array(n[2]).reshape(-1,2)).intersects(V.buffer(400))],[[T.index(e[0]),*e[1:]] for e in C['ten_duong'] if json.dumps(e) not in co]])
json.dump(o,open(R+'/v37/tp/ban_37.json','w'),separators=(',',':'),ensure_ascii=False); print(os.path.getsize(R+'/v37/tp/ban_37.json')//1000,'kB',[(f,'/'.join(map(str,p)),len(b),len(m)) for f,L in o.items() for p,k,b,m in L])
