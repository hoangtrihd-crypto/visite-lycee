#!/usr/bin/env python3
"""vong10.py : ghi vong10_so_do.json (Chương Dương ven hồ, Thống Nhất → cầu Hồng Quang, và đầu Tôn Đức Thắng). Số đo : ảnh vệ tinh + Street View 6/2025 (29/12/2026).
d, o : mét dọc trục CD, mét cách trục (+ trái = phía hồ). Đoán : phía hồ (chỉ có vệ tinh), vạch giữa đường, cao cây ven hồ."""
import json,math,os,numpy as np
M=39.37; G=os.path.dirname(os.path.abspath(__file__))
CD=np.array([[-33288,-38067],[-32754,-37647],[-32158,-37085],[-30420,-35227],[-28420,-32805],[-27659,-31575],[-23678,-25755],[-22856,-24551],[-22282,-23666],[-21302,-22354],[-20350,-21742]],float)
LL=np.r_[0,np.cumsum(np.hypot(*np.diff(CD,axis=0).T))]/M
def at(d,o=0):
  i=min(max(int(np.searchsorted(LL,d))-1,0),len(LL)-2); u=(CD[i+1]-CD[i])/np.hypot(*(CD[i+1]-CD[i]))
  # hướng trơn ở chỗ gãy
  if 0<i<len(LL)-1 and d-LL[i]<12: v=(CD[i]-CD[i-1])/np.hypot(*(CD[i]-CD[i-1])); k=.5+(d-LL[i])/24; u=u*k+v*(1-k); u/=np.hypot(*u)
  elif i<len(LL)-2 and LL[i+1]-d<12: v=(CD[i+2]-CD[i+1])/np.hypot(*(CD[i+2]-CD[i+1])); k=.5+(LL[i+1]-d)/24; u=u*k+v*(1-k); u/=np.hypot(*u)
  w=(CD[i+1]-CD[i])/np.hypot(*(CD[i+1]-CD[i])); p=CD[i]+w*(d-LL[i])*M+np.array([-u[1],u[0]])*o*M; return [round(float(p[0]),1),round(float(p[1]),1)]
f=lambda x,T:float(np.interp(x,[t[0] for t in T],[t[1] for t in T]))
PHAI=[(0,2.2),(100,2.1),(126,1),(230,1.9),(290,1.65),(345,1),(380,.3),(410,-.2),(430,-.6),(470,-1),(505,-1)]      # tim → bó vỉa phải, trên trục CD
RONG=[(0,7.2),(130,7.2),(240,6.8),(505,6.8)]
RAO=[(0,.6),(135,.2),(200,-3),(240,-9.2),(425,-9.4),(432,-6.6),(456,-6.6),(462,-8.6),(505,-8.6)]      # mặt rào phía phải
ds=[*range(40,482,10)]; tim=lambda d:f(d,PHAI)+f(d,RONG)/2
truc=[[-32754,-37647],*(at(d,tim(d)) for d in ds),[-21302,-22354]]; s=0; mc=[]
for i,p in enumerate(truc):
  if i: s+=math.hypot(p[0]-truc[i-1][0],p[1]-truc[i-1][1])/M
  d=[17,*ds,505][i]; w=f(d,RONG)/2; mc.append([round(s,1),round(w,2),round(w,2),round(w+4.6,2),round(max(w+.6,tim(d)-f(d,RAO)),2)])
def dai(d0,d1,o0,o1,b=8):
  D=np.linspace(d0,d1,max(2,int((d1-d0)/b)+1)); g=lambda o:[at(d,o(d) if callable(o) else o) for d in D]; return g(o0)+g(o1)[::-1]
mep=lambda k:(lambda d:f(d,PHAI)+k)
co=[]; hang=[]
for a,b in((238,255),(266,351),(373,425)):
  co+=[dai(a,b,mep(-.35),lambda d:-2.1)]; co+=[dai(a,b,-5.7,-8.4)]; hang.append(dai(a+1,b-1,-7.6,-8.4))
