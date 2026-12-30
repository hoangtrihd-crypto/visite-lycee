"""Vòng 1 quanh trường : Thanh Niên (hai đầu, ngoài map trường), Chu Văn An, Chợ Con, Phạm Sư Mệnh, vòng xuyến Thống Nhất, Trần Hưng Đạo đông (26/12/2026).
Số đo : vong1_so_do.json (Street View + vệ tinh ; mục « chac » của từng phố ghi chỗ đo và chỗ đoán). File này đổi số đo thành hình, giữ một chỗ duy nhất.
Map trường không bị đụng : mọi thứ rơi vào TRUONG bị bỏ ; ở hai mối nối Thanh Niên và đầu Chu Văn An, bó vỉa chuyển dần từ mép map trường sang số đo (hàm k_).
ghep.py lấy nan_rs, V, DUONG ; via.py lấy V, DUONG, GOC, DAO, NEN, co(), cay() ; cot_pho.py lấy son(), do_dac()."""
import os,json,math,numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point,box
M=39.37; S=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/vong1_so_do.json'))
TN,CVA,CC,PSM,TNH,THD=(S[k] for k in('thanh_nien','chu_van_an','cho_con','pham_su_menh','thong_nhat','tran_hung_dao'))
TRUONG=shapely.union_all([box(-3430,-836,1100,3400),box(480,-5302,3640,7604)])      # phần của map trường : không vẽ gì vào đây
NAM,BAC,BAC2=-5302,7604,14900      # hai mép map trường trên Thanh Niên ; chỗ nối lại với hình OSM ở phía bắc
mem=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
def k_(y):      # 0 : theo mép map trường (hay hình OSM ở đầu bắc) ; 1 : theo số đo
  y=np.asarray(y,float); return mem((BAC2-y)/1300)      # từ 30/12/2026 đường đi đúng số đo cả đoạn trước trường (LE : không lượn) ; dãy nhà của map trường dịch theo, xem nan_truong.py
_t=np.array(TN['truc'])[::-1]; _L=LineString(TN['truc'])      # tim dải phân cách
_s=np.array([[ _L.interpolate(m[0]*M).y,m[1]*M,m[2]*M] for m in TN['mat_cat']])[::-1]
tim=tim0=lambda y:np.interp(y,_t[:,1],_t[:,0]); W0,E0,T0=1192.,1885.,1546.      # trước trường : bó vỉa tây giữ của map trường ; đường đôi liên tục (LE 30/12/2026), bó vỉa đông và tim dải phân cách mới (truoc_cong.py)
def mep(y):      # bó vỉa tây, đông của Thanh Niên theo y
  y=np.asarray(y,float); k=k_(y); n=y>13000; return (np.where(n,1185,W0)*(1-k)+(tim0(y)-np.interp(y,_s[:,0],_s[:,2]))*k, np.where(n,1957,E0)*(1-k)+(tim0(y)+np.interp(y,_s[:,0],_s[:,1]))*k)
def nan_tn(x,y):      # số đo → chỗ vẽ : mặt đường nắn cho khớp bó vỉa mới, ngoài bó vỉa thì đi theo bó vỉa
  x,y=np.asarray(x,float),np.asarray(y,float); k=np.where(y>13000,1,k_(y)); t=tim0(y); w=t-np.interp(y,_s[:,0],_s[:,2]); e=t+np.interp(y,_s[:,0],_s[:,1]); W,E=mep(y); T=(1-k)*T0+k*t
  o=np.where(x<w,x+W-w,np.where(x<t,W+(x-w)*(T-W)/(t-w),np.where(x<e,T+(x-t)*(E-T)/(e-t),x+E-e))); return np.where(y>13000,x,o)
def _nan(L): return [[round(float(nan_tn(p[0],p[1])),1),*p[1:]] for p in L]
def _day(L): return shapely.get_coordinates(shapely.segmentize(LineString(L),300)).tolist() if len(L)>1 else L      # chia nhỏ để nắn theo đường cong
TN['truc']=[[round(float(nan_tn(x,y)),1),y] for x,y in _day(TN['truc'])]
for z in TN['dai_phan_cach']: z['poly']=_nan(_day([*z['poly'],z['poly'][0]]))[:-1]
for z in TN['vach']: z['pts']=_nan(_day(z['pts']) if z['loai'] in('mep','tim_dut') else z['pts'])
for z in TN['goc']: z['bo_via']=_nan(z['bo_via']); z['mat_nha']=_nan(z['mat_nha'] or [])
for z in (*TN['do_vat'],*TN['cay']): z['x']=float(nan_tn(z['x'],z['y']))
_t2=np.array(TN['truc'])[::-1]; tim=lambda y:np.interp(y,_t2[:,1],_t2[:,0])
def doc(d):      # mặt cắt của một phố → hai bó vỉa, hai mặt nhà (None : bó vỉa + 2 m)
  L=LineString(d['truc']); m=np.array([[*r[:3],*(r[i] if r[i] is not None else r[i-2]+2 for i in(3,4))] for r in d['mat_cat']],float); o=[[],[],[],[]]
  for s in np.unique(np.r_[np.arange(0,L.length,60),[L.project(Point(p)) for p in d['truc']],L.length]):
    p=L.interpolate(s); a,b=L.interpolate(max(0,s-50)),L.interpolate(min(L.length,s+50)); u=np.array([b.x-a.x,b.y-a.y]); u/=np.hypot(*u); n=np.array([-u[1],u[0]]); v=[np.interp(s/M,m[:,0],m[:,i]) for i in(1,2,3,4)]
    for q,w,dau in zip(o,v,(1,-1,1,-1)): q.append((p.x+n[0]*w*dau*M,p.y+n[1]*w*dau*M))
  return [np.array(q) for q in o]
