#!/usr/bin/env python3
"""vong24.py : ghi vong24_so_do.json (30/12/2026) : Đại lộ Nguyễn Lương Bằng (Lê Thanh Nghị → Ngô Quyền), đường Ngô Quyền (Tuệ Tĩnh → qua ngã tư 45 m).
Trục NLB_ : đường phía bắc ; đường phía nam (NLN_) cách chừng 15 m về bên trái, vẽ chung một đại lộ có dải cây giữa. NQ_ đi về nam, trái = đông. d, o : mét.
Bó vỉa, cây, cột : dãy ảnh Street View 6/2025 trải ra mặt đất, đoạn d 300 → 485 ảnh người dùng 9/2022 ; dải giữa, vạch sang đường : ảnh vệ tinh nắn theo phố. Đoán : loài cây, vạch làn, mặt cắt phố nối."""
import os,math,numpy as np
_f=open(os.path.dirname(os.path.abspath(__file__))+'/vong21.py').read(); exec(_f[:_f.index('TP,NB,BC,MB,KV=')])
LB,LS_,NQ=(Truc(k) for k in('NLB_','NLN_','NQ_')); B,K,X,NON,BL,XO,NH_,CT,PH,CV,S='bàng lá nhỏ','cây tán rậm','xà cừ','cây non','bằng lăng','xoài','nhãn','cổ thụ','phượng','cau vua','sấu'
R=lambda b,l:[(b,*q) for q in l]; P={}
def bien(T_,P_l): a,b=f(T_),f(P_l); D=sorted({d for d,_ in [*T_,*P_l]}); return [(d,(a(d)-b(d))/2) for d in D],[(d,(a(d)+b(d))/2) for d in D]
def chieu(t,p):      # điểm → (d, o) theo trục t
  p=np.array(p,float); best=None
  for i in range(len(t.C)-1):
    a,b=t.C[i],t.C[i+1]; u=(b-a)/np.hypot(*(b-a)); s=float(np.clip(np.dot(p-a,u),0,np.hypot(*(b-a)))); q=a+u*s; e=float(np.hypot(*(p-q)))
    if best is None or e<best[0]: best=(e,t.L[i]+s/M,float(-u[1]*(p-q)[0]+u[0]*(p-q)[1])/M)
  return best[1:]
nam=lambda D:[chieu(LB,LS_.at(d,o)) for d,o in D]      # bảng (d, o) của đường nam → trục bắc
# ---- đại lộ : bó vỉa nam, bó vỉa bắc
tT=[(d,o) for d,o in nam([(30,11),(50,10),(115,9.6),(136,8),(165,7),(400,7),(560,7.2),(645,7.2)])]; tP=[(0,14),(24,13),(32,11.2),(45,8.8),(150,8.7),(225,7),(290,6.6),(305,8.3),(480,8.3),(495,7.4),(640,7)]
tLB,nLB=bien(tT,tP); cLB=f(tLB); wT=f(nam([(d,LS_.MT(d)) for d in range(0,660,6)])); LB.MT=lambda d:max(wT(d),f(tT)(d)+1.5)
_mp=LB.MP; LB.MP=lambda d:16.8 if 292<d<341 or 388<d<461 else 15 if d<36 else _mp(d)
def do(d): return chieu(LB,LS_.at(d))[0]      # d đường nam → d trục bắc
GI=f([(27,5),(45,6.3),(105,6.3),(122,6),(250,6.8),(290,7.3),(345,5.3),(402,3.6),(442,3.8),(480,4.8),(550,6.2),(636,7.7)]); DAI=[(29,106),(122,245.5),(290.5,403),(441.5,635)]
def dai(X_,a,b,g,w,b0=7):
  D=np.linspace(a+w,b-w,max(2,int((b-a)/b0)+1)); p=lambda d,o:X_.at(d,g(d)+o); cung=lambda d,k:[p(d+k*w*math.sin(q),k*w*math.cos(q)) for q in np.linspace(0,math.pi,7)[1:-1]]
  return [p(d,w) for d in D]+cung(b-w,1)+[p(d,-w) for d in D[::-1]]+cung(a+w,-1)
def lan(X_,a,b,O,dut=(2,4),loai='tim_dut'): return dict(loai=loai,mau='trang',rong_m=.13,pts=[X_.at(d,O(d)) for d in np.linspace(a,b,max(2,int((b-a)/8)+1))],dut_m=list(dut))
def den(X_,d,o,mau,quay=90,doan=False):
  p,q=X_.at(d,o),X_.at(d+1,o); return dict(mau=mau,x=p[0],y=p[1],huong_deg=round(float(np.degrees(np.arctan2(q[1]-p[1],q[0]-p[0])))+quay),doan=doan)
