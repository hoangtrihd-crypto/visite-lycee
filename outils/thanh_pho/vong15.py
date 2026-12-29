#!/usr/bin/env python3
"""vong15.py : ghi vong15_so_do.json (Tuệ Tĩnh, Hoàng Hoa Thám → gần Ngô Quyền, d 3 → 1300 m của trục TU). Bó vỉa hai bên và tim đường : 22 ảnh Street View 6/2025 nhìn xuống, trải ra mặt đất (29/12/2026).
d, o : mét dọc trục, mét cách trục (+ trái = nam). d 57 → 240 (Bệnh viện Quân y 7) không có Street View : đoán theo ảnh vệ tinh. Đoán : loài cây, một số cột, hướng và độ dài các ngõ."""
import json,os,numpy as np
M=39.37; G=os.path.dirname(os.path.abspath(__file__))
Q=next(q for q in json.load(open(G+'/quy_hoach.json'))['pho'] if q['dau']=='TU_'); C=np.array(Q['truc'],float)
LL=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]/M; D0,END=6,1300
P=lambda d:np.array([np.interp(d,LL,C[:,0]),np.interp(d,LL,C[:,1])])
def at(d,o=0):
  a,b=P(min(d+5,LL[-1])),P(max(d-5,0)); u=(a-b)/np.hypot(*(a-b)); p=P(d)+np.array([-u[1],u[0]])*o*M; return [round(float(p[0]),1),round(float(p[1]),1)]
f=lambda T:lambda d:float(np.interp(d,*zip(*T)))
MT=f([(a/M,b) for a,b in Q['mat']['W']]); MP=f([(a/M,b) for a,b in Q['mat']['E']])
KT=f([(6,1.6),(32,1.2),(56,1.4),(150,1.3),(258,1.2),(298,2.2),(330,1.7),(348,1.6),(375,4),(392,5.4),(420,5.5),(459,5),(509,4.8),(564,4.5),(615,2.7),(666,1.3),(698,.6),(761,.6),(812,.8),(873,1.8),(934,2.9),(998,3.9),(1048,4.5),(1108,5.6),(1169,6.7),(1229,7.9),(1280,8.9),(1310,9.3)])
KP=f([(6,7),(32,6.8),(56,6.5),(150,6.3),(258,5.8),(298,5.3),(348,5.4),(375,3.6),(392,2.8),(420,2.6),(459,2.6),(509,2.8),(564,3),(615,4.3),(666,6.4),(698,7.3),(761,8.8),(812,8),(873,7.2),(934,6),(998,5),(1048,4.4),(1108,3.5),(1169,2.3),(1229,1.2),(1280,.5),(1310,.1)])
tim=lambda d:(KT(d)-KP(d))/2; ds=[*range(D0,END,9),END]
truc=[at(d,tim(d)) for d in ds]; s=0; mc=[]
for i,(d,p) in enumerate(zip(ds,truc)):
  if i: s+=float(np.hypot(*(np.array(p)-truc[i-1])))/M
  mc.append([round(s,1),round(KT(d)-tim(d),2),round(KP(d)+tim(d),2),round(max(MT(d),KT(d)+.6)-tim(d),2),round(max(MP(d),KP(d)+.6)+tim(d),2)])