co+=[dai(244,480,lambda d:tim(d)+f(d,RONG)/2+3.1,lambda d:tim(d)+f(d,RONG)/2+4.5)]
cay=[]; C=lambda d,o,l,h,t,n=2:cay.append(dict(loai=l,x=at(d,o)[0],y=at(d,o)[1],cao_m=h,tan_m=t,day=n))
r=lambda i,k:((i*37+k*17)%11)/10
for i,d in enumerate([242,248.6,269,279,289,299.5,309,319,330,341,350.5,376,389,400,409.5,420]): C(d,-1.1+r(i,1)*.5,'phượng',6.2+r(i,2)*2.6,6+r(i,3)*3)
for i,d in enumerate([308,313.6,320.2,326.1,331.4,336,341.4,346.6,373.5,379.8,385.6,391.3,397,402.8,408.6,414,420]): C(d,-9.9,'cau vua',10.8+r(i,4)*2.2,5.4)
for i,d in enumerate([67.6,82,96.5,110,124,137]): C(d,-1.6,'cau vua',11.6+r(i,5)*2,5.8)
for i,d in enumerate(np.arange(44,482,6.4)):
  if not 176<d<232 or i%2: C(float(d),tim(d)+f(d,RONG)/2+2.2+r(i,6)*.8,['sấu','hoa sữa','sấu','bằng lăng'][i*7%4],5.4+r(i,7)*2.4,4+r(i,8)*2)
for i,(d,o,l,h,t) in enumerate([(471,-3,'hoa sữa',9,5),(480.5,-3.4,'hoa sữa',9.5,4.5),(490.5,-4,'cổ thụ tán rộng',9,10)]): C(d,o,l,h,t)
for i,d in enumerate([244,272.5,276,284,292.5,304,311,322,334,344.5,381,386,394.5,404,414]): cay.append(dict(loai='bụi hình cầu',x=at(d,-.9)[0],y=at(d,-.9)[1],cao_m=1,tan_m=1.7+r(i,9)*.8,day=2))
den=[dict(mau='den_xanh_can',x=at(d,tim(d)+f(d,RONG)/2+.8)[0],y=at(d,tim(d)+f(d,RONG)/2+.8)[1],huong_deg=round(math.degrees(math.atan2(*(np.array(at(d,0))-at(d,10))[::-1]))),doan=True) for d in range(60,480,34) if not 170<d<235]
# ---- Tôn Đức Thắng : hai chiều có đảo cây
A=[[-27050,-32700],[-25800,-33290],[-24540,-33890],[-23700,-34300],[-22600,-34830]]
DAO1=[[-27050,-32860],[-26950,-32725],[-26700,-32685],[-26000,-33000],[-25000,-33480],[-24680,-33640],[-24560,-33790],[-24570,-33930],[-24670,-34020],[-24810,-34030],[-25500,-33710],[-26300,-33350],[-26950,-33060],[-27045,-32970]]
DAO2=[[-23590,-34500],[-23520,-34350],[-23350,-34285],[-22700,-34590],[-22560,-34720],[-22580,-34900],[-22720,-35000],[-23450,-34650]]
L=[0]
for a,b in zip(A,A[1:]): L.append(L[-1]+math.hypot(b[0]-a[0],b[1]-a[1])/M)
def di(P): return [[round(v,1) for v in p] for p in P]
tdt=dict(ten='Đường Tôn Đức Thắng',truc=A,mat_cat=[[round(L[0],1),17.4,18.6,21,23],[round(L[1],1),15.6,16.4,20,21],[round(L[2],1),15.4,16,20,21],[round(L[3],1),15,15.6,19.5,20],[round(L[4],1),13.5,14,17,17.5]],
  goc=[],vach=[dict(loai='sang_duong',mau='trang',pts=[[-24230,-33300],[-24555,-33830]],rong_m=2.4,dut_m=[.42,.5]),dict(loai='sang_duong',mau='trang',pts=[[-24600,-34030],[-24850,-34480]],rong_m=2.4,dut_m=[.42,.5]),dict(loai='sang_duong',mau='trang',pts=[[-26830,-32100],[-27060,-32600]],rong_m=2.4,dut_m=[.42,.5]),dict(loai='sang_duong',mau='trang',pts=[[-23470,-33850],[-23900,-34780]],rong_m=2.4,dut_m=[.42,.5]),
   dict(loai='tim_dut',mau='trang',pts=[[-26600,-32330],[-25000,-33200],[-24400,-33480]],rong_m=.12,dut_m=[1,3]),dict(loai='tim_dut',mau='trang',pts=[[-26900,-33400],[-25900,-33880],[-24900,-34300]],rong_m=.12,dut_m=[1,3])],
  do_vat=[],day_dien=[],cay=[dict(loai=l,x=x,y=y,cao_m=h,tan_m=t,day=2) for x,y,l,h,t in [(-26700,-32850,'bằng lăng',4.5,3.5),(-26300,-33070,'cau bụi',3,2.4),(-25900,-33230,'bằng lăng',5,3.6),(-25450,-33450,'sấu',5.5,4),(-25050,-33640,'cau bụi',3.2,2.6),(-24760,-33830,'bằng lăng',4.6,3.4),(-23350,-34470,'bằng lăng',4.8,3.6),(-22900,-34690,'sấu',5.4,4),
    (-25700,-32440,'sấu',8,7),(-25250,-32700,'sấu',8.5,7.5),(-24750,-32960,'bàng',8,7.5),(-24150,-33120,'sấu',9,8),(-23600,-33420,'bàng',8.6,8),(-23100,-33700,'sấu',9,8),(-25800,-34330,'sấu',8,7),(-25300,-34600,'sấu',9,8),(-24900,-34760,'bàng',8.4,7.6),(-24300,-34980,'sấu',9,8),(-23600,-35300,'sấu',8.5,8)]],
  dai_phan_cach=[dict(poly=DAO1,loai='đảo cỏ có cây',do=False),dict(poly=DAO2,loai='đảo cỏ có cây',do=False)],chac=dict(do=['bó vỉa, đảo, vạch qua đường : vệ tinh'],doan=['sau x -22600 giữ tim OSM','loài cây']),gach=['xam','xam'],nhua='qtb',lan=['Đường Tôn Đức Thắng',-35300,-32000,-27400,-22600])