CAY_B=R(-1,[(38,5,K,1.2),(50,5,NON,1.2),(74,4,NON,2),(97,5,NON,1.8),(104.5,5.5,K,1.2),(122.6,4,NON,1.6),(134.6,4.5,NON,1.3),(141.5,4.5,NON,1.3),(152.6,5,NON,1.3),(162,3,NON,1.2),(170,3,NON,1.2),(178.6,4.5,NON,1.4),(185,5,NON,1.5),(190.5,4.5,NON,1.6),(194,3.5,NON,1.6),(210.6,5,NON,1.5),(218,5,NON,1.5),(232.6,6.5,PH,1.7),(240.4,6.5,PH,1.7),(247.6,6.5,PH,1.7),(254.8,6.5,PH,1.7),(265,6,PH,1.4),(271,4.5,NON,1.3),(286.6,5,K,1.4),
  (296,10,X,1.6),(302,11,X,2.4),(308.5,10,K,2),(318.5,9.5,PH,2),(325.5,10,X,2.4),(332,9,K,2),(338,8,PH,1.6),(349,7,K,1.5),(357,6.5,K,1.5),(366,6,K,1.4),(379.5,8,S,1.8),(384,9,S,2.2),(391,10,X,2),(397,10,K,2),(403.5,9,X,1.8),(409,8,K,1.8),(422,7,PH,2.4),(432,6.5,K,2),(441,6.5,PH,2),(451,7,K,2),(460,9.5,X,1.4),(465,11,CT,1.6),(470.5,9,K,1.4),(482.6,8.5,K,1.5),
  (496,5,NON,1.2),(512,4.5,NON,1.2),(533,4.5,NON,1.2),(549,5,K,1.2),(566,4.5,NON,1.2),(601.5,8,B,1.2)])
