"""Vỉa hè, gờ bó vỉa và chỗ trồng cây cho v37, tính từ thanh_pho.json và khoi_do.json (chạy lại sau ghep.py, do_anh.py, do_pho.py).
python3 -I via.py <v37/tp/>   →  via.json : he (tam giác vỉa hè theo ô), bo (gờ : đường gấp khúc, vỉa hè bên trái), cay ([x, y, loại, hạt])"""
import json,math,sys,os,collections,numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point,box
from shapely import STRtree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import nan_pho as NP_,doc_lap as DLP,vong as V1,thd_long as THL
O=sys.argv[1]; J=json.load(open(O+'/thanh_pho.json')); D=json.load(open(O+'/khoi_do.json')); O_=J['o']; GO=9; NHO=3072   # GO : bề ngang mặt vát của gờ ; NHO : cạnh ô nhỏ khi cắt tam giác (va chạm tìm nhanh)
def hop(v):
  t=shapely.polygons(np.array(v,float).reshape(-1,3,2)); return shapely.union_all(t[shapely.area(t)>1],grid_size=.5).buffer(2,join_style='mitre').buffer(-2,join_style='mitre')
road=hop(sum((c['r'] for c in J['cells'].values()),[])); walk=hop(sum((c['h'] for c in J['cells'].values()),[])+D['he'])
# chỗ nối với map trường : đầu phố Chu Văn An hở một dải 65 đơn vị (va = tam giác đường và đất lấp vào) 
CVA=box(-2345,-836,-2143,-764); road=road.union(CVA); walk=shapely.union_all([walk,box(-2391,-836,-2345,-764),box(-2143,-836,-2099,-764),box(-3430,1590,-3075,1770),Polygon([(-3110,1976),(-2902,1976),(-2885,2066),(-3110,2106)])])   # hai hình cuối : vỉa hè nam, bắc Canh Nông chạy đến miệng ngõ cạnh trường
# lòng đường đo trên ảnh khảo sát (mat_cat.json) : rộng và lệch hơn dữ liệu OSM ; phần thêm được vẽ bằng « duong »
MC=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/mat_cat.json')); LONG=[]
for k,c in MC.items():
  if k=='ghi_chu': continue
  t=LineString(c['truc']); L,P_=[],[]
  for s in np.arange(c['tu'],min(c['den'],t.length-30)+1,60):
    q=t.interpolate(s); a,b=t.interpolate(max(0,s-60)),t.interpolate(min(t.length,s+60)); u=np.array([b.x-a.x,b.y-a.y]); u/=np.hypot(*u); m=np.interp(s,*zip(*c['tim'])); w=np.interp(s,*zip(*c['long'])) if isinstance(c['long'],list) else c['long']; L.append((q.x-u[1]*(m+w)*39.37,q.y+u[0]*(m+w)*39.37)); P_.append((q.x-u[1]*(m-w)*39.37,q.y+u[0]*(m-w)*39.37))
  LONG.append(Polygon(L+P_[::-1]).buffer(0))
  if 'he' in c:   # đoạn chưa có vỉa hè từ bảng nhà : lát từ bó vỉa vào quá mặt nhà 1 m
    V_=[]
    for s in np.arange(c['he'][0],c['he'][1]+1,60):
      q=t.interpolate(s); a,b=t.interpolate(max(0,s-60)),t.interpolate(min(t.length,s+60)); u=np.array([b.x-a.x,b.y-a.y]); u/=np.hypot(*u); m=np.interp(s,*zip(*c['tim'])); V_.append([(q.x-u[1]*(m+w)*39.37,q.y+u[0]*(m+w)*39.37) for w in(np.interp(s,*zip(*c['trai']))+1,-np.interp(s,*zip(*c['phai']))-1)])
    walk=walk.union(Polygon([v[0] for v in V_]+[v[1] for v in V_[::-1]]).buffer(0))
road0=road; LONG=[g.difference(V1.V) for g in LONG]; road=shapely.union_all([road,*LONG]); walk=walk.union(V1.V)
# góc bo của các ngã tư trên phố đã nắn (nan_pho.py, GOC) : lấp chỗ lõm của lòng đường bằng cung tròn
for (x,y),r in NP_.GOC:
  for k,(i,j) in dict(SW=(-1,-1),SE=(1,-1),NW=(-1,1),NE=(1,1)).items():
    q=(r[k] if isinstance(r,dict) else r)*39.37; z=road.intersection(box(x-900,y-900,x+900,y+900)).buffer(q,quad_segs=8).buffer(-q,quad_segs=8); road=road.union(z.intersection(box(min(x,x+i*450),min(y,y+j*450),max(x,x+i*450),max(y,y+j*450))))