def dai(a,b): return shapely.union_all([Polygon([a[i],a[i+1],b[i+1],b[i]]).convex_hull for i in range(len(a)-1)])
# ---- phố nhỏ
cT,cP,ccT,ccP=doc(CC); pT,pP,pcT,pcP=doc(PSM); vT,vP,vcT,vcP=doc(CVA)
def noi(c,x0,x1):      # đầu bắc Chu Văn An : từ mép ngõ của map trường (x0 ở y = -836) sang số đo ở y = -1500
  c=c.copy(); k=mem((-836-c[:,1])/660); c[:,0]=c[:,0]*k+(np.interp(c[:,1],[-1500,-836],[x1,x0]))*(1-k); return c[_giu]
_giu=np.max([q[:,1] for q in(vT,vP,vcT,vcP)],0)<=-850; _x=lambda c,y:float(np.interp(y,c[::-1,1],c[::-1,0]))
vT,vP=(np.vstack([[x,-836],noi(c,x,_x(c,-1500))]) for c,x in((vT,-2143),(vP,-2345))); vcT,vcP=(np.vstack([[x,-836],noi(c,x,_x(c,-1500))]) for c,x in((vcT,-2099),(vcP,-2391)))
xuoi=lambda c,q:np.vstack([c,[q]])
D_CC=dai(cT,cP).union(Polygon([cT[0],cP[0],(-6520,-5800),(-6520,-5610)]))
D_PSM=shapely.union_all([dai(pT,pP),Polygon([pT[0],pP[0],(-2215,-5800),(-1995,-5800)]),Polygon([pT[-1],pP[-1],(-2115,-13740),(-1670,-13740)])])      # hai đầu kéo tới tim phố ngang
D_CVA=shapely.union_all([dai(vT,vP),Polygon([vT[-1],vP[-1],(-3042,-5760),(-2908,-5760)])])
# ---- Thanh Niên hai đầu, vòng xuyến, Trần Hưng Đạo đông
yB=np.arange(BAC,BAC2+1,50.); wB,eB=mep(yB); D_BAC=dai(np.c_[wB,yB],np.c_[eB,yB])
yN=np.r_[np.arange(NAM,-12650,-50)]; wN,eN=mep(yN); g={q['goc']:[tuple(p) for p in q['bo_via']] for q in TNH['goc']}; tT,tP,*_=doc(THD)      # trái = nam, phải = bắc
bac=[tuple(p) for p in tP if -2331<p[0]<150]; nam=[tuple(p) for p in tT if -1400<p[0]<-300]; cong={q['goc']:[tuple(p) for p in q['bo_via']] for q in THD['goc']}
VIEN=[*zip(wN,yN),*g['NW'],*bac,(-3000,-13519),(-3000,-13992),*cong['SW'][::-1],*cong['SE'][::-1],*nam[::-1],*g['SW'],(1300,-17500),(1023,-17950),(2620,-17950),(2622,-17300),(2645,-17090),(2720,-17020),(2850,-17000),(3050,-17060),(3240,-17130),(3400,-16860),*g['SE'][:-1][::-1],(5935,-15045),(5935,-14169),*g['NE'][::-1],*zip(eN[::-1],yN[::-1])]
D_NAM=Polygon(VIEN).buffer(0)
d_=lambda z:Polygon(z['poly']).buffer(0)
VONG=d_(TNH['dai_phan_cach'][0]); TAM=[d_(z) for z in TNH['dai_phan_cach'][1:3]]+[Polygon([(1999,-16545),(2012,-16528),(2200,-16526),(2240,-16545),(2257,-16594),(2187,-16900),(2160,-17250),(2354,-17990),(2068,-17990),(2003,-17300)])]      # đảo tròn, ba đảo cỏ (đảo nam sau y = -17300 : nối về hình OSM, đoán)
R_=Polygon([(1473,-17950),(1714,-17950),(1650,-17900),(1560,-17890)])      # mũi đảo giữa Bạch Đằng và Thanh Niên
P=[d_(z) for z in TN['dai_phan_cach']]
mui=lambda p,y,len_=90:p.intersection(box(0,-20000,4000,y)).buffer(-20).buffer(20,quad_segs=6)      # mũi tròn mới
GIAI_N=P[5]; GIAI_B=P[1]; GIAI_N4=P[4].intersection(box(0,-9000,4000,NAM)); GIAI_B3=P[2].intersection(box(0,BAC,4000,9000))      # hai mảnh sau nối tiếp dải phân cách trước trường
_y=np.arange(13600,BAC2+91,50.); _k=np.where(_y>BAC2,0,k_(_y)); GIAI_B2=shapely.union_all([P[0].intersection(box(0,13000,4000,13605)),dai(np.c_[1539*(1-_k)+1493*_k,_y],np.c_[1663*(1-_k)+1580*_k,_y])]).buffer(1).buffer(-1)      # phía bắc y = 14050 : đoán, nối về hình OSM
GIAI=[GIAI_N,GIAI_B,GIAI_B2,GIAI_N4,GIAI_B3]; DAO=[VONG,*TAM]
DUONG=shapely.union_all([D_CC,D_PSM,D_CVA,D_BAC,D_NAM]).difference(shapely.union_all([*GIAI,*DAO,R_])).difference(TRUONG)
# ---- vùng vẽ lại (bỏ đường, vỉa hè cũ) : lòng đường và vỉa hè tới mặt nhà ; ở các miệng phố cắt ngang không lấn ra ngoài
def mieng(a,b,h=500):      # hình chữ nhật phía ngoài miệng phố, đi từ a sang b thì phía ngoài ở bên phải
  a,b=np.array(a,float),np.array(b,float); u=(b-a)/np.hypot(*(b-a)); n=np.array([u[1],-u[0]]); return Polygon([a-u*260,b+u*260,b+u*260+n*h,a-u*260+n*h])