CAY_N=[(1,round(do(d),1),*q) for d,*q in [(56.5,5,NON,1.7),(63.5,4.5,NON,1.7),(70.5,3.5,NON,2),(83.5,5,NON,1.4),(105,5,NON,2.6),(112,5.5,NON,2.4),(128,5,K,4),(136.4,5,NON,1.8),(156,7,XO,6),(164.6,4.5,NON,3),(177,7.5,CT,1.3),(221.6,5,K,1.8),(233.5,4.5,NON,3),(256,5,NON,1.2),(265,4.5,NON,1.4),(276.5,9,X,2.6),(292.5,5.5,K,1.6),(299,5.5,K,1.6),(307,6,K,1.6),(315,6,PH,1.6),(327,6,K,1.6),(334,6.5,K,1.6),(342,6,PH,1.6),(372,5,K,1.6),(388.5,8,X,1.8),(396,5.5,K,1.6),(410.5,9,X,1.8),(424,9,X,1.8),(430,10,CT,2),(436.5,9,X,1.8),(446,5,NON,1.4),(452,5,NON,1.4),(459,5,NON,1.4),(466,5.5,NON,1.4),(474,6,NON,1.4),(517.6,5.5,NON,1.3),(525.5,5.5,NON,1.3),(532,5.5,NON,1.3),(547.6,5.5,NON,1.5),(557.6,5.5,NON,1.4)]]
COT_B=[-46,-88,-144,-172,-206,-236,-259,-289,-345,-378,-414,-447,-478,-510,-540,-572,-604]; COT_N=[-round(do(d),1) for d in(57.5,120,167,202,237.6,279,289,322,352,384,415,448,484,511,542,562,590,612,640)]
p=pho(LB,'Đại lộ Nguyễn Lương Bằng',30,640,tLB,nLB,CAY_B+CAY_N,[(1,COT_N),(-1,COT_B)],((),[118.5,247.6,287.6,405.5,438.6,638]),[-63444,-9118],[-89394,-13187],osm=['Đại lộ Nguyễn Lương Bằng',[-88950,-13950,-63430,-9100]],nhua='qtb',gach=('xam','xam'))
p['dai_phan_cach']=[dict(poly=dai(LB,a,b,GI,1.15),loai='dải phân cách trồng cây',rao=True) for a,b in DAI]
hB,hN=lambda d:(GI(d)-1.15+f(tP)(d))/3,lambda d:(f(tT)(d)-GI(d)-1.15)/3
for a,b in DAI: p['vach']+=[lan(LB,a+1,b-1,lambda d,k=k:-f(tP)(d)+hB(d)*k) for k in(1,2)]+[lan(LB,a+1,b-1,lambda d,k=k:GI(d)+1.15+hN(d)*k) for k in(1,2)]
p['do_vat']+=[den(LB,d,GI(d),'den_xanh_doi') for d in(42,69,96,125,150,176,202,228,293,322,351,380,444,467,498,528,558,588,618)]+[den(LB,d,-f(tP)(d)-1.3,'den_xanh_can',-90) for d in(39.5,68,95.4,126)]+[den(LB,do(d),f(tT)(do(d))+1.6,'den_xanh_can') for d in(67.6,96,132)]
p['cay']+=[dict(loai='bụi',x=LB.at(d,GI(d))[0],y=LB.at(d,GI(d))[1],cao_m=1.3,tan_m=1.2,day=1) for a,b in DAI for d in np.arange(a+4,b-3,5.2)] if 0 else [dict(loai=NON,x=LB.at(d,GI(d))[0],y=LB.at(d,GI(d))[1],cao_m=2.6,tan_m=1.6,day=1) for a,b in DAI for d in np.arange(a+6,b-4,13.5)]
P['nguyen_luong_bang']=p
# ---- Ngô Quyền : bó vỉa đông, tây ; dải cây giữa tới ngã tư
qT=[(0,15.6),(28,15.6),(120,15.6),(210,16.2),(270,17.2),(300,16.4),(335,15.6),(384,9.6),(415,9.6)]; qP=[(0,6.6),(250,6.6),(330,6.4),(384,4.7),(415,4.7)]
tQ,nQ=bien(qT,qP); cQ=f(tQ); gQ=f([(20,4),(90,4.4),(160,3.6),(210,4.8),(290,4.7),(339,4.4)]); NQ.MT=(lambda g:lambda d:21.4 if d<92 or 100<d<215 else 20.4 if d<250 else g(d))(NQ.MT)
_q=NQ.MP; NQ.MP=lambda d:9.4 if d<246 else _q(d)
CAY_Q=R(1,[(32.6,5,K,2.6),(45,5,K,2.6),(53.6,4.5,NON,3),(63,5,K,3),(73,5,K,3),(83,5,K,3),(110.4,5.5,K,3.4),(119.5,6,K,3.6),(125,5.5,K,3.4),(130.6,6,K,3.6),(138.5,5,NON,3.6),(157.6,5,NON,3.4),(164.4,5.5,K,3),(186,5,NON,4),(207,4.5,NON,4),(223.8,8,X,3.6),(235,7,K,3.4),(242,6.5,K,3.4),(261.6,5.5,K,3.4),(268,5.5,K,3.4),(274.4,5.5,K,3.4),(292.6,4.5,NON,3.2),(303.6,6,K,3.4),(312,5,NON,3),(390,6.5,K,1.6),(398,6,K,1.6),(407,6.5,K,1.6)])+R(-1,[(12,7,K,3),(19,6.5,X,3.4),(27,6,K,3),(34,7,X,3.4),(44,5.5,K,3),(52,7,K,3.4),(61,6,X,3),(69,8,K,3.4),(77,7,X,3),(84,6,K,4),(97,8,X,2.6),(106.6,7,X,2),(114,6.5,K,2.4),(121,7,K,2),(127.6,7,X,2.4),(137,7.5,X,2.4),(150,6,K,2),(157,7,X,2),(166,6.5,K,2.4),(178,8,X,2),(190,8,X,2),(205,6,K,2),(212,8.5,X,2.4),(222.6,6.5,K,2),(236,9,X,2.4),(243.4,6,K,2),(254.6,5,NON,1.6),(272,5,NON,1.6),(305,7,K,1.4),(388,8,S,2),(394,10,X,1.4),(400,9.5,X,1.4),(409,6.5,K,1.4)])
p=pho(NQ,'Đường Ngô Quyền',5,415,tQ,nQ,CAY_Q,[(1,[-26,-62,-98,-149,-174,-206,-227,-272,-283]),(-1,[-39,-83,-120,-156,-188,-219,-250,-280,-323,-351,-381,-404])],((),[]),[-88998,670],[-89368,-15500],osm=['Đường Ngô Quyền',[-89600,-15500,-87650,455]],nhua='qtb',gach=('xam','do'))
p['dai_phan_cach']=[dict(poly=dai(NQ,20,339,gQ,1.2),loai='dải phân cách trồng cây',rao=True)]
p['vach']+=[lan(NQ,21,336,lambda d:-f(qP)(d)+(gQ(d)-1.2+f(qP)(d))/2)]+[lan(NQ,21,336,lambda d,k=k:gQ(d)+1.2+(f(qT)(d)-gQ(d)-1.2)/3*k) for k in(1,2)]+[lan(NQ,388,414,lambda d:2.5,loai='tim_dut')]
p['vach']+=[dict(loai='sang_duong',mau='trang',pts=[NQ.at(a,x),NQ.at(e,y)],rong_m=2.6,dut_m=[.45,.55]) for a,x,e,y in((336.6,14.6,346.4,-7),(383.6,9,383.6,-4))]
p['do_vat']+=[den(NQ,d,gQ(d),'den_xanh_doi') for d in range(36,336,30)]
P['ngo_quyen']=p
# ---- phố nối, ngõ
NO=lambda k,ten,Q,w,he=1.4:P.__setitem__(k,noi(ten,Q,w,he))
B_=lambda d,xa,lech=0:[LB.at(d,cLB(d)),LB.at(d+lech,-xa)]; N_=lambda d,xa,lech=0:[LB.at(do(d),cLB(do(d))),LS_.at(d+lech,xa)]; QT=lambda d,xa:[NQ.at(d,cQ(d)),NQ.at(d,xa)]
NO('ngo_nlb_1','Ngõ Nguyễn Lương Bằng 1',B_(119.4,62),4.4,.5); NO('ngo_nlb_2','Đường vào tòa tháp Vietcombank',B_(228,74),5,.6); NO('ngo_nlb_3','Phố nối Nguyễn Lương Bằng 1',B_(265.5,76),7,1.4); NO('ngo_nlb_4','Ngõ Nguyễn Lương Bằng 2',B_(373.4,66),4.6,.6); NO('ngo_nlb_5','Ngõ Nguyễn Lương Bằng 3',B_(486,60),3.2,.3)
NO('ngo_nln_1','Ngõ Nguyễn Lương Bằng 4',N_(240,46),1.9,.1); NO('ngo_nln_2','Phố Lê Quý Đôn',N_(271.6,60),4.4,.7); NO('ngo_nln_3','Ngõ chợ Nguyễn Lương Bằng',N_(379,58),5.4,.6); NO('ngo_nln_4','Phố nối Nguyễn Lương Bằng 2',N_(483.6,66),6.4,1); NO('ngo_nln_5','Ngõ Nguyễn Lương Bằng 5',N_(539.6,46),4.6,.6); NO('ngo_nln_6','Ngõ Nguyễn Lương Bằng 6',N_(610,40),2.4,.2)
NO('ngo_nq_1','Phố nối Ngô Quyền 1',QT(167.5,70),7.4,1.6); NO('ngo_nq_2','Phố nối Ngô Quyền 2',QT(282.6,66),7.6,1.6); NO('ngo_nq_3','Ngõ Ngô Quyền 1',QT(89,-60),5,.8); NO('ngo_nq_4','Ngõ Ngô Quyền 2',QT(250.2,-44),2.2,.1)
SAN=[[NQ.at(d,o) for d,o in((318,16),(327,16.2),(332.6,19),(335.6,24))]+[LB.at(622,-6.9),LB.at(622,cLB(622)),LB.at(622,f(tT)(622)-.1),LS_.at(645,7.1),LS_.at(652,6.6)]+[NQ.at(d,o) for d,o in((380.6,13),(386,9.5),(386,-4.6),(380,-6),(376.5,-11),(375.4,-22),(348.6,-22),(347.6,-12),(343.6,-8),(336,-6.4),(318,-6.4))]]
json.dump(dict(ghi_chu='Vòng 24 (30/12/2026) : Đại lộ Nguyễn Lương Bằng, đường Ngô Quyền. Do vong24.py ghi ra.',nut=[],bo=[[*LB.at(d,-7),r_] for d,r_ in((119.4,3),(228,4),(265.5,5),(373.4,3),(486,2.5))]+[[*LS_.at(d,7),r_] for d,r_ in((271.6,4),(379,3.5),(483.6,5),(539.6,3))]+[[*NQ.at(167.5,16),5],[*NQ.at(282.6,17),5],[*NQ.at(89,-6.6),3.5]],san=SAN,pho=P),open(G+'/vong24_so_do.json','w'),ensure_ascii=False,separators=(',',':'),default=float)
print({k:[len(p['truc']),p['mat_cat'][0][1:],p['mat_cat'][-1][0]] for k,p in P.items()})