GIAI_VS=shapely.union_all([g for v in V1.VS for g in v.GIAI])      # dải phân cách hẹp không bị cung bo góc lấp mất
for x,y,r in V1.BO:      # miệng phố của vòng 1 : bo cả hai góc
  q=r*39.37; z=road.intersection(box(x-900,y-900,x+900,y+900)).buffer(q,quad_segs=8).buffer(-q,quad_segs=8); road=road.union(z.intersection(box(x-420,y-420,x+420,y+420)).difference(V1.TRUONG).difference(GIAI_VS))
# góc phố bo tròn (goc_do.json : bó vỉa và mặt nhà đo trên ảnh, vài góc đoán) : phía nhà là vỉa hè, phía kia là lòng đường, hai đầu nối dần vào bó vỉa cũ
def doc_goc():
  O_=[]
  for g in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/goc_do.json')):
    if 'bo_via' not in g or any(k in g['nga_tu'] for k in('Nguyễn Văn Tố','Canh Nông','Đoàn Thị Điểm','Thi Sách')): continue   # các ngã này đo theo tim phố cũ : nay góc bo tính từ tim mới (nan_pho.py, GOC)
    if V1.V.contains(Point(g['bo_via'][len(g['bo_via'])//2])): continue   # vòng 1 : đã đo lại
    if any(np.hypot(*(g['bo_via'][len(g['bo_via'])//2]-h[1][len(h[1])//2]))<250 for h in V1.GOC): continue
    O_.append((g['nga_tu']+' '+g['goc'],np.array(g['bo_via'],float),g.get('mat_nha') or []))
  return O_+V1.GOC
def noi_dau(c,bien,dai=0):   # dai : đoạn nối dài thêm khi bó vỉa cũ lệch nhiều
  t=c[0]-c[min(2,len(c)-1)]; t/=np.hypot(*t); q=c[0]+t*(170+dai); n=shapely.shortest_line(Point(q),bien); return np.vstack([shapely.get_coordinates(n)[1],c]) if n.length<170 else c
def loc(p): return shapely.union_all([q for q in getattr(p,'geoms',[p]) if q.geom_type=='Polygon' and q.area>1])
LONG_DO=shapely.union_all([v.DUONG for v in V1.VS]).buffer(-20)
GOCP=[]   # [tên ngã tư, vùng vỉa hè góc, đường mặt nhà, nhà bên trái đường ấy]
for ten,c,mat in doc_goc():
  d=400 if 'Đô Lương' in ten else 0; c=noi_dau(noi_dau(c,road.boundary,d)[::-1],road.boundary,d)[::-1]; l=LineString(c); m=l.interpolate(.5,normalized=True); a,b=l.interpolate(.45,normalized=True),l.interpolate(.55,normalized=True)
  trai=l.buffer(165,single_sided=True); phai=l.buffer(-165,single_sided=True); k=Point(c.mean(0)) if not len(mat) else Point(np.mean(mat,0)); hong=(b.x-a.x)*(k.y-a.y)-(b.y-a.y)*(k.x-a.x)>0   # nhà ở phía lõm của góc
  if not len(mat) and abs(d_:=trai.intersection(road).area-phai.intersection(road).area)>9000 and hong!=(d_<0): print('góc đổi phía',ten,round(d_/1550)); hong=d_<0      # không đo mặt nhà, góc gần thẳng : phía ít lòng đường hơn là phía nhà
  nha_,duong_=(trai,phai) if hong else (phai,trai); duong_=duong_.difference(nha_); 
  if len(mat): h=shapely.union_all([nha_,*(Polygon([l.interpolate(i/12,normalized=True).coords[0],l.interpolate((i+1)/12,normalized=True).coords[0],p1,p0]).buffer(0) for i in range(12) for M_ in [LineString(mat if Point(mat[0]).distance(Point(c[0]))<Point(mat[-1]).distance(Point(c[0])) else mat[::-1])] for p0,p1 in [(M_.interpolate(i/12,normalized=True).coords[0],M_.interpolate((i+1)/12,normalized=True).coords[0])])]).difference(duong_)
  else: h=nha_
  h=loc(h.difference(LONG_DO))      # vỉa hè góc không được cắt ngang lòng đường đã đo
  road=loc(road.difference(h).union(duong_)); walk=loc(walk.union(h).difference(duong_)); GOCP.append((ten,h,LineString(mat) if len(mat) else None,l))
  thua=[q for q in getattr(walk.difference(road),'geoms',[]) if q.area<93000 and q.distance(l)<400 and q.distance(h)>5]; road=loc(shapely.union_all([road,*thua]))   # mẩu vỉa hè cũ còn sót giữa ngã tư
road,walk=map(loc,THL.nga_tu_nam(*THL.sua(road,walk,DLP.VUNG)))   # Trần Hưng Đạo : bó vỉa và miệng phố ngang đo trên ảnh
road=loc(shapely.union_all([road.difference(DLP.VUNG),DLP.DUONG])); walk=loc(walk.union(DLP.VUNG))   # quảng trường Độc Lập giữ đúng hình đo
# vòng xoay, dải phân cách : lỗ nhỏ của mặt đường cũng có gờ
road=road.difference(NP_.hbt_dao()); walk=walk.union(NP_.hbt_dao())   # dải phân cách đầu Hai Bà Trưng
he0=walk.difference(road); he=shapely.union_all([p for p in he0.geoms if p.area>4000 and p.buffer(-14).area>500])
he=he.buffer(-6,join_style='round',quad_segs=4).buffer(6,quad_segs=4)
bien=box(*J['bien']); via=[]; shapely.prepare(he)
L=shapely.line_merge(road.boundary.intersection(he.buffer(3)).difference(box(-3080,1600,-2800,2100)))   # chỗ nối Canh Nông với map trường : gờ dừng ngay mép, không quặt theo đầu mặt đường
for l in getattr(L,'geoms',[L]):
  if l.geom_type!='LineString' or l.length<60: continue
  l=l.simplify(1.5); c=shapely.get_coordinates(l); phieu=0
  for a,b in zip(c,c[1:]):   # vỉa hè phải nằm bên trái : hỏi mọi đoạn, tính theo chiều dài (một đoạn ngắn ở đầu có thể sai)
    w=np.hypot(*(b-a)); n=np.array([a[1]-b[1],b[0]-a[0]])/max(w,1e-6)*6; phieu+=w*(int(he.contains(Point((a+b)/2+n)))-int(he.contains(Point((a+b)/2-n))))
  if phieu<0: c=c[::-1]
  via.append(c)
CO=[DLP.DAO.buffer(-1.75*39.37,quad_segs=6),*V1.co(),NP_.hbt_dao().buffer(-.18*39.37,quad_segs=4)]; DO_=[]      # cỏ trên đảo và dải phân cách ; gờ sơn đỏ trắng
V1DO=shapely.union_all([*V1.DAO,*(g.intersection(box(-1e5,b,1e5,b+100)) for g in V1.GIAI_MUI for b in(g.bounds[1],g.bounds[3]-100) if b<14700 and round(b) not in(7604,-5402))]); V1M=shapely.union_all([*V1.DAO,*V1.GIAI]).buffer(4)      # vòng 1 : đảo gờ đỏ trắng, dải phân cách chỉ sơn hai mũi 2,5 m
manh=lambda g:[shapely.get_coordinates(q) for q in getattr(g,'geoms',[g]) if q.length>60]; V_=[]
for c in via:
  l=LineString(c)
  if l.hausdorff_distance(DLP.DAO.exterior)<60: DO_.append(c)
  elif l.intersects(V1M): d=V1DO.buffer(20); DO_+=manh(l.intersection(d)); V_+=manh(l.difference(d))
  else: V_.append(c)
via=V_
mat=he.difference(shapely.union_all([road.buffer(GO,quad_segs=3),*CO])).union(walk.difference(road).intersection(box(-3083,1600,-2880,2100))).simplify(1.5)
VUNG_NAN=box(-21700,-7300,-2900,4400)
for e in D['da']:
  if ((e.get('ma') or '')[:2] in('QT','TH','TG','TD') or VUNG_NAN.contains(Point(e['p'][0][:2]))) and (v:=Polygon(e['p']).buffer(0).intersection(road.buffer(8)).area/1550)>1: print('nhà lấn đường',e.get('ma') or e.get('so') or e['p'][0],round(v),'m²')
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
XAM=[];VANG=[];LAT=[];NHUA=[];GIU=[];VIEN=mat.intersection(shapely.union_all([DLP.DAO,DLP.GIAI,*V1.DAO,*V1.GIAI])); con=mat.difference(VIEN.buffer(.5))      # viền bê tông của đảo : vẽ riêng
z=con.intersection(DLP.VUNG); con=con.difference(z.buffer(.01)); x0,y0,x1,y1=z.bounds      # quảng trường Độc Lập : vỉa hè lát đá xám
for i in range(int(x0//NHO),int(x1//NHO)+1):
  for j in range(int(y0//NHO),int(y1//NHO)+1):
    if v:=tri(z.intersection(box(i*NHO,j*NHO,(i+1)*NHO,(j+1)*NHO))): LAT.append(['dlq',.3,v])      # viên đá xám 30 x 60 cm xếp so le
# ngã tư Trần Phú × Bùi Thị Cúc (ảnh 6/2025) : vỉa hè lát đá xám quanh 60 m
z=con.intersection(Point(-33642,-26438).buffer(60*39.37)); con=con.difference(z.buffer(.01)); x0,y0,x1,y1=z.bounds
for i in range(int(x0//NHO),int(x1//NHO)+1):
  for j in range(int(y0//NHO),int(y1//NHO)+1):
    if v:=tri(z.intersection(box(i*NHO,j*NHO,(i+1)*NHO,(j+1)*NHO))): LAT.append(['dlq',-2.25,v])
def chia(g,L_,*dau):      # cắt theo ô nhỏ, thêm vào danh sách
  if g.is_empty: return
  x0,y0,x1,y1=g.bounds
  for i in range(int(x0//NHO),int(x1//NHO)+1):
    for j in range(int(y0//NHO),int(y1//NHO)+1):
      if v:=tri(g.intersection(box(i*NHO,j*NHO,(i+1)*NHO,(j+1)*NHO))): L_.append([*dau,v])
for k,goc,vg in V1.NEN():      # vòng 1 : gạch từng bên phố (vong1.py) ; « do » là gạch đỏ chung
  z=con.intersection(vg.intersection(V1.V.buffer(90))); con=con.difference(z.buffer(.01))
  if k=='do': GIU.append(z)
  elif k=='xam': chia(z,XAM,goc)
  else: chia(z,LAT,k,goc)
for l in V1.dai_vang(): 
  for q in (lambda g:getattr(g,'geoms',[g]))(l.intersection(he.buffer(-14)).difference(shapely.union_all([*V1.DAO,*V1.GIAI]))):
    if q.geom_type=='LineString' and q.length>60: w=np.round(shapely.get_coordinates(q)).astype(int).tolist(); VANG+=[[*a,*b] for a,b in zip(w,w[1:])]
for k,c in MC.items():
  if k=='ghi_chu': continue
  t=LineString(c['truc']); q=c['truc']; ten={'QT':'Quang Trung','THD':'Trần Hưng Đạo'}.get(k,k); GP=[(h,min(zip(q,q[1:]),key=lambda e:LineString(e).distance(h.centroid))) for n,h,*_ in GOCP if n.startswith(ten)]
  for a,b in zip(q,q[1:]):
    z=con.intersection(shapely.union_all([LineString([a,b]).buffer(max(e[1] for e in c['trai']+c['phai'])*39.37+75,cap_style='flat'),*(h for h,e in GP if e==(a,b))])); con=con.difference(z.buffer(.01))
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
    g=LineString(L).simplify(1).intersection(mat.buffer(-12)).difference(shapely.union_all([V1.V,*(h for _,h,m,_ in GOCP if m is not None)]))
    for l in getattr(g,'geoms',[g]):
      if l.length>60: w=np.round(shapely.get_coordinates(l)).astype(int).tolist(); VANG+=[[*m,*n] for m,n in zip(w,w[1:])]
mat=con
for ten,h,m,l in GOCP:   # dải vàng ở góc phố : theo mặt nhà, cách 1,15 m về phía bó vỉa
  if m is None or not ten.startswith(('Quang Trung','Trần Hưng Đạo')): continue
  g=min((m.offset_curve(d*1.15*39.37) for d in(1,-1)),key=lambda g:g.distance(l)+g.centroid.distance(l)).intersection(h.buffer(-12)).simplify(1)
  for q in getattr(g,'geoms',[g]):
    if q.geom_type=='LineString' and q.length>60: w=np.round(shapely.get_coordinates(q)).astype(int).tolist(); VANG+=[[*a,*b] for a,b in zip(w,w[1:])]
# phố lát gạch riêng (nhìn trên Street View) : [kiểu, góc phố, tam giác] ; mặt nhựa riêng từng phố : [kiểu, góc, tam giác], phủ lên mặt đường chung
quaQT=shapely.union_all([*LONG,DLP.VUNG]); chia(road.intersection(DLP.VUNG).difference(DLP.DAO),NHUA,'qt',.3)      # quảng trường : nhựa xám nhạt, ít vá
for k,goc,vg in V1.NHUA(): d=road.intersection(vg.intersection(V1.V)).difference(quaQT); quaQT=quaQT.union(d.buffer(.01)); chia(d,NHUA,k,goc)
for i,p in enumerate(J['duong']):
  ten=J['ten'][p[0]]; c=np.array(p[2],float).reshape(-1,2); k={'Phố Nguyễn Văn Tố':'nvt','Phố Canh Nông':'cn','Phố Phạm Hồng Thái':'pht','Phố Đô Lương':'dl'}.get(ten)
  if not k or c[:,0].max()>-2900 and k=='cn' or c[:,0].max()<-17600 and k!='pht': continue
  for a,b in zip(c,c[1:]):
    if np.hypot(*(b-a))<2: continue
    v=(b-a)/np.hypot(*(b-a)); v=v if v[0]>0 else -v; goc=round(math.atan2(v[1],v[0]),4); vung=LineString([a,b]).buffer(330,cap_style='flat').union(Point(a).buffer(200)).union(Point(b).buffer(200)); nua=[(k,vung)]
    if k=='dl': n=np.array([-v[1],v[0]]); nua=[(q,vung.intersection(Polygon([a-v*300,b+v*300,b+v*300+n*h,a-v*300+n*h] if (b-a)@v>0 else [b-v*300,a+v*300,a+v*300+n*h,b-v*300+n*h]))) for q,h in(('dl_b',400),('dl_n',-400))]
    for q,vg in nua:
      z=con.intersection(vg); con=con.difference(z.buffer(.01)); d=road.intersection(vg).intersection(LineString([a,b]).buffer(170)).difference(quaQT); quaQT=quaQT.union(d.buffer(.01))
      for g,L_,cach in((z,LAT,NHO),(d,NHUA,NHO)):
        if g.is_empty: continue
        x0,y0,x1,y1=g.bounds
        for ii in range(int(x0//cach),int(x1//cach)+1):
          for jj in range(int(y0//cach),int(y1//cach)+1):
            t_=tri(g.intersection(box(ii*cach,jj*cach,(ii+1)*cach,(jj+1)*cach)))
            if t_: L_.append([q if L_ is LAT else k,goc,t_])
mat=shapely.union_all([con,*GIU])
ps=[p for p in getattr(mat,'geoms',[mat]) if p.geom_type=='Polygon' and p.area>1]; T=STRtree(ps); HE=collections.defaultdict(list); x0,y0,x1,y1=mat.bounds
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
TRONG=[(-6900,-8233,230)]; TT_=Polygon([(-41100,-35050),(-40600,-34800),(-38600,-33750),(-37600,-33350),(-37600,-32700),(-41100,-34000)]); cay=[c for c in cay if not TT_.contains(Point(c[:2])) and all(np.hypot(c[0]-x,c[1]-y)>r for x,y,r in TRONG) and not(-16700<c[0]<-5700 and 1900<c[1]<3300) and not(-10500<c[0]<-8000 and 500<c[1]<4500)]   # không trồng cây che cổng chùa Thiên Phúc, trước trung tâm thương mại T&T (ảnh 6/2025 : chỉ có chậu cây thấp)
cay=[c for c in cay if not DLP.VUNG.contains(Point(c[:2])) and not V1.VC.contains(Point(c[:2]))]+[[*(int(round(float(w))) for w in DLP.px(p)),i%3,(i*379)%1000] for i,p in enumerate(DLP.CAY)]
# cây thật đã khảo sát (cay/cay_pho.py) : bỏ cây tự rải ở Quang Trung và quanh cây thật ở Trần Hưng Đạo ; cây vỉa hè kéo về cách bó vỉa 1 m, tránh lòng đường
that=[]; F=O+'/cay_pho.json'
if os.path.exists(F):
  KB=STRtree([LineString(c) for c in via]); LK=[LineString(c) for c in via]; QTx=LineString([(-12400,-10631),(-11234,-6542),(-10417,-3240),(-9487,755),(-8992,2510)]).buffer(560,cap_style='flat')
  V1C=V1.cay(); V1T=np.array([c[:2] for c in V1C]); V1C=[[*c,1] for c in V1C]
  for x,y,m,h,t,d,san in [c for c in json.load(open(F)) if np.hypot(*(V1T-c[:2]).T).min()>200 or not V1.V.contains(Point(c[:2]))]+V1C:
    P=Point(x,y)
    if y>700 and -11000<x<-8000 and not san: continue   # đoạn Quang Trung có dãy nhà v6 : đã có cây sẵn
    if not san:
      l=LK[KB.nearest(P)]; s=l.project(P); p,q=l.interpolate(max(0,s-3)),l.interpolate(min(l.length,s+3)); c=l.interpolate(s); v=np.array([q.x-p.x,q.y-p.y]); v/=np.hypot(*v)+1e-9; X,Y=c.x-v[1]*38,c.y+v[0]*38
      if math.hypot(X-x,Y-y)<180 or road.contains(P): x,y=X,Y   # xa hơn : đoạn phố thuộc map trường (không có bó vỉa ở đây) hoặc góc phố, giữ chỗ đo
    if road.contains(P:=Point(x,y)):   # còn rơi vào lòng đường (góc phố, sân) : đưa qua bó vỉa gần nhất, cách 1 m
      l=LK[KB.nearest(P)]; s=l.project(P); p,q=l.interpolate(max(0,s-3)),l.interpolate(min(l.length,s+3)); c=l.interpolate(s); v=np.array([q.x-p.x,q.y-p.y]); v/=np.hypot(*v)+1e-9; x,y=c.x-v[1]*38,c.y+v[0]*38
    that.append([round(x),round(y),m,h,t,d])
  XY=np.array([t[:2] for t in that]); THx=THL.T.buffer(420,cap_style='flat').union(LineString(json.load(open(os.path.dirname(os.path.abspath(__file__))+'/o_pho/hai_ba_trung.json'))['truc']).buffer(300,cap_style='flat')); cay=[c for c in cay if not QTx.contains(Point(c[:2])) and not THx.contains(Point(c[:2])) and np.hypot(*(XY-c[:2]).T).min()>330]
cay=[c for c in cay if not V1.TRUONG.contains(Point(c[:2]))]+[[-3342,1700,0,218]]      # trong hộp map trường : giữ đúng một cây tự rải đã có, không để số ngẫu nhiên làm nó đổi chỗ
print('cây thật',len(that),'cây tự rải',len(cay),'tam giác vỉa hè',sum(map(len,HE.values()))//6)
DAO_=dict(vien=tri(VIEN),co=tri(shapely.union_all(CO)),hoa=[[m,tri(shapely.transform(g.buffer(0),DLP.px))] for m,g in DLP.hoa()]+[[m,tri(g)] for m,g in V1.hoa()],tue=[[int(round(float(w))) for w in p] for p in [*map(DLP.px,DLP.TUE),*V1.TUE]],rao=V1.rao_cay(),bui=V1.bui()+THL.bui(),bo=[np.round(c).astype(int).ravel().tolist() for c in DO_])
json.dump(dict(dao=DAO_,duong=tri(CVA)+tri(road.difference(road0)),xam=XAM,lat=LAT,nhua=NHUA,vang=VANG,dat=tri(box(-2872,-836,240,-764)),he=HE,bo=[np.round(c).astype(int).ravel().tolist() for c in via],cay=cay,that=that),open(O+'/via.json','w'),separators=(',',':')); print(os.path.getsize(O+'/via.json')/1e6,'MB')