HE_TN=box(1040,BAC,2160,BAC2); _hw=13.6*M
HE_TN=shapely.union_all([dai(np.c_[np.minimum(tim(yB)-_hw,wB-60),yB],np.c_[np.interp(yB,[BAC,9000,10300,BAC2],[2060,2075,2090,2120]),yB]), dai(np.c_[np.where(yN>-6900,np.minimum(1132,wN-90),np.minimum(tim(yN)-_hw,wN-80)),yN],np.c_[np.maximum(eN+110,np.interp(-yN,[5302,5700,6300,7000,8000,8700,12700],[1640,1760,2060,2150,2330,2420,2650])),yN])])
MIENG=[mieng((-3000,-13460),(-3000,-14050)),mieng((1000,-17950),(2700,-17950)),mieng((3270,-17200),(3450,-16820)),mieng((5935,-15120),(5935,-14090)),mieng((-6420,-5480),(-6420,-5960)),mieng((2200,BAC2),(1000,BAC2))]
V=shapely.union_all([HE_TN,D_NAM.buffer(180,quad_segs=6),D_BAC,dai(ccT,ccP),dai(pcT,pcP),dai(vcT,vcP),D_CC.buffer(55),D_PSM.buffer(50),D_CVA.buffer(25)]).difference(shapely.union_all([*MIENG,TRUONG])).buffer(-1).buffer(1)
DUONG=DUONG.difference(shapely.union_all([m.buffer(-1) for m in MIENG]))
_ng=shapely.union_all(MIENG); GIAI=[g.difference(_ng) for g in GIAI]; DAO=[g.difference(_ng) for g in DAO]; TAM=DAO[1:]
RIENG=('Phố Chợ Con','Phố Phạm Sư Mệnh','Phố Chu Văn An','Đường Thanh Niên','Đại lộ Trần Hưng Đạo','Phố Tam Giang','Đường Bạch Đằng',None)
def long_duong(rs):      # lòng đường trong V : hình đo, thêm miệng các phố ngang chưa đo
  k=[l.buffer(w/2,quad_segs=4) for l,w,r in rs if (r['n'] not in RIENG or r['n'] is None and l.bounds[1]>-3000 and l.bounds[3]<0) and l.intersects(V)]
  return shapely.union_all([DUONG,*(q.intersection(V) for q in k)]).difference(shapely.union_all([*GIAI,*DAO,R_]))
def mat_duong(TP,V=V):      # lòng đường nhìn thấy sau khi dựng xong, quanh V
  J=json.load(open(TP+'/thanh_pho.json')); W=json.load(open(TP+'/via.json')); vg=V.buffer(300); shapely.prepare(vg); x0,y0,x1,y1=vg.bounds
  def hop(v):
    a=np.array(v,float).reshape(-1,3,2); a=a[(a[:,:,0].max(1)>x0)&(a[:,:,0].min(1)<x1)&(a[:,:,1].max(1)>y0)&(a[:,:,1].min(1)<y1)]; t=shapely.polygons(a); t=t[shapely.intersects(vg,t)]; return shapely.union_all(t[shapely.area(t)>1],grid_size=.5).buffer(2,join_style='mitre').buffer(-2,join_style='mitre')
  return hop(sum((c['r'] for c in J['cells'].values()),[])+W['duong']).difference(hop([*sum(W['he'].values(),[]),*sum((e[1] for e in W['xam']),[]),*sum((e[2] for e in W['lat']),[]),*W['dao']['vien'],*W['dao']['co']])).intersection(vg)