CAY=[(1,37,8,'sấu'),(1,45.7,13,'cây tán rậm thân to'),(1,248,13,'cây tán rậm thân to'),(1,259,8,'cây tán rậm'),(1,266.5,12,'sấu'),(1,279.3,8,'bàng'),(1,321.5,9,'sấu'),(1,329,4,'cây non'),(1,335,11,'sấu'),(1,345.3,11,'sấu'),(1,352.8,12,'cây tán rậm'),(1,364.5,9,'sấu'),(1,375.5,9,'cây tán rậm'),(1,423.5,9,'sấu'),(1,441.5,13,'sấu'),(1,448,13,'phượng'),(1,455.5,12,'sấu'),(1,485.8,11,'sấu'),(1,504,10,'sấu'),(1,520.5,11,'bàng'),(1,540,12,'sấu'),(1,550,10,'cây tán rậm'),(1,562,10,'sấu'),(1,566.3,8,'sấu'),(1,571.2,13,'cây tán rậm'),(1,590,9,'sấu'),(1,605.7,12,'xà cừ'),(1,628,12,'sấu'),(1,636.8,12,'xà cừ'),(1,653.8,11,'sấu'),(1,663.5,12,'cây tán rậm'),(1,678.2,10,'sấu'),(1,688,12,'xà cừ'),(1,697.8,13,'sấu'),
(1,750,6,'cây non'),(1,770,13,'xà cừ'),(1,787.2,12,'cây tán rậm'),(1,803.5,10,'bằng lăng'),(1,817,7,'bằng lăng'),(1,820.8,12,'cây tán rậm'),(1,846,13,'sấu'),(1,861.5,13,'xà cừ'),(1,877,12,'cây tán rậm'),(1,895.5,12,'sấu'),(1,904.7,12,'cây tán rậm'),(1,919.2,13,'sấu'),(1,925.5,10,'cây tán rậm'),(1,942.8,9,'bằng lăng'),(1,953.6,12,'cây tán rậm'),(1,966.8,12,'sấu'),(1,984.6,8,'cây non'),(1,1002.7,14,'cây tán rậm thân to'),(1,1008,10,'bằng lăng'),(1,1024,9,'cây tán rậm'),(1,1033,10,'bằng lăng'),(1,1048.8,11,'cây tán rậm'),(1,1056.3,11,'bằng lăng'),(1,1080.5,13,'sấu'),(1,1108.5,13,'cây tán rậm'),(1,1117.5,11,'bằng lăng'),(1,1124.7,10,'cây tán rậm'),(1,1136,12,'bằng lăng'),(1,1145.5,11,'cây tán rậm'),(1,1161.5,12,'bằng lăng'),(1,1166.3,12,'cây tán rậm'),(1,1213,11,'bằng lăng'),(1,1247.3,6,'cây non'),(1,1270.7,6,'cây non'),(1,1278,6,'cây non'),(1,1291.5,7,'cây non'),
(-1,21,12,'bàng'),(-1,32.5,13,'xà cừ'),(-1,243,9,'phượng'),(-1,280.5,8,'bàng'),(-1,340,12,'cây tán rậm'),(-1,350.4,12,'xà cừ'),(-1,357.5,12,'cây tán rậm'),(-1,382.8,9,'bàng'),(-1,387,12,'nhãn'),(-1,408.2,11,'sấu'),(-1,413.8,12,'cây tán rậm'),(-1,428.3,12,'sấu'),(-1,434,10,'bàng'),(-1,442.7,13,'xà cừ'),(-1,458.5,11,'cây tán rậm'),(-1,472,13,'xà cừ'),(-1,487.8,11,'sấu'),(-1,503,11,'bàng'),(-1,510.5,10,'bàng'),(-1,520.9,12,'cây tán rậm'),(-1,527.8,12,'sấu'),(-1,543.3,11,'sấu'),(-1,567.3,13,'xà cừ'),(-1,573.5,13,'cây tán rậm'),(-1,592,11,'sấu'),(-1,604,8,'cây tán rậm'),(-1,615.9,13,'xà cừ'),(-1,622.7,13,'sấu'),(-1,632.5,12,'sấu'),(-1,660,10,'sấu'),(-1,664.4,11,'cây tán rậm'),(-1,672.6,8,'sấu'),(-1,684,11,'phượng'),(-1,691,10,'phượng'),(-1,698.3,12,'sấu'),
(-1,748.7,8,'cây tán rậm'),(-1,757,10,'bằng lăng hoa tím'),(-1,762,9,'bằng lăng hoa tím'),(-1,770.3,10,'bằng lăng hoa tím'),(-1,786,8,'bằng lăng hoa tím'),(-1,796.8,9,'cây tán rậm'),(-1,809,12,'sấu'),(-1,819,9,'bằng lăng hoa tím'),(-1,829.7,13,'sấu'),(-1,836,9,'bằng lăng hoa tím'),(-1,843,11,'bằng lăng hoa tím'),(-1,857,12,'cây tán rậm'),(-1,869.4,11,'sấu'),(-1,881.6,12,'sấu'),(-1,899,12,'cây tán rậm'),(-1,903.4,11,'sấu'),(-1,914,12,'cây tán rậm'),(-1,919,10,'sấu'),(-1,929.8,9,'sấu'),(-1,936.6,8,'cây tán rậm'),(-1,946,8,'cây tán rậm'),(-1,955.3,7,'cây tán rậm'),(-1,965,7,'cây non'),(-1,990.5,14,'cây tán rậm thân to'),(-1,999.7,11,'cây tán rậm'),(-1,1003,11,'sấu'),(-1,1011,9,'bằng lăng'),(-1,1026,14,'bằng lăng'),(-1,1032,10,'sấu'),(-1,1037,13,'bằng lăng'),(-1,1043.4,9,'cây tán rậm'),(-1,1062.4,10,'cây tán rậm'),(-1,1072,8,'cây tán rậm'),(-1,1079.7,13,'cây tán rậm'),(-1,1087.3,11,'sấu'),(-1,1102.5,10,'cây tán rậm'),(-1,1112.7,10,'cây tán rậm'),(-1,1122.3,6,'cây non'),(-1,1126.8,6,'cây tán rậm'),(-1,1135,7,'cây tán rậm'),(-1,1149.2,12,'sấu'),(-1,1169.6,11,'bằng lăng hoa tím'),(-1,1176,12,'cây tán rậm'),(-1,1190.8,12,'sấu'),(-1,1196.7,10,'cây tán rậm'),(-1,1211.8,10,'cây tán rậm'),(-1,1216.4,10,'bằng lăng hoa tím'),(-1,1222.6,13,'sấu'),(-1,1250,9,'cây tán rậm'),(-1,1254.5,7,'cây tán rậm'),(-1,1273.7,11,'bằng lăng hoa tím'),(-1,1281,10,'phượng'),(-1,1288,12,'sấu')]
BV=[(1,63,9,'cây tán rậm'),(1,81,12,'xà cừ'),(1,92,13,'cây tán rậm thân to'),(1,101,12,'xà cừ'),(1,111,11,'sấu'),(1,161,9,'sấu'),(1,171,10,'cây tán rậm'),(1,197,11,'sấu'),(1,214,10,'sấu'),(1,232,11,'cây tán rậm'),(-1,66,11,'xà cừ'),(-1,79,10,'sấu'),(-1,97,9,'sấu'),(-1,113,10,'cây tán rậm'),(-1,136,12,'cây tán rậm'),(-1,168,10,'bàng'),(-1,184,9,'phượng'),(-1,205,9,'sấu'),(-1,224,10,'phượng')]      # đoán theo ảnh vệ tinh
cay=[]
for i,(s_,d,h,l) in enumerate(CAY+BV):
  q=at(d,(KT(d)+.75) if s_>0 else -(KP(d)+.75)); cay.append(dict(loai=l,x=q[0],y=q[1],cao_m=h,tan_m=round(h*(.58+i%4*.06),1),day=2))
