"""Quảng trường Độc Lập (đầu tây Trần Hưng Đạo) : một chỗ duy nhất giữ hình lòng đường, đảo, dải phân cách, vạch sơn, đèn, rào của quảng trường (26/12/2026).
Đo trên ảnh vệ tinh (0,349 m một điểm ảnh, neo ba điểm toạ độ), đối chiếu Street View 6/2025 ; toạ độ dưới đây là điểm ảnh của ảnh ấy, px() đổi ra đơn vị map. Sai khoảng 1 m ; chỗ bị cây hoặc bóng nhà che (bờ nam Hoàng Hoa Thám, đầu ĐL Hồ Chí Minh, bờ đông Hồng Quang) sai tới 2 - 3 m.
ghep.py lấy VUNG, DUONG, nan_rs ; via.py lấy DAO, GIAI ; cot_pho.py lấy son(), do_dac()."""
import math,numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point
K=4353300.;KX=K*math.cos(math.radians(20.9418));TH=math.radians(2.43);S=3.3525e-6;M=39.37
_r=lambda la:math.log(math.tan(math.pi/4+math.radians(la)/2)); _R0=_r(20.94005)
def px(p):
  """điểm ảnh (x sang đông, y xuống nam) → đơn vị map"""
  p=np.asarray(p,float); lo=106.33085+(p[...,0]-640)*S; la=np.degrees(2*np.arctan(np.exp(_R0-(p[...,1]-400)*math.radians(S)))-math.pi/2)
  e,n=(lo-106.3366481)*KX,(la-20.941861)*K; return np.stack([1364+e*math.cos(TH)+n*math.sin(TH),1836-e*math.sin(TH)+n*math.cos(TH)],-1)
def mp(*p):
  """ngược của px : đơn vị map → điểm ảnh"""
  a,b=p[0]-1364,p[1]-1836; e,n=a*math.cos(TH)-b*math.sin(TH),a*math.sin(TH)+b*math.cos(TH); return ((e/KX+106.3366481-106.33085)/S+640, 400-(_r(n/K+20.941861)-_R0)/math.radians(S))
PM=1/.3486      # điểm ảnh một mét
def muot(c,n=4):
  """Catmull-Rom khép kín"""
  c=np.array(c,float); m=len(c); o=[]
  for i in range(m):
    a,b,d,e=c[i-1],c[i],c[(i+1)%m],c[(i+2)%m]
    for k in range(n): t=k/n; o.append(.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t**3))
  return np.array(o)
# ---- đảo giữa : hình sân vận động, 38 x 47 m
DAO_=muot([(601,375),(604,410),(609,435),(620,455),(637,464.5),(662,466.5),(687,459),(702,445),(711,425),(711,408),(707,380),(704,362),(695,347),(680,336.5),(660,332),(642,333),(622,340),(607,352),(602,363)])
# ---- dải phân cách Hồng Quang : mũi nam
GIAI_=[mp(*q) for q in((-22820.3,-1240),(-22619.8,-2940),(-22584.3,-2995),(-22513.5,-2995),(-22478,-2940),(-22678.6,-1240))]      # cùng hình với dải trong vong4_so_do.json, chỉ dùng phần trong VUNG
# ---- mép ngoài lòng đường, theo chiều kim đồng hồ từ góc tây bắc
MEP=[(596.4,180),(598.1,190.6),(600.3,200.4),(602.2,222.3),(604,248),(603.4,260.5),(599.5,270.9),(591.8,281.5),(580,293),(567,301),(554,306.5),(543.8,308.9),(534.9,306),(523,302.4),(515,296.5),(499.6,288.4),(489.6,277.9),(467,263.3),(436.8,243.8),(406.6,224.3),(376.3,204.4),(340,180.5),   # Hồng Quang, VietinBank, bờ bắc Hoàng Hoa Thám
 (325,220.5),(340.8,231.3),(378.6,257.1),(416.4,282.1),(454.1,307.3),(484.4,327.4),(504.8,342.5),(529.8,360.5),(543,374),(553,385),(558,397),(561,415),(564,436),(563,456),(558,474),(550.2,492),(536.2,510.1),(520.7,526.9),(513,534.5),(509.8,545),(490.5,561.1),(482.8,567.5),   # bờ nam Hoàng Hoa Thám, Bưu điện, ĐL Hồ Chí Minh
 (504.9,578.3),(531.5,556.1),(552.1,539.5),(573,524.5),(588,515.5),(602,511),(618,508.5),(638,506.5),(655,506),(668,509.5),(689,518.6),(725,534),(749.8,544.7),   # dãy nam, Trần Hưng Đạo
 (763,513.5),(757,503),(753.5,490),(753,478),(758,474.5),(776,474.5),(776,462),(760,460.5),(756.5,456),(757,440),(757.5,420),(755.5,403),(752,380),(747.5,350),(743,333),(736,318),(724,304),(707,290),(692.4,280.2),(674.3,268.5),(662.7,255),(654.8,242.1),(650.9,220.3),(646.3,189.9),(644.8,180)]   # Phạm Hồng Thái, Agribank, dãy cửa hàng cũ, Hồng Quang