# góc phố đo được, đưa vào cách làm chung của via.py (doc_goc) ; góc nằm trong map trường hay ở đoạn chuyển tiếp : bỏ, bo cung nhỏ thay
GOC=[(q['nga_tu'],np.array(q['bo_via'],float),q['mat_nha'] or []) for d in(TN,CVA,CC,PSM) for q in d['goc'] if not Point(q['bo_via'][2]).within(TRUONG) and not('Thanh Niên x Chợ Con' in q['nga_tu'] or 'Hai Bà Trưng' in q['nga_tu'] or 'Trần Hưng Đạo' in q['nga_tu'] or 'Phạm Sư Mệnh' in q['nga_tu'] or 'Chu Văn An' in q['nga_tu'])]
GOC_PSM=[np.array(q['bo_via'],float) for q in PSM['goc']]
BO=[(1230,-5890,2.5),(-6400,-5710,2.),(-2115,-5800,1.6),(-2960,-5740,1.),(-2150,-6885,1.5),(-2570,-2270,1.5),(-2400,-1440,1.5),(-1895,-13560,3.2)]      # [x, y, bán kính m] : miệng phố bo bằng cung tròn
# ---- lưới đường cho xe chạy
CTAM=np.array([2352.,-14837.]); C_OSM=np.array([2375.,-14930.])
def lan(p,nguoc):      # điểm OSM trên Thanh Niên → giữa làn đo được
  x,y=p
  if not(NAM>y>-13450 or BAC<y<BAC2): return p
  k=float(k_(y)); w,e=mep(y); t=float(tim(y)); return ((e+t+M*1.1)/2 if nguoc else (w+t-M*1.1)/2,y)      # đường đôi liền trước trường
vong=lambda p:tuple(CTAM+(np.array(p)-C_OSM)/np.hypot(*(np.array(p)-C_OSM))*1090)
def doan(d,a,b,them=()):      # phần tim đo được giữa hai điểm
  L=LineString(d['truc']); s,t=L.project(Point(a)),L.project(Point(b)); c=[L.interpolate(s).coords[0],*[tuple(p) for p in d['truc'] if min(s,t)+5<L.project(Point(p))<max(s,t)-5][::1 if t>s else -1],L.interpolate(t).coords[0]]; return c
