#!/usr/bin/env python3
"""vong11.py : ghi vong11_so_do.json (Thống Nhất, đoạn phố d 155 → 614 m của trục TN). Bó vỉa hai bên, dải gạch vàng, vạch sang đường : ảnh Street View 6/2025 trải xuống mặt đất, máy ảnh cao 2,5 m (29/12/2026).
d, o : mét dọc trục TN, mét cách trục (+ trái = phía đông nam). Đoán : số vạch làn ở giữa đường (xe che, đối chiếu vệ tinh)."""
import json,os,numpy as np
M=39.37; G=os.path.dirname(os.path.abspath(__file__))
TN=np.array([[-35400,-32650],[-36133,-32893],[-37422,-33328],[-37949,-33505],[-39070,-34000],[-40084,-34495],[-40990,-35054],[-47548,-38712],[-49054,-39633],[-50358,-40608],[-51949,-42087],[-55511,-45570],[-56076,-46884],[-56318,-47623]],float)
LL=np.r_[0,np.cumsum(np.hypot(*np.diff(TN,axis=0).T))]/M
P=lambda d:np.array([np.interp(d,LL,TN[:,0]),np.interp(d,LL,TN[:,1])])
def at(d,o=0):
  u=P(d+7)-P(d-7); u/=np.hypot(*u); p=P(d)+np.array([-u[1],u[0]])*o*M; return [round(float(p[0]),1),round(float(p[1]),1)]
f=lambda T:lambda d:float(np.interp(d,*zip(*T)))
KT=f([(155,9.4),(200,9.3),(235,8.8),(260,8.6),(320,8.5),(365,9),(400,8.3),(430,8),(460,7.4),(530,7.6),(585,7.5),(600,6.9),(614,6.4)])      # tim → bó vỉa phía đông nam
KP=f([(155,10),(170,10),(190,9.1),(240,8.6),(300,8),(340,8.9),(370,9.4),(400,10.2),(430,11.2),(460,11),(490,10),(510,9.4),(560,9.9),(590,9.8),(614,10.5)])      # phía tây bắc
NT=f([(155,14.4),(300,13.1),(340,13.4),(424,14),(476,13.6),(486,13.4),(555,13.2),(614,13.5)]); NP=f([(160,16.6),(180,16.8),(200,16.4),(215,15.5),(240,15.1),(300,14.9),(400,15.2),(450,15.7),(490,14.9),(520,14.9),(550,16),(590,16),(614,16.5)])      # mặt nhà
tim=lambda d:(KT(d)-KP(d))/2; ds=[155.1,*range(165,610,10),613.7]
truc=[at(d,tim(d)) for d in ds]; s=0; mc=[]
for i,(d,p) in enumerate(zip(ds,truc)):
  if i: s+=float(np.hypot(*(np.array(p)-truc[i-1])))/M
  w=(KT(d)+KP(d))/2; mc.append([round(s,1),round(w,2),round(w,2),round(NT(d)-tim(d),2),round(NP(d)+tim(d),2)])
