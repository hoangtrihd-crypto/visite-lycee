#!/usr/bin/env python3
"""vong12.py : ghi vong12_so_do.json (Chương Dương, đoạn nhà dân d 795 → 1108 m của trục CD, nối tiếp vong6 tới đường Thanh Niên). Chân tường hai bên : ảnh Street View 6/2025 trải xuống mặt đất (29/12/2026).
d, o : mét dọc trục, mét cách trục (+ trái, khi đi về Thanh Niên). Đoán : bó vỉa (hè gạch hẹp, cách tường 1,3 → 1,6 m), loài cây."""
import json,os,numpy as np
M=39.37; G=os.path.dirname(os.path.abspath(__file__))
C=np.array(next(q for q in json.load(open(G+'/quy_hoach.json'))['pho'] if q['dau']=='CD_')['truc'],float)
LL=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]/M; END=1108.4
P=lambda d:np.array([np.interp(d,LL,C[:,0]),np.interp(d,LL,C[:,1])])
def at(d,o=0):
  a,b=P(min(d+5,LL[-1])),P(d-5); u=(a-b)/np.hypot(*(a-b)); p=P(d)+np.array([-u[1],u[0]])*o*M; return [round(float(p[0]),1),round(float(p[1]),1)]
f=lambda T:lambda d:float(np.interp(d,*zip(*T)))
MT=f([(795,4.5),(800,5),(812,4),(822,3.2),(850,3.4),(862,4.2),(885,3.7),(900,4.3),(915,5.2),(930,6),(980,6.4),(1000,6.9),(1030,7.7),(1095,7.3),(1108,7.6)])
MP=f([(795,5.8),(800,6.1),(835,5.8),(870,5.9),(896,5.8),(908,5.4),(925,4.4),(945,4.6),(962,4.4),(978,4.1),(986,3.6),(1005,3.6),(1024,2.9),(1055,2.8),(1070,3.4),(1087,3.5),(1096,4.6),(1108,4.8)])
KT=lambda d:MT(d)-float(np.interp(d,[795,803,1090,1108],[1.9,1.5,1.6,2.2])); KP=lambda d:MP(d)-float(np.interp(d,[795,803,1090,1108],[3.2,1.6,1.3,1.8]))
tim=lambda d:(KT(d)-KP(d))/2*float(np.interp(d,[794.9,800,1100,END],[0,1,1,0])); ds=[794.9,*range(802,1100,8),1102,END]
truc=[[-10388,-22953]]+[at(d,tim(d)) for d in ds[1:-1]]+[[1952,-23095]]; s=0; mc=[]
for i,(d,p) in enumerate(zip(ds,truc)):
  if i: s+=float(np.hypot(*(np.array(p)-truc[i-1])))/M
  mc.append([round(s,1),round(KT(d)-tim(d),2),round(KP(d)+tim(d),2),round(MT(d)-tim(d),2),round(MP(d)+tim(d),2)])
cay=[]
for i,(s_,d,h,l) in enumerate([(1,820.6,4,'bàng non'),(1,835.6,7,'cây tán rậm'),(1,880,5.5,'bằng lăng'),(1,931.4,7,'sấu'),(1,950,6.5,'bàng'),(1,1024,6,'sấu'),(1,1076,9,'sấu'),(1,1084,8.5,'xà cừ'),(1,1090.5,9.5,'sấu'),(-1,800,10,'sấu'),(-1,853,4.2,'cau bụi'),(-1,904,4.6,'bằng lăng'),(-1,934,6.5,'phượng'),(-1,990,7,'sấu'),(-1,997,7.5,'cây tán rậm'),(-1,1018,5,'bàng non'),(-1,1047,9,'bàng'),(-1,1059,8.5,'sấu'),(-1,1100,9,'xà cừ')]):
  q=at(d,(MT(d)-1) if s_>0 else -(MP(d)-.9)); cay.append(dict(loai=l,x=q[0],y=q[1],cao_m=h,tan_m=round(h*(.58+i%4*.06),1),day=2))
do=[]
def dat(mau,d,o,ve,**k):
  q=at(d,o); n=np.array(at(d,ve))-np.array(q); do.append(dict(mau=mau,x=q[0],y=q[1],huong_deg=round(float(np.degrees(np.arctan2(n[1],n[0])))),doan=False,**k)); return len(do)-1
ct=[dat('cot_vuong',d,KT(d)+.35,0) for d in(796.5,819.8,843.9,868.5,898.3,929.2,949.4,972.4,999.6,1026.5,1052.3,1075.6,1097)]
for d in(812.5,846,880.4,912,943,975,1007,1040,1072,1100): dat('den_kem',d,-KP(d)-.35,0)
day_dien=[[a,b,'ha'] for a,b in zip(ct,ct[1:])]
pho=dict(ten='Phố Chương Dương',truc=truc,mat_cat=mc,goc=[],vach=[],do_vat=do,day_dien=day_dien,cay=cay,vung=640,dai_phan_cach=[],chac=dict(do=['chân tường hai bên : ảnh 6/2025'],doan=['bó vỉa','loài cây','cột đèn']),gach=['do','do'],nhua='qtb',osm=['Phố Chương Dương',[-10389,-23096,1953,-22952]])
json.dump(dict(ghi_chu='Vòng 12 (29/12/2026) : Chương Dương từ hết vòng 6 đến đường Thanh Niên. Do vong12.py ghi ra.',nut=[[p,at(d,tim(d))] for d,p in((806.8,[-9921,-23005]),(904.3,[-6085,-23026]))],bo=[],san=[],pho=dict(chuong_duong_nha=pho)),open(G+'/vong12_so_do.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(truc),mc[0],mc[20],mc[-1])