NUT={(-2897,-5741):(-2982,-5762),(-2140,-5787):(-2108,-5792),(-1893,-13844):(-1893,-13740),(-1100,-13913):(-1100,-13845)}
def nan_rs(rs):
  gan=lambda p,q,r=45:math.hypot(p[0]-q[0],p[1]-q[1])<r; o=[]; doi=[]
  VT={'Phố Chợ Con':CC,'Phố Phạm Sư Mệnh':PSM,'Phố Chu Văn An':CVA}
  nut=lambda p:next((v for u,v in NUT.items() if gan(u,p)),None)
  for l,w,r in rs:
    n=r['n']; c=[tuple(p) for p in l.coords] if l.geom_type=='LineString' else None
    if not c or not l.intersects(box(-6600,-19600,8300,BAC2+100)): o.append([l,w,r]); continue
    if n in('Phố Chợ Con','Nguyễn Công Hoan') and min(c[0][0],c[-1][0])>1300: continue      # đoạn cụt băng qua dải phân cách
    if n=='Đường Thanh Niên' and l.bounds[3]>-13900:
      ng=l.centroid.x>(1700 if l.centroid.y<0 else 1500) if l.length>5000 or l.centroid.y>0 else c[-1][1]>c[0][1]
      if l.centroid.y<0: ng=c[-1][1]>c[0][1]
      m=[lan(p,ng) for p in c]; doi+=list(zip(c,m)); m=[vong(p) if gan(p,(1738,-13980)) or gan(p,(2505,-13781)) else p for p in m]; o.append([LineString(m),(354. if l.bounds[3]<-5000 else w),r]); continue
    if n=='Phố Vũ Trọng Phụng' and gan(c[-1],(1360,11026)): c=[*c[:-1],(150,11200),(950,10972),(1200,10960),c[-1]]; o.append([LineString(c),w,r]); continue      # hai miệng phố : dời 2 - 3 m theo góc phố đo được
    if n=='Nguyễn Công Hoan' and gan(c[-1],(1362,8715)): c=[*c[:-1],(150,8960),(900,8880),(1150,8840),c[-1]]; o.append([LineString(c),w,r]); continue
    if n is None and l.within(box(1000,-16300,3700,-13600)): o.append([LineString([vong(p) for p in shapely.get_coordinates(shapely.segmentize(l,250))]),w,r]); continue
    if n in VT and l.bounds[3]<0:
      a,b=c[0],c[-1]
      if n=='Phố Chu Văn An':
        t=np.array([p for p in CVA['truc'] if p[1]<-1500]); L=LineString([(-2244,-836),(-2300,-1160),*map(tuple,t)]); f=lambda p:p if p[1]>-830 else L.interpolate(L.project(Point(p))).coords[0]
        a2,b2=nut(a) or f(a),nut(b) or f(b); s,e=L.project(Point(a2)),L.project(Point(b2)); g=[a2,*( [(-2244,-836)] if a2[1]>-830 else []),*[p for p in L.coords if s+5<L.project(Point(p))<e-5],b2]
      else:
        g=doan(VT[n],a,b); g[0]=nut(a) or (a if gan(a,(-6379,-5686)) else g[0]); g[-1]=nut(b) or g[-1]
        if gan(b,(1412,-6006)): g[-1]=lan((1412,-6006),False)
        if n=='Phố Chợ Con': g=[p for i,p in enumerate(g) if i in(0,len(g)-1) or p[0]>-6300]
      doi+=[(a,g[0]),(b,g[-1])]; o.append([LineString(g),{'Phố Chợ Con':4.8,'Phố Phạm Sư Mệnh':5.4,'Phố Chu Văn An':4.2}[n]*M,r]); continue
    if n=='Đại lộ Trần Hưng Đạo':
      if gan(c[0],(-1893,-13844)): c=[(-1893,-13740),(-1100,-13845)]
      elif gan(c[-1],(-1893,-13844)): c=[*c[:-1],(-3000,-13756),(-2330,-13695),(-1893,-13740)]
      elif gan(c[0],(-1100,-13913)): c=[(-1100,-13845),(-632,-13970),(-150,-14090),(350,-14290),(820,-14640),vong(c[-1])]
      elif gan(c[-1],(-1100,-13913)): c=[vong(c[0]),(1050,-13900),(500,-13915),(-87,-13830),(-632,-13800),(-1100,-13845)]
      elif gan(c[-1],(3243,-14146)): c=[*[p for p in c if p[0]>5900],(4320,-14150),(3750,-14060),vong(c[-1])]
      elif gan(c[0],(3494,-15283)): c=[vong(c[0]),(3950,-15130),(4657,-15000),*[p for p in c if p[0]>5900]]
      o.append([LineString(c),w,r]); continue
    if n=='Đường Thanh Niên' or n=='Phố Tam Giang' or n=='Đường Bạch Đằng':
      c=[vong(p) if gan(p,(2601,-16051)) or gan(p,(1774,-15886)) else p for p in c]; o.append([LineString(c),w,r]); continue
    o.append([l,w,r])
  for e in o:      # đầu các phố khác nối theo nút đã dời
    if e[0].geom_type!='LineString' or e[2]['n'] in('Đường Thanh Niên',*VT,'Đại lộ Trần Hưng Đạo'): continue
    c=[tuple(p) for p in e[0].coords]
    for i in(0,-1):
      v=next((q for u,q in doi if gan(u,c[i],25)),None)
      if v: c[i]=v
    e[0]=LineString(c)
  return [tuple(e) for e in o]
# ---- vỉa hè và mặt nhựa riêng : [kiểu, góc lát, vùng]
_g=lambda a,b:round(math.atan2(b[1]-a[1],b[0]-a[0]),4)
def nua(t,huong,r=520):      # dải một bên của tim
  L=LineString(t); return L.buffer(r*huong,single_sided=True)
_c=[p for p in TN['truc'] if p[1]<-5000]; TNS=[(1364,-5290),*_c,(1990,-13700)]; TNB=[(1500,15000),*[p for p in TN['truc'] if p[1]>7000],(1482,7500)]
def NEN():
  """vỉa hè : xam (đá xám, có sẵn), tn_d, xm, cc ; theo thứ tự ưu tiên"""
  dN=box(5935,-15300,-3000,-13300); return [('tn_d',1.57,nua(TNB,1,900).intersection(box(0,BAC,3000,BAC2))),('tn_d',1.6,nua(TNS,1,900).intersection(box(1500,-12400,3500,NAM))),('xam',1.57,nua(TNB,-1,560).intersection(box(0,BAC,3000,BAC2))),('xam',1.6,nua(TNS,-1,600).intersection(box(0,-13000,3000,NAM))),
    ('do',0.,nua(PSM['truc'],-1,330).intersection(box(-3000,-13350,-1000,-5990))),('xm',1.57,nua(PSM['truc'],1,330).intersection(box(-3000,-13350,-1000,-5990))),('do',1.4,nua(CVA['truc'],-1,300).intersection(box(-3500,-5590,-1500,-836))),('xm',1.4,nua(CVA['truc'],1,300).intersection(box(-3500,-5590,-1500,-836))),('xm',0.,LineString(CC['truc']).buffer(330,cap_style='flat').intersection(box(-6380,-7000,1190,-5000))),
    ('do',-.1,box(-3000,-14600,-150,-13860)),('xam',-.1,V.intersection(box(-3000,-18000,6000,-12380)))]