do=[]
def dat(mau,d,o,ve,doan=False,**k):
  q=at(d,o); n=np.array(at(d,ve))-np.array(q); do.append(dict(mau=mau,x=q[0],y=q[1],huong_deg=round(float(np.degrees(np.arctan2(n[1],n[0])))),doan=doan,**k)); return len(do)-1
for d in(764.8,798.5,860.8,942,964.4,1031.5,1051.8,1120.5,1151.3,1181.5,1209,1231.8,1253.5,1299): dat('den_kem',d,KT(d)+.55,0)
for d in(783,827,868,936,981.5,1015.6,1045.8,1104.6,1133.8,1163,1258): dat('den_kem',d,-KP(d)-.55,0,d in(827,981.5,1163))
for d in(23.5,): dat('den_xanh_can',d,KT(d)+.5,0)
for d in(24,48,740): dat('den_xanh_can',d,-KP(d)-.5,0)
ct=[dat('cot_tron',d,KT(d)+.5,0,d<240 or d in(375,488,515,545,620,680)) for d in(30,60,90,122,152,184,212,243.5,284.8,314.3,327.3,354.2,375,394.8,427.6,457.8,488,515,545,559.5,590,620,649.6,680,712.2)]
bt=[dat('cot_vuong',d,-KP(d)-.45,0) for d in(299.5,366.2,410.8,446.8,453.6,464.8,479.3,500.6,528.8,559,589.8,628.8,717.5)]
bd=[dat('cot_tron',d,-KP(d)-.5,0,d>1149) for d in(1010,1040,1070,1100,1148,1180,1207)]
dat('tram',266.8,-(KP(266.8)+1.6),0)
dat('tram',1244,KT(1244)+1.5,0)
day_dien=[[a,b,'ha'] for L in(ct,bt[1:],bd) for a,b in zip(L,L[1:])]
# mẫu biển tên phố chỉ có chữ « PHỐ QUANG TRUNG », chưa dùng được ở đây : for d,s_ in((21.2,-1),(320.3,1),(970,1),(986,-1)): dat('bien_pho',d,KT(d)+.8 if s_>0 else -KP(d)-.8,0)
vach=[dict(loai='tim_dut',mau='vang',rong_m=.13,pts=[at(d,tim(d)) for d in range(a,b,8)],dut_m=[1.2,3.2]) for a,b in((24,712),(746,1296))]
for d in(258,714.5,743.5,1108,1229.5): vach.append(dict(loai='sang_duong',mau='trang',pts=[at(d,KT(d)-.2),at(d,-KP(d)+.2)],rong_m=2.6,dut_m=[.45,.55]))
pho=dict(ten='Phố Tuệ Tĩnh',truc=truc,mat_cat=mc,goc=[],vach=vach,do_vat=do,day_dien=day_dien,cay=cay,vung=620,dai_phan_cach=[],chac=dict(do=['bó vỉa, chân tường, vị trí cây'],doan=['d 57 → 240','loài cây','một số cột']),gach=['xam','xam'],nhua='qt',vang_m=[2.6,2.4],dau=[-34572,3906],cuoi=[-85263,692],osm=['Phố Tuệ Tĩnh',[-85200,-700,-34600,4200]])
# ngõ, phố ngang nhìn thấy trên dãy ảnh (chưa có trong bản đồ nền) : [d, bên, rộng m, dài m]
def ngo(i,d,b,w,l):
  o=KT(d) if b>0 else -KP(d); T_=[at(d,tim(d)),at(d,o+b*4),at(d,o+b*12),at(d,o+b*(l/2+6)),at(d,o+b*l)]; L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(T_),axis=0).T))]/M; h=.1 if w<6.5 else 1.8; ten=f'Ngõ Tuệ Tĩnh {i}'
  return dict(ten=ten,truc=T_,mat_cat=[[round(float(v),1),w/2,w/2,w/2+h,w/2+h] for v in L],goc=[],vach=[],do_vat=[],day_dien=[],cay=[],dai_phan_cach=[],chac=dict(do=['miệng ngõ'],doan=['hướng, độ dài']),gach=[None,None] if h<1 else ['xam','xam'],nhua='bac',moi=ten,mau_osm='Phố Nguyễn Hữu Cầu',dau=T_[0],cuoi=T_[-1])