ke=lambda o,a,b,**k:dict(mau='trang',rong_m=.12,pts=[at(d,o(d)) for d in np.arange(a,b+.1,8)],**k)
vach=[ke(o,a,b,loai='tim_dut',dut_m=[1.2,3.2]) for a,b in((177,332),(341,605)) for o in(lambda d:KT(d)-1,lambda d:KT(d)-4.9,lambda d:-KP(d)+9.1,lambda d:-KP(d)+5.9,lambda d:-KP(d)+2.9)]
vach+=[dict(loai='sang_duong',mau='trang',pts=[at(d,KT(d)-.4),at(d,-KP(d)+.4)],rong_m=2.8,dut_m=[.42,.5]) for d in(172.6,336.8,610)]
# ---- cây, đèn, cột điện phía tây bắc (d, cao m ; o = 1,1 m sau bó vỉa) ; phía đông nam : cây ở v37/cong_trinh/thong_nhat_pho.js
CAY=[(159.5,8),(163,10),(168.7,12),(191.7,10),(208.8,10.5),(216,5),(223,5.3),(235.2,12),(244.6,5.5),(257.3,5.5),(275.5,5),(286.5,4),(297.9,6.5),(309.9,12),(318.9,10),(339.9,9.5),(352.4,6.5),(373.2,6),(382,6),(391,11),(418.7,11),(426.3,5.5),(441.5,11),(450.5,6.5),(458.6,9),(478.1,4.5),(497.9,13),(508.3,12),(517.3,8),(527.8,7.5),(536.2,14),(548.7,4.5),(568.7,12),(578.6,11.5),(585.8,7.5),(591.8,12),(597.2,11),(602.3,9),(611,12)]
cay=[]
for i,(d,h) in enumerate(CAY):
  q=at(d,-KP(d)-1.2-((i*7)%5)/10); l='bàng non' if h<4.6 else 'bằng lăng' if h<5.4 else ['sấu','cây tán rậm','xà cừ'][i*5%3] if h>8.4 else ['sấu','cây tán rậm'][i%2]; cay.append(dict(loai=l,x=q[0],y=q[1],cao_m=h,tan_m=round(h*(.62+((i*3)%4)*.06),1),day=2))
do=[]
def dat(mau,d,o,ve,**k):
  q=at(d,o); n=np.array(at(d,ve))-np.array(q); do.append(dict(mau=mau,x=q[0],y=q[1],huong_deg=round(float(np.degrees(np.arctan2(n[1],n[0])))),doan=False,**k)); return len(do)-1
for d in(230.5,265.9,300,333.6,365,398.2,433.5,468.7,502.6,541.6,572.9,604): dat('den_kem',d,-KP(d)-.7,0)
for d in(182.7,213,249,284.7,323,361.4,392,423.8,458,494,534,566,605): dat('den_kem',d,KT(d)+.7,0)
cp=[dat('cot_vuong',d,-KP(d)-1,0) for d in(174.2,196.5,227.2,265.4,294.5,326.5,361.2,383,415.2,434,472.5,491.7,520.5,557.5,585,599.6)]
ct=[dat('cot_vuong',d,KT(d)+1.1,0) for d in(200,235,276.4,308,351.4)]; ct2=[dat('cot_vuong',d,KT(d)+1.1,0) for d in(377,408,439,483.6,524,565,588,617)]
day_dien=[[a,b,'ha'] for L in(cp,ct+ct2) for a,b in zip(L,L[1:])]
for d in(172.6,336.8,610):
  for o in(-KP(d-2.4)-.6,KT(d+2.4)+.6): dat('bien_di_bo',d-2.4 if o<0 else d+2.4,o,0)
nut=[[p,at(d,tim(d))] for d,p in((155.1,[-40990,-35054]),(345.8,[-47548,-38712]),(390.7,[-49054,-39633]),(432,[-50358,-40608]),(487.2,[-51949,-42087]),(613.7,[-55511,-45570]))]
pho=dict(ten='Đường Thống Nhất',truc=truc,mat_cat=mc,goc=[],vach=vach,do_vat=do,day_dien=day_dien,cay=cay,vung=720,dai_phan_cach=[],chac=dict(do=['bó vỉa, vạch sang đường, dải gạch vàng : ảnh 6/2025'],doan=['vạch làn giữa đường','loài cây','vài cột đèn, cột điện bị cây che']),gach=['xam','xam'],vang_m=[2.6,3.1],nhua='qtb',osm=['Đường Thống Nhất',[-55512,-45571,-40988,-35053]])
json.dump(dict(ghi_chu='Vòng 11 (29/12/2026) : Thống Nhất từ ngõ đầu dãy nhà đến vòng xuyến cuối phố. Do vong11.py ghi ra.',nut=nut,bo=[],san=[],pho=dict(thong_nhat_pho=pho)),open(G+'/vong11_so_do.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(truc),mc[0],mc[-1])