# ---- vùng vẽ lại : ở đây bỏ hình đường, vỉa hè lấy từ OSM
VUNG_=[(545,190),(668,190),(674,248),(700,268),(738,280),(752,322),(775,345),(790,390),(794,448),(776,452),(776,485),(771,494),(777.4,481),(767,505),(745.6,554),(690,533),(656,519),(632,520),(614,526),(596,532),(585,541),mp(-23873,-7290),mp(-24503,-6513),(520,488),(518,455),(515,412),(500,378),(480,349),(440,319),(400,291),mp(-26262,-2950),mp(-25708,-2179),mp(-25010,-2530),mp(-24610,-2830),(505,232),(520,205)]      # hai miệng phố tây cắt vuông góc với tim, nối sang vong4_so_do.json
P_=lambda c:Polygon(px(np.array(c,float))).buffer(0)
DAO=P_(DAO_); GIAI=P_(GIAI_); VUNG=P_(VUNG_).buffer(1)
def bo(c,n=2):
  """bo cong đường hở (Chaikin), giữ hai đầu"""
  c=np.array(c,float)
  for _ in range(n): c=np.vstack([c[:1],np.stack([c[:-1]*.75+c[1:]*.25,c[:-1]*.25+c[1:]*.75],1).reshape(-1,2),c[-1:]])
  return c
MEP0=MEP; _k=[0]+[MEP.index(q) for q in((325,220.5),(504.9,578.3),(763,513.5),(776,462))]+[len(MEP)]      # các chỗ cắt ngang phố : không bo
MEP=np.vstack([bo(MEP[a:b]) for a,b in zip(_k,_k[1:])]); DUONG=P_(MEP).difference(DAO).difference(GIAI).intersection(VUNG)
# ---- tim đường cho xe chạy và cho nối phố
VONG=px(muot([(583,350),(579,385),(585,425),(598,460),(628,485),(662,489),(700,483),(722,460),(733,425),(729,385),(722,350),(700,322),(668,309),(640,308),(613,316)],3))
_n=lambda x,y:tuple(px((x,y)).round(1))
NUT={(-22940,-5166):_n(583,350),(-23172,-6151):_n(598,460),(-21823,-6482):_n(722,460),(-21603,-5930):_n(733,425),(-21879,-5210):_n(668,309),(-22694,-5033):_n(613,316)}      # nút cũ của vòng xoay OSM → nút mới
QUA={'Đường Hoàng Hoa Thám':[(545,338),(503,318),mp(-25100,-3231),mp(-25600,-2872)],'Đại lộ Hồ Chí Minh':[(575,495),mp(-23985,-6815)],'Đại lộ Trần Hưng Đạo':[(738,500)],'Phố Phạm Hồng Thái':[(745,463),(776,468.3)]}
def nan_rs(rs):
  """rs của ghep.py : [(đường, bề rộng, thuộc tính)] → vòng xoay và đầu phố theo hình mới, giữ chiều đi"""
  gan=lambda p,q:math.hypot(p[0]-q[0],p[1]-q[1])<40; V=[tuple(v) for v in VONG]; tim_=lambda p:next((b for a,b in NUT.items() if gan(a,p)),None); o=[]
  chi=lambda q:min(range(len(V)),key=lambda i:math.hypot(V[i][0]-q[0],V[i][1]-q[1]))
  for l,w,r in rs:
    if l.geom_type!='LineString': o.append((l,w,r)); continue
    c=[tuple(p) for p in l.coords]; a,b=tim_(c[0]),tim_(c[-1])
    if 'Vòng Xoay Bưu' in (r['n'] or ''):
      if a and b:
        i,j=chi(a),chi(b); k=[(i+t)%len(V) for t in range((j-i)%len(V)+1)]; o.append((LineString([a,*(V[t] for t in k[1:-1]),b]),w,r))
      else: print('vòng xoay : không khớp nút',c[0],c[-1])
      continue
    if a or b:
      if b and not a: c=c[::-1]
      g=[tuple(px(q).round(1)) for q in QUA.get(r['n'],[])]; t=c[1:]
      if r['n']=='Đường Hoàng Hoa Thám': t=t[1:]
      if r['n']=='Đại lộ Trần Hưng Đạo': g.append((-21023,-6863.9)); 
      if r['n']=='Đường Hồng Quang' and (a or b)==NUT[(-21879,-5210)]: t=[_n(655,267),_n(644,232),*t[1:]]
      c=[a or b,*g,*t]; c=c[::-1] if b and not a else c
      l=LineString(c)
    o.append((l,w,r))
  return o