def NHUA():
  return [('psm',1.57,LineString(PSM['truc']).buffer(250,cap_style='flat')),('cva',1.4,LineString([(-2244,-836),*CVA['truc'][6:]]).buffer(250,cap_style='flat')),('cc',0.,LineString(CC['truc']).buffer(200,cap_style='flat').intersection(box(-6400,-7000,1190,-5000))),('tn',1.57,shapely.union_all([D_BAC,D_NAM.buffer(2)]))]
def dai_vang():      # dải gạch vàng dẫn đường : Thanh Niên tây phía bắc Nguyễn Công Hoan, hè bắc Trần Hưng Đạo và góc tây bắc vòng xuyến
  y=np.arange(9200,BAC2,60.); return [LineString(np.c_[mep(y)[0]-2.6*M,y]),*(LineString([*g['NW'][3:],*[p for p in bac if p[0]<150]]).offset_curve(q*2.2*M) for q in(1,-1))]
VC=V.buffer(45)
# ---- cỏ, bụi, cột cờ
co_giai=[g.buffer(-.4*M,quad_segs=4) for g in GIAI]
SAN=Point(2325,-14850).buffer(3.5*M)
def loi(goc,r0,r1,w): t=math.radians(goc); u=np.array([math.sin(t),math.cos(t)]); return LineString([CTAM+u*r0,CTAM+u*r1]).buffer(w,cap_style='flat')
trong_=VONG.buffer(-2.5*M,quad_segs=16); quanh=shapely.union_all([Point(2325,-14850).buffer(6.3*M,quad_segs=16),*(loi(a,0,900,1.6*M) for a in(150,30,270))])
CO_VONG=[g for g in trong_.difference(quanh).buffer(-60).buffer(60).geoms]
def co(): return [*co_giai,*(t.buffer(-.5*M,quad_segs=4) for t in TAM),*CO_VONG,SAN]
VANG_=[g.buffer(-.2*M).difference(g.buffer(-1.1*M)) for g in CO_VONG]
def hoa():
  return [('vang',shapely.union_all(VANG_)),('do',shapely.union_all([g.buffer(-.9*M) for g in GIAI]))]
def rao_cay():      # hàng rào cây thấp hai mép dải phân cách
  o=[]
  for g in GIAI:
    b=g.buffer(-.62*M,quad_segs=4)
    for q in getattr(b,'geoms',[b]): o.append(np.round(shapely.get_coordinates(q.exterior.simplify(2)),1).ravel().tolist())
  return o
def bui():      # cây bụi cắt tròn [x, y, bán kính m] : cứ 9 m một cụm hai, ba cây
  o=[]
  for i,(a,b,t) in enumerate(((-13000,-6500,TNS),(9400,12000,TNB),(13500,14700,TNB))):
    y=a; n=0
    while y<b:
      g=GIAI[i]; x=g.intersection(LineString([(0,y),(4000,y)])).centroid
      if not x.is_empty:
        for j in range(2+n%2): o.append([round(x.x+(j%2*2-1)*6),round(y+(j-1)*52),[.62,.5,.7][(n+j)%3]])
      y+=354; n+=1
  return o+[[d['x'],d['y'],.65] for d in TNH['do_vat'] if 'bụi cắt tròn' in d['mau']]
TUE=[(d['x']+e,d['y']+e*.4) for d in TNH['do_vat'] if 'vạn tuế' in d['mau'] for e in(-24,24)]
LOAI=[('xà cừ','sau'),('muồng hoàng yến','sau'),('bằng lăng / muồng','la_ru'),('muồng','sau'),('phượng','sau'),('bằng lăng tím','bang_lang_hoa'),('bằng lăng / muồng','bang_lang_hoa'),('cau vua','cau_vua'),('chà là','cau_vua'),('hoàng nam','hoang_nam'),('cột','hoang_nam'),('mới trồng','cay_non'),('nhỏ','cay_non'),('bàng','bang'),('thân mảnh','la_ru'),('tán tròn lá xanh đậm','hoa_sua'),('tán rộng','sau'),('nghiêng','sau')]
def cay():
  """cây đo được, ngoài map trường : [x, y, mẫu, cao, tán, độ dày] ; loài chưa chắc thì lấy mẫu dáng gần nhất"""
  o=[]
  for d in S.values():
    for c in d['cay']:
      if TRUONG.buffer(40).contains(Point(c['x'],c['y'])): continue
      o.append([c['x'],c['y'],next((m for t,m in LOAI if t in c['loai']),'la_ru'),c['cao_m'],c['tan_m'],c['day']])
  return o
# ---- vạch sơn
def o_(a,b,r):
  a,b=np.array(a,float),np.array(b,float); l=np.hypot(*(b-a)); u=(b-a)/(l or 1); n=np.array([-u[1],u[0]])*r*M/2; return [round(float(w),1) for q in(a-n,b-n,b+n,a+n) for w in q]
def soc(g,huong,buoc,rong):
  t=math.radians(huong); u=np.array([math.cos(t),math.sin(t)]); n=np.array([-u[1],u[0]]); c=np.array(g.centroid.coords[0]); o=[]
  for k in range(-80,81):
    q=c+n*k*buoc*M; z=LineString([q-u*4000,q+u*4000]).intersection(g)
    for h in getattr(z,'geoms',[z]):
      if h.geom_type=='LineString' and h.length>14: o.append(o_(*h.coords,rong))
  return o
