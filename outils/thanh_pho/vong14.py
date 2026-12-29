#!/usr/bin/env python3
"""vong14.py : ghi vong14_so_do.json (Quang Trung đoạn bắc, Nguyễn Văn Tố → đường sắt, d 153 → 686 m của trục QN). Bó vỉa hai bên : 12 ảnh Street View 6/2025 nhìn xuống, trải ra mặt đất (29/12/2026) ; chân tường : ảnh trải của hai dãy.
d, o : mét dọc trục, mét cách trục (+ trái = tây). Đoán : loài cây, cột phía đông, vạch sang đường ở ba ngã."""
import json,os,numpy as np
M=39.37; G=os.path.dirname(os.path.abspath(__file__))
Q=next(q for q in json.load(open(G+'/quy_hoach.json'))['pho'] if q['dau']=='QN_'); C=np.array(Q['truc'],float)
LL=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]/M; D0,END=154,687
P=lambda d:np.array([np.interp(d,LL,C[:,0]),np.interp(d,LL,C[:,1])])
def at(d,o=0):
  a,b=P(min(d+5,LL[-1])),P(d-5); u=(a-b)/np.hypot(*(a-b)); p=P(d)+np.array([-u[1],u[0]])*o*M; return [round(float(p[0]),1),round(float(p[1]),1)]
f=lambda T:lambda d:float(np.interp(d,*zip(*T)))
MT=f([(a/M,b) for a,b in Q['mat']['W']]); MP=f([(a/M,b) for a,b in Q['mat']['E']])
KT=f([(154,4.1),(175,4.6),(202,5.2),(253,5.3),(300,5.3),(345,5.1),(385,5),(426,4.9),(470,4.4),(521,4.7),(563,4.3),(614,3.5),(655,3.3),(690,3.3)])
KP=f([(154,2.6),(175,2),(202,1.4),(253,1.2),(300,1.3),(345,1.5),(385,2.1),(426,2),(470,2.4),(521,2.2),(563,2.1),(614,2.3),(655,2.2),(690,2.2)])
tim=lambda d:(KT(d)-KP(d))/2; ds=[*range(D0,END,9),END]
truc=[at(d,tim(d)) for d in ds]; s=0; mc=[]
for i,(d,p) in enumerate(zip(ds,truc)):
  if i: s+=float(np.hypot(*(np.array(p)-truc[i-1])))/M
  mc.append([round(s,1),round(KT(d)-tim(d),2),round(KP(d)+tim(d),2),round(MT(d)-tim(d),2),round(MP(d)+tim(d),2)])
# ngã ba, ngã tư : [d, bên] ; miệng phố ngang bo cung tròn
cay=[]
CAY=[(1,180.5,10,'bàng tán rậm'),(1,197,4,'cây non'),(1,216,8,'sấu'),(1,227.5,8,'sấu'),(1,237.5,10,'cây tán rậm'),(1,244.3,10,'cây tán rậm'),(1,253,10,'sấu'),(1,262.5,4,'bụi lá to'),(1,274.5,10,'cây tán rậm'),(1,313.5,11,'xà cừ'),(1,326.3,9,'sấu'),(1,331.5,6,'cây tán rậm'),(1,357.5,9,'sấu'),
(1,383.7,9,'bàng'),(1,420.8,10,'bàng'),(1,426.3,11,'bàng thân to'),(1,440.3,9,'sấu'),(1,455.8,11,'xà cừ'),(1,464.7,10,'xà cừ'),(1,474.3,6,'sấu'),(1,493.5,9,'sấu'),(1,500,8,'cây tán rậm'),(1,507,8,'bằng lăng hoa tím'),(1,530.7,10,'bàng tán rậm'),(1,542.3,10,'sấu'),(1,561.5,11,'xà cừ'),(1,588.5,7,'cây tán rậm'),
(1,592.8,9,'sấu'),(1,611,10,'sấu'),(1,621.8,6,'cây tán rậm'),(1,626.2,8,'cây trụi lá'),(1,630.8,10,'phượng'),(1,650,6,'cây tán rậm'),(1,667,10,'phượng'),(1,678.5,10,'phượng'),
(-1,196.2,8,'sấu'),(-1,202.6,6,'bàng non'),(-1,212.2,11,'sấu'),(-1,218.4,11,'sấu'),(-1,242.6,11,'bằng lăng'),(-1,251.6,12,'xà cừ'),(-1,264.5,8,'sấu'),(-1,270.5,8,'sấu'),(-1,285.3,5,'bàng non'),(-1,301.2,12,'bàng thân to'),(-1,313.8,10,'bằng lăng'),(-1,322.4,5,'cây non'),(-1,332.4,11,'sấu'),(-1,342.2,12,'cây tán rậm thân to'),(-1,352,8,'sấu'),(-1,359.6,4,'cây non'),
(-1,374.8,8,'sấu'),(-1,384.7,9,'sấu'),(-1,391.2,9,'sấu'),(-1,405.2,10,'cây tán rậm'),(-1,431,10,'bàng tán rậm'),(-1,441.8,8,'sấu'),(-1,470.1,9,'phượng'),(-1,484,3,'cây non'),(-1,556,10,'sấu'),(-1,585,9,'phượng'),(-1,597.5,9,'phượng'),(-1,630,7,'sấu'),(-1,637,8,'sấu'),(-1,645,9,'sấu')]
for i,(s_,d,h,l) in enumerate(CAY):
  q=at(d,(KT(d)+.75) if s_>0 else -(KP(d)+.75)); cay.append(dict(loai=l,x=q[0],y=q[1],cao_m=h,tan_m=round(h*(.58+i%4*.06),1),day=2))