# ---- vạch sơn, rào, đèn, cây, nhà
def dai_(c,r):
  """đường gấp khúc (điểm ảnh) → các ô vạch rộng r mét, đơn vị map"""
  o=[]
  for a,b in zip(c,c[1:]):
    a,b=np.array(a,float),np.array(b,float); l=np.hypot(*(b-a))
    if l<.05: continue
    u=(b-a)/l; n=np.array([-u[1],u[0]])*r*PM/2; o.append([round(float(w),1) for q in(a-n,b-n,b+n,a+n) for w in px(q)])
  return o
TAM=dict(hq=[(627.5,265),(634.5,264),(646,291.5),(617,298)],hht=[(486,314),(515,329),(540,334),(570,331.5),(560,361),(549.5,354.5)],hcm=[(581.5,476),(583,497),(556,511)],thd=[(676,505.5),(729.5,477.5),(731.5,497),(737,512),(748,527),(763,540)])      # các tam giác vạch ở miệng phố
def soc(vung,huong,buoc=1.25,rong=.5):
  """sọc chéo trong một đa giác điểm ảnh"""
  g=Polygon(vung).buffer(0); t=math.radians(huong); u=np.array([math.cos(t),math.sin(t)]); n=np.array([-u[1],u[0]]); c=np.array(g.centroid.coords[0]); o=[]
  for k in range(-60,61):
    q=c+n*k*buoc*PM; z=LineString([q-u*200,q+u*200]).buffer(rong*PM/2,cap_style='flat').intersection(g)
    for h in getattr(z,'geoms',[z]):
      if h.geom_type=='Polygon' and h.area>2:
        h=h.minimum_rotated_rectangle if len(h.exterior.coords)!=5 else h; o.append([round(float(w),1) for v in list(h.exterior.coords)[:4] for w in px(v)])
  return o
def sang(a,b,dai,vach=.45,ho=.55):
  """vạch sang đường từ a sang b (đơn vị map)"""
  a,b=np.array(a,float),np.array(b,float); l=np.hypot(*(b-a)); u=(b-a)/l; n=np.array([-u[1],u[0]])*dai*M/2; w=u*vach*M/2; o=[]; s=vach*M
  while s<l-10: q=a+u*s; o.append([round(float(z),1) for c in(q-n-w,q-n+w,q+n+w,q+n-w) for z in c]); s+=(vach+ho)*M
  return o
def son_vang():
  """tim đường vàng trong quảng trường : đôi liền Hoàng Hoa Thám, đứt ĐL Hồ Chí Minh"""
  l=LineString([(486,314),mp(-25096,-3468),mp(-25450,-3035),mp(-26000,-2585)]); o=[]
  for d in(.15,-.15): o+=dai_(list(l.offset_curve(d*PM).coords),.15)
  l=LineString([(556,511),mp(-23985,-6815),mp(-24150,-6948)]); s=0
  while s<l.length: o+=dai_([l.interpolate(s).coords[0],l.interpolate(min(l.length,s+1.8*PM)).coords[0]],.15); s+=4.8*PM
  return o
