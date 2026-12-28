"""Lòng đường, bó vỉa Trần Hưng Đạo đo trên 54 cặp ảnh chính thức 6/2025 (máy ảnh cao 2,5 m, ảnh nắn xuống mặt đất, sai khoảng 0,3 m).
Bó vỉa hai bên ghi trong mat_cat.json (THD : tim, long). Đây là hình của các miệng phố ngang : hai mép lòng phố, góc bo.
via.py gọi sua(road, walk) sau khi mọi góc phố đã làm xong ; toạ độ (d, o) : d dọc tim đường, o cách tim đường về phía bắc, đơn vị map."""
import os,json,math,numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point
M=39.37; G=os.path.dirname(os.path.abspath(__file__)); C=json.load(open(G+'/mat_cat.json'))['THD']; T=LineString(C['truc'])
noi=lambda t,s:float(np.interp(s,*zip(*t))) if isinstance(t,list) else t
kerb=lambda d,b:(noi(C['tim'],d)+b*noi(C['long'],d))*M      # b : 1 bắc, -1 nam
def P(d,o):
  d=min(max(d,0),T.length); p=T.interpolate(d); a,b=T.interpolate(max(0,d-60)),T.interpolate(min(T.length,d+60)); l=math.hypot(b.x-a.x,b.y-a.y); return p.x-(b.y-a.y)/l*o,p.y+(b.x-a.x)/l*o
D0,D1=1000,21950
# bên, tên, o xa (ở đó nối vào lòng phố ngang đang có), d hai mép ở o = ±330 (None = kéo thẳng từ hình đang có), bán kính bo hai góc m, d hai mép ở o xa (None = lấy hình đang có)
MIENG=[(1,'Bắc Sơn',900,(3410,3637),(2.5,2.5),None),(1,'Tô Hiệu',900,(4765,5000),(2.5,2.7),None),(1,'Lê Lợi',900,(7030,7300),(2.5,2.5),None),(1,'Nhà Thờ',1800,(13140,13350),(2.5,2.5),None),(1,'Hai Bà Trưng',700,(15672,15885),(3.5,2.5),None),(1,'Phạm Sư Mệnh',520,(21215,21500),(3.5,3),None),
 (-1,'Sơn Hòa',900,None,(2.5,2.5),None),(-1,'Nguyễn Du',650,None,(6,5),None),(-1,'cổng Uỷ ban thành phố',372,(21440,21740),(1.5,1.5),(21440,21740))]
TIM={'Bắc Sơn':3300,'Tô Hiệu':4800,'Lê Lợi':7150,'Nhà Thờ':13000,'Hai Bà Trưng':15700,'Phạm Sư Mệnh':21330,'Sơn Hòa':4050,'Nguyễn Du':10150}
GIU=[(1,9488,11090)]      # góc Quang Trung phía bắc : giữ cung đo trong goc_do.json
def mep(road,b,ten,xa):
  """hai mép lòng phố ngang ở cách tim đường xa đơn vị"""
  l=road.intersection(LineString([P(TIM[ten]+k,b*xa) for k in range(-700,701,20)])); q=[sorted(T.project(Point(p)) for p in g.coords) for g in getattr(l,'geoms',[l]) if g.length>60]; z=min(q,key=lambda e:abs((e[0]+e[-1])/2-TIM[ten])); return z[0],z[-1]
def sua(road,walk,giu):
  """giu : vùng không đụng tới (quảng trường Độc Lập)"""
  R=[]; Z=[]
  for b in(1,-1):
    bo=[g for g in GIU if g[0]==b]; doan=[(D0,bo[0][1]),(bo[0][2],D1)] if bo else [(D0,D1)]
    for a,c in doan:
      s=[*np.arange(a,c,60),c]; R.append(Polygon([P(d,kerb(d,b)) for d in s]+[P(d,0) for d in s[::-1]])); Z.append(Polygon([P(d,b*372) for d in s]+[P(d,0) for d in s[::-1]]))
  for b,ten,xa,gan,r,cuoi in MIENG:
    e=cuoi or mep(road,b,ten,xa); f=gan or [v+(w-v)*(xa-330)/150 for v,w in zip(e,mep(road,b,ten,xa-150))]      # không ghi mép gần : kéo thẳng hướng phố ngang tới Trần Hưng Đạo
    x=lambda i,o:e[i]+(f[i]-e[i])*(xa-o)/(xa-330) if xa>331 else f[i]
    q=Polygon([P(x(0,0),0),P(x(0,xa),b*(xa+3)),P(x(1,xa),b*(xa+3)),P(x(1,0),0)]); print('miệng',ten,'xa',[round(v) for v in e],'gần',[round(v) for v in f],'rộng %.1f m'%(q.intersection(LineString([P(d,b*330) for d in range(int(min(f))-200,int(max(f))+200,20)])).length/M))
    L=shapely.union_all([*[Polygon([P(d,0) for d in s]+[P(d,kerb(d,b)) for d in s[::-1]]) for s in[np.arange(f[0]-700,f[1]+701,60)]],q]); k=(f[0]+f[1])/2
    for i in(0,1):      # góc lõm bo cung tròn, từng góc một
      m=r[i]*M; nua=Polygon([P(k,0),P(k,b*xa),P(k+(2*i-1)*900,b*xa),P(k+(2*i-1)*900,0)]); R.append(L.buffer(m,quad_segs=8).buffer(-m,quad_segs=8).intersection(nua).intersection(Polygon([P(k-600,0),P(k-600,b*(xa-1)),P(k+600,b*(xa-1)),P(k+600,0)])))
    R.append(q); Z.append(Polygon([P(min(x(0,0),x(0,372))-90,0),P(e[0]-90,b*xa),P(e[1]+90,b*xa),P(max(x(1,0),x(1,372))+90,0)]))
  R,Z=shapely.union_all([g.buffer(0) for g in R]),shapely.union_all([g.buffer(0) for g in Z]).difference(giu)
  for b,a,c in GIU: Z=Z.difference(Polygon([P(d,b*2) for d in(*range(a,c,60),c)]+[P(d,b*900) for d in(*range(a,c,60),c)][::-1]).buffer(0))
  R=R.intersection(Z); return road.difference(Z).union(R),walk.union(Z).difference(R)
def nga_tu_nam(road,walk):
  """Hai góc phía nam ngã tư Quang Trung (Nguyễn Du, Xuân Đài) : bó vỉa bắn tia từ 7 ảnh 6/2025, hai ảnh cùng một điểm lệch dưới 0,5 m (nga_tu_nam trong thd_do.json)"""
  g=json.load(open(G+'/thd_do.json'))['nga_tu_nam']; tay,dong=g['tay'],g['dong']; vung=Polygon(g['vung']).buffer(0)
  R=Polygon([*tay,*g['mieng_xd'],*g['tay_nam'],*dong[::-1]]).buffer(0).intersection(vung)
  return road.difference(vung).union(R),walk.union(vung).difference(R)
def bui():
  """bụi dâm bụt sát bó vỉa phía nam [x, y, bán kính m]"""
  o=[]
  for a,b in json.load(open(G+'/thd_do.json'))['bui']:
    for i,d in enumerate(np.arange(a+12,b-8,26)): r=[.42,.5,.36,.46][i%4]; x,y=P(d,kerb(d,-1)-.6*M+(i%3-1)*3); o.append([round(x),round(y),r])
  return o