def son(mat,S=S):
  """mat : lòng đường thật sau khi dựng (via.py). Trả về t (trắng), v (vàng)"""
  T_,Vg=[],[]; m0=mat.difference(TRUONG); trong=m0.buffer(-7); shapely.prepare(trong); SD=[]; chuyen=Polygon(); d_all=[]
  for d in S.values():
    for v in d['vach']:
      if v['loai']=='sang_duong': a,b=v['pts'][0],v['pts'][-1]; d_all.append(LineString([a,b]).buffer(v['rong_m']*M/2+50,cap_style='flat'))
  sd=shapely.union_all(d_all)
  for d in S.values():
    for v in d['vach']:
      out=Vg if v['mau']=='vang' else T_; p=[tuple(q) for q in v['pts']]; r=v['rong_m']
      if d is TN and v['loai'] in('mep','tim_dut') and p[0][1]==13300: p=[p[0],(p[0][0],13900)]
      if v['loai'] in('mep','tim_dut','gom'):
        if v['loai']=='gom' and v.get('dut_m'):      # sọc chéo cấm đỗ sát bó vỉa
          L=LineString(p); s=10
          while s<L.length: a,b=L.interpolate(s),L.interpolate(min(L.length,s+40)); q=np.array([b.x-a.x,b.y-a.y]); q/=np.hypot(*q)+1e-9; T_.append(o_((a.x,a.y),(a.x+q[0]*30-q[1]*46,a.y+q[1]*30+q[0]*46),.3)); s+=62
          continue
        L=LineString(p).intersection(trong.difference(sd) if v['loai']!='gom' else trong)
        if d is TN and v['loai']!='gom': L=L.difference(chuyen)
        for l in getattr(L,'geoms',[L]):
          if l.geom_type!='LineString' or l.length<25: continue
          if v['loai']=='tim_dut':
            a,b=v['dut_m']; s=0
            while s+a*M<=l.length: out.append(o_(l.interpolate(s).coords[0],l.interpolate(s+a*M).coords[0],r)); s+=(a+b)*M
          else: c=list(shapely.segmentize(l,300).coords); out+=[o_(x,y,r) for x,y in zip(c,c[1:])]
      elif v['loai']=='sang_duong':
        if d is TN and p[0][1]<-13100: continue      # trùng vạch của vòng xuyến
        a,b=np.array(p[0],float),np.array(p[-1],float); u=(b-a)/np.hypot(*(b-a)); n=np.array([-u[1],u[0]])*r*M/2; L=LineString([a-u*50,b+u*50]).intersection(m0.buffer(-10)); L=L if L.geom_type=='LineString' else shapely.union_all([q for q in getattr(L,'geoms',[]) if q.intersects(LineString([a,b]).buffer(20))])
        for l in getattr(L,'geoms',[L]):
          if l.geom_type!='LineString' or l.length<60: continue
          c0,c1=np.array(l.coords[0]),np.array(l.coords[-1]); s=v['dut_m'][0]*M/2+6
          while s<np.hypot(*(c1-c0))-10: q=c0+u*s; out.append(o_(q-n,q+n,v['dut_m'][0])); s+=sum(v['dut_m'])*M
      elif v['loai']=='mui_ten':
        a,b=np.array(p[0],float),np.array(p[-1],float); u=(b-a)/np.hypot(*(b-a)); n=np.array([-u[1],u[0]]); T_.append(o_(a,b,.16)); q=b+u*48; T_.append([round(float(w),1) for z in(b-n*17,q,q,b+n*17) for w in z])
      elif v['loai']=='soc':
        g=Polygon(p).buffer(0).intersection(m0.buffer(-6)); c=list(g.exterior.coords) if g.geom_type=='Polygon' else []; T_+=[o_(x,y,.2) for x,y in zip(c,c[1:])]+soc(g,135 if len(p)>3 else 45,1.5,.3)
  return T_,Vg