SAN=[[[-29560,-33560],[-28900,-32800],[-28250,-31950],[-27650,-31100],[-27330,-30600],[-27060,-30650],[-27200,-30950],[-27240,-31250],[-27160,-31560],[-26830,-32040],[-26900,-32500],[-27250,-33420],[-27600,-33300],[-27950,-33180],[-28250,-33330],[-28700,-33700],[-29150,-33920]],
     [[-33350,-37010],[-33000,-37060],[-32500,-36880],[-31900,-36450],[-31640,-36780],[-31700,-37150],[-31880,-37500],[-32000,-38000],[-31960,-38420],[-32700,-38000],[-33500,-37300]]]
cdh=dict(ten='Phố Chương Dương',truc=di(truc),mat_cat=mc,goc=[],vach=[dict(loai='mep',mau='trang',rong_m=.12,pts=[at(d,mep(.45)(d)) for d in range(a,b,8)]) for a,b in((62,130),(268,350),(374,476))]+[dict(loai='tim_dut',mau='trang',rong_m=.12,dut_m=[1,3],pts=[at(d,tim(d)) for d in range(a,b,8)]) for a,b in((50,150),(236,476))]+[dict(loai='sang_duong',mau='trang',pts=[[-33230,-37220],[-32080,-38560]],rong_m=2.4,dut_m=[.42,.5])],
  do_vat=den,day_dien=[],cay=cay,dai_phan_cach=[],chac=dict(do=['bó vỉa phải, lối đi, rào : 12 ảnh 6/2025','bó vỉa trái : vệ tinh'],doan=['cây và kè phía hồ','vạch tim']),gach=['xam','xam'],nhua='qtb',osm=['Phố Chương Dương',[-32753,-37646,-21303,-22355]],dau=[-32754,-37647],cuoi=[-21302,-22354],bon_co=co,hang_xen=[sum(h,[]) if False else h for h in hang])
json.dump(dict(ghi_chu='Vòng 10 (29/12/2026) : Chương Dương ven hồ từ Thống Nhất đến cầu Hồng Quang, miệng Tôn Đức Thắng. Do vong10.py ghi ra.',nut=[[[-27659,-31575],at(222,tim(222))],[[-28420,-32805],at(186,tim(186))]],bo=[],san=SAN,pho=dict(chuong_duong_ho=cdh,ton_duc_thang=tdt)),open(G+'/vong10_so_do.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(truc),len(cay),mc[-2:])