NGO=[(44.2,-1,4.8,60),(286.2,-1,6.2,80),(288.6,1,4.6,60),(308.4,-1,3.6,60),(316.6,1,5,60),(790.5,-1,4.4,50),(792.6,1,7,60),(934.2,1,8,70),(977,-1,7.4,80),(976.4,1,7.4,80),(1017.4,1,6,70),(1094.6,1,9,80),(1237,-1,8,80),(1238.4,1,8.4,80)]
P_=dict(tue_tinh=pho,**{f'tue_tinh_ngo_{i}':ngo(i,*e) for i,e in enumerate(NGO,1)})
NUT=[[[-62568,2122],at(729,tim(729))]]      # Điện Biên Phủ, Lê Thanh Nghị
json.dump(dict(ghi_chu='Vòng 15 (29/12/2026) : Tuệ Tĩnh từ Hoàng Hoa Thám đến gần Ngô Quyền. Do vong15.py ghi ra.',nut=NUT,bo=[[*NUT[0][1],7],*([*at(d,tim(d)),4 if w<6.5 else 6] for d,b,w,l in NGO)],san=[],pho=P_),open(G+'/vong15_so_do.json','w'),ensure_ascii=False,separators=(',',':'),default=float)
print(len(truc),mc[0],mc[40],mc[-1])
