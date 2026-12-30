"""Các phố đã đo quanh trường, mọi vòng gộp lại một chỗ cho ghep.py, via.py, cot_pho.py (« import vong as V1 »).
Vòng 1 có mã riêng (vong1.py : vòng xuyến, dải phân cách, mối nối với map trường). Từ vòng 2 trở đi chỉ cần thêm tệp vong<N>_so_do.json :
  nut  [[nút OSM cũ], [nút mới]] : ngã tư dời theo tim đo ; bo [x, y, bán kính m] : miệng phố không đo góc thì bo cung tròn
  pho  mỗi phố : truc, mat_cat [mét dọc tim, tim → bó vỉa trái, phải, tim → mặt nhà trái, phải], goc, vach, do_vat, day_dien, cay, dai_phan_cach (đa giác), chac, và
       gach [trái, phải] : xam | do | tn_d | xm | null (không có hè) ; nhua : tên mẫu trong NHUA_PHO (v37/via_he.js) ; vang_m [trái, phải] : dải gạch vàng cách bó vỉa
       san [đa giác, …] ở đầu tệp : lòng đường mở của ngã nhiều nhánh, quanh nó lát hè 3,2 m (vòng 5 : Ngã Sáu, ngã năm Tuệ Tĩnh)
       osm [tên phố OSM bị thay, hộp x0 y0 x1 y1] ; dau, cuoi : nút nối thêm ở hai đầu ; moi + mau_osm : phố chưa có trên OSM, mượn thuộc tính của phố kia."""