def son():
  o=[]; dong=lambda c:list(c)+[c[0]]
  for t in TAM.values(): o+=dai_(dong(t),.18)
  o+=soc([(622,284.5),(642,283),(646,291.5),(617,298)],-52)+soc([(515,329),(540,334),(553,333),(549,341)],50)+soc([(556,336),(570,331.5),(560,361),(549.5,354.5)],-58)+soc(TAM['hcm'],0)
  o+=sang((-22890,-3065),(-22300,-3065),2.9)+sang((-23900,-6600),(-23620,-6960),2.8)      # vạch sang đường đầu Hồng Quang, đầu ĐL Hồ Chí Minh
  tam=shapely.union_all([Polygon(t).buffer(1.5) for t in TAM.values()]); D=Polygon(MEP).buffer(0).difference(Polygon(GIAI_)); d0=Polygon(DAO_)
  for r,l,ho in((3.9,1.6,2.6),(7.4,1.6,2.6),(10.9,1.6,2.6),(14.2,1.6,2.6)):      # các vòng vạch đứt quanh đảo
    v=d0.buffer(r*PM,quad_segs=16).exterior; s=0
    while s<v.length:
      a,b=v.interpolate(s),v.interpolate(s+l*PM); s+=(l+ho)*PM; e=LineString([a,b])
      if D.buffer(-3.2*PM).contains(e) and not tam.intersects(e): o+=dai_([a.coords[0],b.coords[0]],.15)
  v=d0.buffer(.45*PM,quad_segs=16).exterior; o+=dai_(list(v.segmentize(6).coords),.15)
  for a,b in zip(_k,_k[1:]):      # vạch mép dọc bó vỉa, cách 35 cm
    c=bo(MEP0[a:b],1); l=LineString(c).offset_curve(.35*PM) if Polygon(MEP0).exterior.is_ccw else LineString(c).offset_curve(.35*PM)
    if not D.contains(l.interpolate(.5,normalized=True)): l=LineString(c).offset_curve(-.35*PM)
    for g in getattr(l,'geoms',[l]): o+=dai_(list(g.simplify(.1).coords),.15)
  return o
RAO=[[(628.5,267),(634,266),(640,281),(624.5,282),(628.5,267)],[(524,335),(552,339.5)],[(552,341),(547.5,352),(524,338)],[(680,504.3),(705,491.5),(727,480)]]      # rào mũi tên xanh
def do_dac():
  """[mẫu, x, y, hướng rx, ry] cho cot.json : đèn, cột pha, rào, cột phát sóng"""
  o=[]; them=lambda k,p,h: o.append([k,*(int(round(float(w))) for w in px(p)),*(round(float(w),3) for w in h)])
  h=lambda a,b:(lambda d:d/np.hypot(*d))(px(b)-px(a))
  for r in RAO:
    v=LineString(r); s=1.0*PM
    while s<v.length-.6*PM: a,b=v.interpolate(s-.5),v.interpolate(s+.5); t=h(a.coords[0],b.coords[0]); them('rao_mui_ten',v.interpolate(s).coords[0],(-t[1],t[0])); s+=2.02*PM
  G=(657,400)
  for p in((754.6,486),(546,498),(660,270)): them('den_pha',p,h(p,G))
  for p in(mp(-22559,-2880),mp(-22645,-2050),mp(-23927,-6376),mp(-24480,-3235)): them('den_xanh_doi',p,h(p,(p[0]+10,p[1]-1.5)))
  for p in((556,384),(757,452),(652,507.6),(618,510)): them('den_xanh_doi' if p[0]>700 or p[1]<400 else 'den_kem',p,h(p,G))
  for p in((553,402),(557,424),(556,452),(551.5,470)): them('bon_hoa',p,h(p,G))
  them('cot_song',(377,441),(1,0)); return o
CAY=[(521,304),(533,307),(508,297),(546,385),(552,412),(547,476),(533,497),(661,286-14),(684,285),(700,281),(648,232),(646.5,212),(684,518.5),(676,515),(640,508.5),(608,512.5),(762,482),(764,500),(768,442)]      # cây vỉa hè thấy trên vệ tinh ; loài chưa rõ
TUE=[(652+22*math.cos(t),377+22*math.sin(t)) for t in np.linspace(0,2*math.pi,10,endpoint=False)]+[(640,430),(672,430)]      # thiên tuế trên đảo
def hoa():
  """mảng cây hoa trên đảo : [màu, đa giác điểm ảnh]"""
  v=lambda r,g=0,n=40:[(652+(r+g*math.sin(k*5*2*math.pi/n))*math.cos(k*2*math.pi/n),377+(r+g*math.sin(k*5*2*math.pi/n))*math.sin(k*2*math.pi/n)) for k in range(n)]
  u=lambda a,b,y0,y1:LineString([(657-a,y0),(657-a,y1-a*.8),*[(657-a*math.cos(t),y1-a*.8+a*math.sin(t)) for t in np.linspace(0,math.pi,14)],(657+a,y1-a*.8),(657+a,y0)]).buffer(b,cap_style='round')
  return [('cam',Polygon(v(27,3)).difference(Polygon(v(15)))),('vang',Polygon(v(14.5))),('do',u(21,2.2,410,452)),('vang',u(11,1.8,414,440))]