do=[]
def dat(mau,d,o,ve,doan=False,**k):
  q=at(d,o); n=np.array(at(d,ve))-np.array(q); do.append(dict(mau=mau,x=q[0],y=q[1],huong_deg=round(float(np.degrees(np.arctan2(n[1],n[0])))),doan=doan,**k)); return len(do)-1
for d in(188.5,220,308.6,346.5,377.5,521.2,608.2,678.8): dat('den_xanh_can',d,KT(d)+.45,0)      # đèn xanh, bên tây
ct=[dat('cot_vuong',d,-KP(d)-.4,0,d not in(280.5,285,275.3,354)) for d in(159,186,213,240,275.3,285,316,354,382,412,443,474,505,538,570,600,634,656,678)]
bt=[dat('cot_vuong',d,KT(d)+.5,0) for d in(580.7,585.2,685.5)]
day_dien=[[a,b,'ha'] for a,b in zip(ct,ct[1:])]
for d in(200.5,204,303.5,304.8,306.2): dat('bon_hoa',d,KT(d)+.7,0)
for d in(239,245.5,265.5,270.3,304.5,323.4): dat('bon_hoa',d,-KP(d)-.7,0)
vach=[dict(loai='tim_dut',mau='vang',rong_m=.13,pts=[at(d,tim(d)) for d in range(162,680,8)],dut_m=[1.2,3.2])]
for d in(158.5,286,346.6): vach.append(dict(loai='sang_duong',mau='trang',pts=[at(d,KT(d)-.2),at(d,-KP(d)+.2)],rong_m=2.6,dut_m=[.45,.55]))
pho=dict(ten='Phố Quang Trung',truc=truc,mat_cat=mc,goc=[],vach=vach,do_vat=do,day_dien=day_dien,cay=cay,vung=620,dai_phan_cach=[],chac=dict(do=['bó vỉa, chân tường, vị trí cây'],doan=['loài cây','cột phía đông','vạch sang đường']),gach=['xam','xam'],nhua='qt',vang_m=[2.6,2.4],dau=[-8992,2510],cuoi=[-3963,23176],osm=['Phố Quang Trung',[-9300,2650,-3500,22900]])
NUT=[[a,at(d,tim(d))] for a,d in(([-8027,6350],250.2),([-7734,7890],294),([-7128,10152],347.7),([-5267,17453],562.6))]      # hẻm 248, An Ninh, Nguyễn Công Hoan, phố ngang phía đông
json.dump(dict(ghi_chu='Vòng 14 (29/12/2026) : Quang Trung từ Nguyễn Văn Tố đến đường sắt. Do vong14.py ghi ra.',nut=NUT,bo=[[*b,r] for (_,b),r in zip(NUT,(2,6,4,4))],san=[],pho=dict(quang_trung_bac_xa=pho)),open(G+'/vong14_so_do.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(truc),mc[0],mc[20],mc[-1])