import os,glob,json,math,numpy as np,shapely,shapely.ops
from shapely.geometry import Polygon,LineString,Point,box
import vong1 as V1, doc_lap as DLP
M=39.37; D_=os.path.dirname(os.path.abspath(__file__)); TRUONG=V1.TRUONG; TRANH=TRUONG.union(DLP.VUNG)      # chỗ các vòng không vẽ vào : map trường, quảng trường Độc Lập (doc_lap.py)
LOAI=[('chậu',None),('hoa giấy',None),('cau bụi','cau_vua'),('cắt phẳng','bang'),('bụi cỏ',None),('dây leo',None),('tre cảnh',None),('trụi lá','cay_non'),('non','cay_non'),('phượng','sau'),('bằng lăng','bang_lang_hoa'),('hoa tím','bang_lang_hoa'),('xà cừ','sau'),('sấu','sau'),('bàng','bang'),('lim xẹt','sau'),('lá to','bang'),('thân to','sau'),('cổ thụ','sau'),('tán rộng','sau'),('tán rậm','hoa_sua')]
RONG=lambda l,w,r:l.buffer(w/2,quad_segs=4)      # lòng đường của phố ngang chưa đo ; ghep.py thay bằng bảng bề rộng của nó
class Vong:
  def __init__(s,tep):
    d=json.load(open(tep)); s.S=d['pho']; s.nut=d.get('nut',[]); s.BO=[tuple(b) for b in d.get('bo',[])]; s.MEP={k:V1.doc(p) for k,p in s.S.items()}
    s.GIAI=[Polygon(z['poly']).buffer(0) for p in s.S.values() for z in p['dai_phan_cach']]
    s.DAO=[Polygon(z['poly']).buffer(0) for p in s.S.values() for z in p['dai_phan_cach'] if z.get('do')]      # đảo gờ sơn đỏ trắng cả vòng
    s.LOI=[LineString(z['loi']).buffer(1.1*M,cap_style='flat') for p in s.S.values() for z in p['dai_phan_cach'] if z.get('loi')]; s.HANG=[LineString([h[:2],h[2:]]).intersection(Polygon(z['poly']).buffer(-1.6*M)) for p in s.S.values() for z in p['dai_phan_cach'] for h in z.get('hang',[])]      # lối đi, hàng bụi xén trên đảo
    he=[*s.GIAI]; long=[]
    for k,p in s.S.items():
      tT,tP,nT,nP=s.MEP[k]; g=V1.dai(tT,tP); long.append(g); he.append(V1.dai(nT if p['gach'][0] else tT,nP if p['gach'][1] else tP))
    s.SAN=[Polygon(q).buffer(0) for q in d.get('san',[])]; long+=s.SAN; he+=[q.buffer(3.2*M,join_style='round') for q in s.SAN]      # lòng đường mở ở ngã nhiều nhánh
    s.DUONG=shapely.union_all(long).difference(shapely.union_all(s.GIAI)).difference(TRANH)
    s.V=shapely.union_all(he).difference(TRANH).buffer(1).buffer(-1); s.ten={p['osm'][0] for p in s.S.values() if p.get('osm')}|{p['moi'] for p in s.S.values() if p.get('moi')}|{p['lan'][0] for p in s.S.values() if p.get('lan')}
    s.MUI=[Polygon(z['poly']).buffer(0) for p in s.S.values() for z in p['dai_phan_cach'] if z.get('mui')]; s.RAO=[Polygon(z['poly']).buffer(-.62*M,quad_segs=4) for p in s.S.values() for z in p['dai_phan_cach'] if z.get('rao')]      # dải chỉ sơn đỏ trắng hai mũi ; hàng bụi xén chạy sát mép dải
    s.GOC=[(q['nga_tu'],np.array(q['bo_via'],float),q['mat_nha'] or []) for p in s.S.values() for q in p['goc'] if not Point(q['bo_via'][len(q['bo_via'])//2]).within(TRUONG)]
    s.NGO=[shapely.ops.substring(LineString(p['truc']),150,LineString(p['truc']).length-150).buffer(max(170,p['mat_cat'][0][1]*M+95),cap_style='flat') for p in s.S.values() if not any(p['gach'])]      # ngõ không có hè
  def nan_rs(s,rs):
    """thay tim OSM bằng tim đo ; các phố khác nối vào nút mới"""
    moi=[]; mau={}
    for l,w,r in rs: mau.setdefault(r['n'],(w,r))
    rs=s.lan(rs)
    for p in s.S.values():
      if p.get('lan'): continue
      n=p.get('moi') or (p['osm'] or [None])[0] if p.get('osm') or p.get('moi') else next(iter(s.ten_nhom(p)),None)
      w,r=mau[p.get('mau_osm') or n]; c=[tuple(q) for q in p['truc']]
      if p.get('dau'): c=[tuple(p['dau']),*(q for q in c if math.hypot(q[0]-p['dau'][0],q[1]-p['dau'][1])>230)]
      if p.get('cuoi'): c=[*(q for q in c if math.hypot(q[0]-p['cuoi'][0],q[1]-p['cuoi'][1])>60),tuple(p['cuoi'])]
      moi.append([c,2*float(np.median([e[1]+e[2] for e in p['mat_cat']]))/2*M,dict(r,n=n)])
    HOP=[(p['osm'][0],box(*p['osm'][1])) for p in s.S.values() if p.get('osm')]; cu=[]
    for l,w,r in rs:
      h=[b for n,b in HOP if n==r['n']]
      h=[shapely.union_all(h)] if h else h      # một phố có hai hộp (hai bờ hồ Hào Thành)
      if h and l.geom_type=='LineString' and l.intersects(h[0]):
        cu+=[[[tuple(q) for q in g.coords],w,r] for u in h for g in (lambda z:getattr(z,'geoms',[z]))(l.difference(u)) if g.geom_type=='LineString' and g.length>60]
      else: cu.append([[tuple(q) for q in l.coords] if l.geom_type=='LineString' else l,w,r])
    dau=[q for c,*_ in moi for q in(c[0],c[-1])]; o=[]
    for c,w,r in cu:
      if not isinstance(c,list): o.append((c,w,r)); continue
      for i,q in enumerate(c):
        v=next((tuple(b) for a,b,*n in s.nut if (not n or n[0]==r['n']) and math.hypot(a[0]-q[0],a[1]-q[1])<30),None)
        if not v and i in(0,len(c)-1) and r['n'] in s.ten and dau: v=min(dau,key=lambda z:math.hypot(z[0]-q[0],z[1]-q[1])); v=v if math.hypot(v[0]-q[0],v[1]-q[1])<80 else None
        if v: c[i]=v
      o.append([c,w,r])
    diem=[tuple(b) for _,b,*n in s.nut]+dau
    for e in[*moi,*(e for e in o if isinstance(e[0],list))]:      # điểm chung : mọi phố đi qua nút đều có đỉnh ở đó, để xe rẽ được
      for q in diem:
        L=LineString(e[0]); P=Point(q)
        if L.distance(P)<45 and min(math.hypot(q[0]-a,q[1]-b) for a,b in e[0])>1:
          t=L.project(P); k=sum(L.project(Point(z))<t for z in e[0]) if len(e[0])>2 else 1; e[0].insert(min(max(k,1),len(e[0])-1),q)
    gon=lambda c:[q for i,q in enumerate(c) if not i or math.hypot(q[0]-c[i-1][0],q[1]-c[i-1][1])>1]
    return [(LineString(c) if isinstance(c,list) else c,w,r) for c,w,r in ([gon(c),w,r] if isinstance(c,list) else [c,w,r] for c,w,r in [*o,*moi]) if not isinstance(c,list) or len(c)>1]
  def lan(s,rs):      # phố đôi giữ hai tim OSM một chiều : đưa từng đỉnh vào giữa nửa đường đo được ; phố khác nối theo
    doi=[]; o=[]
    for p in s.S.values():
      if not p.get('lan'): continue
      n,y0,y1,*X=p['lan']; X=X or(-1e9,1e9); L=LineString(p['truc']); m=np.array([e[:3] for e in p['mat_cat']],float)
      for l,w,r in rs:
        if r['n']!=n or l.geom_type!='LineString': continue
        for q in l.coords:
          if not(y0<q[1]<y1 and X[0]<q[0]<X[1]) or any(a==q for a,_ in doi): continue
          t=L.project(Point(q)); a,b=L.interpolate(max(0,t-50)),L.interpolate(min(L.length,t+50)); u=np.array([b.x-a.x,b.y-a.y]); u/=np.hypot(*u); g=L.interpolate(t); k=1 if u[0]*(q[1]-g.y)-u[1]*(q[0]-g.x)>0 else -1
          d=(float(np.interp(t/M,m[:,0],m[:,1 if k>0 else 2]))+1.8)/2*M*k; doi.append((q,(round(g.x-u[1]*d,1),round(g.y+u[0]*d,1))))
    f=lambda q:next((b for a,b in doi if math.hypot(a[0]-q[0],a[1]-q[1])<3),q)
    return [(LineString([f(q) for q in l.coords]) if doi and l.geom_type=='LineString' else l,w,r) for l,w,r in rs]
  def ten_nhom(s,p):      # đoạn không ghi « osm » thuộc phố liền trước nó trong tệp
    t=None
    for q in s.S.values():
      if q.get('osm'): t=q['osm'][0]
      if q is p: return [t]
  def long_duong(s,rs):      # lòng đường trong vùng : hình đo, thêm miệng các phố ngang chưa đo
    return shapely.union_all([s.DUONG,*(q.intersection(s.V) for l,w,r in rs if r['n'] not in s.ten and l.intersects(s.V) for q in[RONG(l,w,r)])]).difference(shapely.union_all(s.GIAI))
  def NEN(s):
    o=[]
    for k,p in s.S.items():
      L=LineString(p['truc']); R_=p.get('vung',460); a,b=p['truc'][0],p['truc'][-1]; goc=round(math.atan2(b[1]-a[1],b[0]-a[0]),4)
      for i,g in enumerate(p['gach']):
        if g: o.append((g,goc,shapely.union_all([L.buffer(R_*(1-2*i),single_sided=True),*(Point(q).buffer(R_-130).difference(L.buffer(R_*(2*i-1),single_sided=True)) for q in(a,b))])))
    return o
  def NHUA(s):
    return [(p['nhua'],round(math.atan2(p['truc'][-1][1]-p['truc'][0][1],p['truc'][-1][0]-p['truc'][0][0]),4),V1.dai(*s.MEP[k][:2]).buffer(30)) for k,p in s.S.items()]
  def dai_vang(s):
    o=[]
    for k,p in s.S.items():
      for i,m in enumerate(p.get('vang_m') or []):
        if m: o.append(LineString(s.MEP[k][i]).offset_curve((1-2*i)*m*M))
    return o
  def cay(s): return [c for p in s.S.values() for c in cay_pho(p)]
def cay_pho(p):
  o=[]
  for c in p['cay']:
    m=next((m for t,m in LOAI if t in c['loai']),'sau')
    if m and c['cao_m']>=2.5 and not TRUONG.buffer(40).contains(Point(c['x'],c['y'])): o.append([c['x'],c['y'],m,c['cao_m'],c['tan_m'],min(c['day'],2)])      # mẫu cây chỉ có ba độ dày 0 - 2
  return o
VS=[Vong(t) for t in sorted([*glob.glob(D_+'/vong[2-9]_so_do.json'),*glob.glob(D_+'/vong[12][0-9]_so_do.json')],key=lambda t:int(''.join(c for c in os.path.basename(t) if c.isdigit())))]
_gop=lambda ten:shapely.union_all([getattr(V1,ten),*(getattr(v,ten) for v in VS)])
V=_gop('V'); VC=V.buffer(45); V_NGOAI=shapely.union_all([v.V for v in VS]); S={**V1.S,**{k:p for v in VS for k,p in v.S.items()},'pham_hong_thai':json.load(open(D_+'/pham_hong_thai_do.json'))}; BO=[*V1.BO,*(b for v in VS for b in v.BO)]
_do=[g for v in VS for g in v.GOC]; GOC=[g for g in V1.GOC if all(np.hypot(*(g[1][len(g[1])//2]-h[1][len(h[1])//2]))>250 for h in _do)]+_do      # góc đo ở hai vòng : lấy lần đo sau
DAO=[*V1.DAO,*(g for v in VS for g in v.DAO)]; GIAI=[*V1.GIAI,*(g for v in VS for g in v.GIAI)]; GIAI_MUI=[*V1.GIAI,*(g for v in VS for g in v.MUI)]; TUE=V1.TUE; hoa=V1.hoa
def bui(): return [*V1.bui(),*([c['x'],c['y'],round(c['tan_m']/2,2)] for v in VS for p in v.S.values() for c in p['cay'] if 'hình cầu' in c['loai'])]
def rao_cay():
  o=V1.rao_cay()
  for v in VS:
    for b in v.RAO:
      for q in getattr(b,'geoms',[b]): o.append(np.round(shapely.get_coordinates(q.exterior.simplify(2)),1).ravel().tolist())
    for l in v.HANG:
      for q in getattr(l,'geoms',[l]):
        if q.geom_type=='LineString' and q.length>120: o.append(np.round(shapely.get_coordinates(q.buffer(14,cap_style='flat').exterior),1).ravel().tolist())
    for h in v.S.values():
      for q in h.get('hang_xen',[]): o.append(np.round(q,1).ravel().tolist())
  return o
NGO=shapely.union_all([g for v in VS for g in v.NGO])
def co(): return [*V1.co(),*(Polygon(q) for v in VS for h in v.S.values() for q in h.get('bon_co',[])),*(g.buffer(-.4*M,quad_segs=4).difference(shapely.union_all(v.LOI)) for v in VS for g in v.GIAI)]
def nan_rs(rs):
  rs=V1.nan_rs(rs)
  for v in VS: rs=v.nan_rs(rs)
  return rs
def long_duong(rs): return shapely.union_all([V1.long_duong(rs),*(v.long_duong(rs) for v in VS)]).difference(shapely.union_all([g for v in VS for g in v.GIAI]))
def NEN(): return [*(e for v in VS for e in v.NEN()),*V1.NEN()]
def NHUA(): return [*V1.NHUA(),*(e for v in VS for e in v.NHUA())]
def dai_vang(): return [*V1.dai_vang(),*(e for v in VS for e in v.dai_vang())]
PHT=json.load(open(D_+'/pham_hong_thai_do.json'))      # Phạm Hồng Thái : tim, bề rộng ở nan_pho.py ; ở đây chỉ có cột, dây, biển, cây
def cay(): return [*V1.cay(),*(c for v in VS for c in v.cay()),*cay_pho(PHT)]
def son(TP):
  """vạch sơn của mọi vòng : trắng, vàng"""
  t,v=V1.son(V1.mat_duong(TP))
  for q in VS: a,b=V1.son(V1.mat_duong(TP,q.V),q.S); t+=a; v+=b
  return t,v
def do_dac(TP):
  C,D=V1.do_dac(V1.mat_duong(TP))
  for V_,S_,G_ in[*((q.V,q.S,[*q.GIAI]) for q in VS),(LineString(PHT['vung']).buffer(400),{'pham_hong_thai':PHT},[])]:
    c,d=V1.do_dac(V1.mat_duong(TP,V_),S_,G_); giu={}
    for i,e in enumerate(c):      # vật đã có ở vòng trước (đo hai lần ở miệng phố) : dùng cái cũ
      j=next((j for j,f in enumerate(C[:len(C)]) if f[1][:4]==e[1][:4] and math.hypot(f[2]-e[2],f[3]-e[3])<70 and f[0] not in S_),None)
      if j is None: j=len(C); C.append(e)
      giu[i]=j
    D+=[[giu[a],giu[b],k] for a,b,k in d if giu[a]!=giu[b]]
  return C,D