# ---- đồ đạc
MAU=[('màn hình LED','led_lon'),('pa nô quảng cáo','pa_no'),('tủ bán hàng','tu_nuoc'),('kiosk','kiosk'),('tủ kỹ thuật','kiosk_nho'),('băng rôn',None),('vạn tuế',None),('bụi cắt tròn',None),('ô chợ','o_cho'),('ô che','o_cho'),('cấm đi ngược','bien_nguoc'),('cấm xe tải','bien_tai'),('cấm dừng đỗ','bien_do'),('biển xanh chữ P','bien_p'),('biển P','bien_p_tron'),('KHU VỰC CẤM','bien_khu_vuc'),('CẤM HỌP CHỢ','bien_hop_cho'),('trẻ em','bien_tre_em'),('vuông xám','bien_di_bo'),('hai vành tròn trống','den_xanh_doi'),('hai cần cong','den_xanh_doi_tron'),('cần đôi cong lệch','den_xanh_doi_tron'),('không cần đèn','cot_kem'),('đèn thép','den_kem')]
MAU+=[('biển vuông','bien_lung'),('(mặt sau)','bien_lung'),('mặt sau','bien_lung'),('TẢI','bien_tai'),('đi bộ xanh','bien_di_bo'),('TRẺ EM','bien_tre_em'),('tam giác','bien_giao'),('vàng / tròn','bien_giao'),('biển nhỏ','bien_cam_do'),('sơn xanh dương #1f62b8 thon 9 m một cần','den_xanh_can'),('mạ xám','den_kem'),('tủ viễn thông','tu_lon'),('chậu bê tông trắng','bon_hoa'),('pa nô','pa_no_nho'),('hai biển xanh','pa_no_nho'),('CỔNG TRƯỜNG','pa_no_nho'),('bia đá','bia_da'),('thùng rác','thung_rac'),*((k,None) for k in('cột thép gỉ','hố ga','tủ điện xanh dương treo','cột gỗ','cột sắt','cổng trang trí','dây cờ','chậu cây','nắp cống'))]      # từ vòng 2 ; không vẽ : vật nhỏ, tạm
def do_dac(mat,S_=None,GIAI=None):
  """[phố, mẫu, x, y, hướng rx ry, tuỳ chọn, đoán ?] ; hướng : đèn quay ra lòng đường, biển quay về phía ghi trong bảng ; vật rơi vào lòng đường được đưa lên hè"""
  goc=S_ is None; S_=S if goc else S_; D0=(*(globals()['GIAI'] if GIAI is None else GIAI),*(DAO if goc else ())); o=[]; bien=mat.boundary; IDX={}
  for ten,d in S_.items():
    for i,v in enumerate(d['do_vat']):
      k=v['mau']; q=None
      if k.startswith('moi:'): k=next((b for a,b in MAU if a in k),0)
      if k==0: raise SystemExit('vong1 : chưa có mẫu '+v['mau'])
      P_=Point(v['x'],v['y'])
      if k is None or TRUONG.contains(P_) or goc and P_.y<-17900: continue
      if any(k==e[1] and math.hypot(e[2]-v['x'],e[3]-v['y'])<50 for e in o): IDX[ten,i]=next(j for j,e in enumerate(o) if k==e[1] and math.hypot(e[2]-v['x'],e[3]-v['y'])<50); continue
      if k=='bien_nguoc' and not any(g.buffer(60).contains(P_) for g in D0): continue      # biển cắm ở mũi dải phân cách, mà đoạn nối với map trường chưa có dải
      giua=next((g for g in D0 if g.buffer(60).contains(P_)),None); x,y=v['x'],v['y']
      if giua is not None:
        if not giua.buffer(-10).contains(P_): c=giua.intersection(LineString([(0,y),(4000,y)])); x=c.centroid.x if not c.is_empty else x
        if k=='bien_nguoc': k='bien_nguoc'
      elif mat.buffer(12).contains(P_):      # còn trong lòng đường : ra khỏi bó vỉa 0,55 m
        n=shapely.shortest_line(P_,bien); a,b=map(np.array,(n.coords[0],n.coords[-1])); t=(b-a)/(np.hypot(*(b-a)) or 1); t=t if mat.contains(P_) else -t; x,y=b+t*22
        if mat.contains(Point(x,y)): x,y=b-t*22
      t=math.radians(v['huong_deg']); r=np.array([math.sin(t),math.cos(t)])
      if k.startswith('den') or k.startswith('cot') or k in('tram','tu_lon','tu_nho','kiosk','kiosk_nho','tu_nuoc','o_cho','nha_cho'):
        n=shapely.shortest_line(Point(x,y),bien); e=np.array(n.coords[-1])-np.array(n.coords[0]); 
        if giua is None and np.hypot(*e)>1: r=e/np.hypot(*e)
        elif giua is not None: r=np.array([1.,0.])
      if k.startswith('bien') and k!='bien_pho': r=np.array([-r[1],r[0]])      # mặt biển nằm theo trục z của mẫu
      if k in('cot_vuong','cot_tron'): q={'hop':(i*7)%4+1}
      if k=='o_cho': q={'mau':i%4}
      IDX[ten,i]=len(o); o.append([ten,k,round(float(x)),round(float(y)),round(float(r[0]),3),round(float(r[1]),3),q,v['doan']])
  for i in range(34 if goc else 0):      # cột cờ quanh đảo tròn
    t=i*2*math.pi/34; o.append(['thong_nhat','cot_co',round(2352+18.1*M*math.cos(t)),round(-14837+18.1*M*math.sin(t)),round(math.cos(t),3),round(math.sin(t),3),{'co':i%2},False])
  D=[]
  for ten,d in S_.items(): D+=[[IDX[ten,a],IDX[ten,b],k] for a,b,k in d['day_dien'] if (ten,a) in IDX and (ten,b) in IDX and IDX[ten,a]!=IDX[ten,b]]
  return o,D
