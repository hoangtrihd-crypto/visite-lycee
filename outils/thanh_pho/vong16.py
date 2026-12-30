#!/usr/bin/env python3
"""vong16.py : ghi vong16_so_do.json (Tam Giang + đầu Nguyễn Hữu Cầu, trục TG, d 22 → 882 m ; Nguyễn Thiện Thuật, trục TH, d 14 → 343 m). Chân tường, bó vỉa, cây, cột : dãy ảnh Street View 6/2025 và 11/2023 trải ra mặt đất, so với ảnh vệ tinh (30/12/2026).
d, o : mét dọc trục, mét cách trục (+ trái). Đoán : loài cây, bó vỉa phía Tam Giang (xe chạy sát, ảnh không nhìn xuống được), hướng và độ dài ngõ."""
import json,os,numpy as np
M=39.37; G=os.path.dirname(os.path.abspath(__file__)); QH=json.load(open(G+'/quy_hoach.json'))['pho']
f=lambda T:lambda d:float(np.interp(d,*zip(*T)))
class Truc:
  def __init__(s,dau):
    q=next(q for q in QH if q['dau']==dau); s.C=np.array(q['truc'],float); s.L=np.r_[0,np.cumsum(np.hypot(*np.diff(s.C,axis=0).T))]/M
    s.MT=f([(a/M,b) for a,b in q['mat']['W']]); s.MP=f([(a/M,b) for a,b in q['mat']['E']])
  def P(s,d): return np.array([np.interp(d,s.L,s.C[:,0]),np.interp(d,s.L,s.C[:,1])])
  def at(s,d,o=0):
    a,b=s.P(min(d+5,s.L[-1])),s.P(max(d-5,0)); u=(a-b)/np.hypot(*(a-b)); p=s.P(d)+np.array([-u[1],u[0]])*o*M; return [round(float(p[0]),1),round(float(p[1]),1)]
DN,DC,DT,CX,CY=477.5,520.3,815.9,35000,-25971.4     # Nguyễn Thiện Thuật, Cầu Cốn, Trần Thánh Tông ; chỗ nối lại đường OSM
def pho(t,ten,D0,END,KT,KP,CAY,den,cot,vach_,osm,dau,cuoi,vung,nha_t=True):
  tim=lambda d:(KT(d)-KP(d))/2; ds=[*np.arange(D0,END,9.),END]; truc=[t.at(d,tim(d)) for d in ds]; s=0; mc=[]
  for i,(d,p) in enumerate(zip(ds,truc)):
    if i: s+=float(np.hypot(*(np.array(p)-truc[i-1])))/M
    mc.append([round(s,1),round(KT(d)-tim(d),2),round(KP(d)+tim(d),2),round(max(t.MT(d),KT(d)+.6)-tim(d),2),round(max(t.MP(d),KP(d)+.6)+tim(d),2)])
  cay=[]; do=[]
  for i,(b,d,h,l) in enumerate(CAY):
    q=t.at(d,KT(d)+.75 if b>0 else -(KP(d)+.75)); cay.append(dict(loai=l,x=q[0],y=q[1],cao_m=h,tan_m=round(h*(.58+i%4*.06),1),day=2))
  def dat(mau,d,b,cach=.5,doan=False):
    o=KT(d)+cach if b>0 else -KP(d)-cach; q=t.at(d,o); n=np.array(t.at(d,0))-np.array(q); do.append(dict(mau=mau,x=q[0],y=q[1],huong_deg=round(float(np.degrees(np.arctan2(n[1],n[0])))),doan=doan)); return len(do)-1
  for m,d,b in den: dat(m,d,b,.55)
  dd=[]
  for b,L in cot:
    c=[dat('cot_tron' if abs(x)==x else 'cot_vuong',abs(x),b) for x in L]; dd+=[[a,e,'ha'] for a,e in zip(c,c[1:])]
  vach=[dict(loai='tim_dut',mau='trang',rong_m=.12,pts=[t.at(d,tim(d)) for d in range(a,b,8)],dut_m=[1.2,3.2]) for a,b in vach_[0]]
  for d in vach_[1]: vach.append(dict(loai='sang_duong',mau='trang',pts=[t.at(d,KT(d)-.2),t.at(d,-KP(d)+.2)],rong_m=2.6,dut_m=[.45,.55]))
  return dict(ten=ten,truc=truc,mat_cat=mc,goc=[],vach=vach,do_vat=do,day_dien=dd,cay=cay,vung=vung,dai_phan_cach=[],chac=dict(do=['chân tường','cây'],doan=['loài cây','bó vỉa Tam Giang']),gach=['xam','xam'],nhua='bac',dau=dau,cuoi=cuoi,osm=osm),tim
TG,TH=Truc('TG_'),Truc('TH_'); S,B_,K,X='sấu','bàng','cây tán rậm','xà cừ'
KT=f([(22,4.6),(45,4),(60,3.8),(900,3.8)]); KP=f([(22,5.6),(34,4.2),(45,3.8),(640,3.8),(655,4),(720,4.2),(780,4.3),(806,4.4),(845,3.8),(900,3.8)])
CT=[(1,38,8,S),(1,73,9,B_),(1,79,10,K),(1,87.5,10,K),(1,94,11,S),(1,97.8,7,'cây non'),(1,119,11,X),(1,125.5,9,'phượng'),(1,137,10,'phượng'),(1,150,10,'phượng'),(1,154.5,11,S),(1,160.5,11,S),(1,181,9,'phượng'),(1,189.5,9,'phượng'),(1,216,8,S),(1,233,9,S),(1,248,11,B_),(1,257.5,9,'phượng'),(1,261.8,13,B_),(1,284.2,12,X),(1,308.5,10,S),(1,313.5,11,S),(1,319.5,11,S),(1,337,12,X),(1,346,10,S),(1,353,10,S),(1,375.8,10,B_),(1,381.8,11,S),(1,395.5,11,S),(1,402,10,S),(1,427,9,'phượng'),(1,458.8,11,S),(1,464.2,9,S),
(1,501,10,S),(1,506,10,B_),(1,519.5,11,B_),(1,525.5,11,B_),(1,546,9,K),(1,555,10,K),(1,558.5,10,'bằng lăng'),(1,569,10,S),(1,577.6,12,X),(1,586,6,'cây non'),(1,592.8,9,S),(1,614.5,12,X),(1,617,12,S),(1,630.5,11,S),(1,648.5,7,'cây non'),(1,680,10,'nhãn'),(1,687.8,12,'xà cừ'),(1,696,10,S),(1,702.5,10,B_),(1,710,11,S),(1,761.4,12,S),(1,774,11,'phượng'),(1,791.5,11,'xoài'),(1,804.5,11,B_),(1,851,13,'cây trơ cành'),(1,863,11,B_),(1,868,9,K),
(-1,29,9,B_),(-1,26,8,S),(-1,53.2,9,S),(-1,62,10,S),(-1,75,8,B_),(-1,86.5,9,S),(-1,93.2,10,B_),(-1,105.5,11,S),(-1,111,11,S),(-1,117,11,S),(-1,122.4,10,B_),(-1,135.2,11,S),(-1,144.2,10,'phượng'),(-1,169,11,S),(-1,186,10,S),(-1,181.4,10,S),(-1,204.5,10,S),(-1,209.2,10,S),(-1,219,11,X),(-1,223,8,'cây tán rậm'),(-1,261,9,K),(-1,266,11,X),(-1,301.5,10,S),(-1,324.5,10,B_),(-1,328,10,B_),(-1,365.5,12,S),(-1,386,9,S),(-1,389.5,10,S),(-1,392.2,9,S),(-1,407,8,S),(-1,428,9,S),(-1,439.4,10,S),(-1,456.6,11,S),(-1,463.8,11,S),(-1,474,11,K),
(-1,496.3,7,K),(-1,503,10,'phượng'),(-1,508,9,'phượng'),(-1,524.5,8,K),(-1,544,10,B_),(-1,553,8,'bằng lăng'),(-1,579,10,K),(-1,598.8,10,'liễu'),(-1,606,9,'phượng'),(-1,619,11,B_),(-1,630,10,K),(-1,636,10,K),(-1,641,11,K),(-1,645.8,10,K),(-1,658,8,K),(-1,663,8,K),(-1,670.6,8,K),(-1,679,8,K),(-1,707,7,K),(-1,715,7,K),(-1,723,7,K),(-1,733.2,6,'cau'),(-1,738,6,'cau'),(-1,744.2,6,'cau'),(-1,756.8,6,'cau'),(-1,761,6,'cau'),(-1,766,6,'cau'),(-1,784,5,'nhãn'),(-1,789,6,K),(-1,793,6,K),(-1,797,6,K),(-1,812,15,'đa'),(-1,820,12,'đa'),(-1,833,11,B_),(-1,845,10,B_),(-1,858,11,B_),(-1,867.5,11,'bằng lăng')]
DEN=[('den_kem',d,1) for d in(107.3,)]+[('den_kem',d,-1) for d in(661,708.5,742)]
CTG=[(1,[73,110,150,186,222,257,296,326.4,352.5,408,430,466,491,526,554.5,585,620,630.8,657,694.6,725,744.4,773,800]),(-1,[47,71,125,160,199,232,266,298,324,351.8,409.5,449.6,487,528,562,594,632.5])]
loc=lambda a,b:([c for c in CT if a<=c[1]<b],[c for c in DEN if a<=c[1]<b],[(k,[d for d in L if a<=d<b]) for k,L in CTG])
tim1=lambda d:(KT(d)-KP(d))/2; NUT=TG.at(DN,tim1(DN)); NC=TG.at(DC,tim1(DC)); NTT=TG.at(DT,tim1(DT))
P1,_=pho(TG,'Phố Tam Giang',22,DN,KT,KP,*loc(0,DN),([(28,470)],[24.5]),['Phố Tam Giang',[2300,-24100,19470,-16700]],[2474,-16749],NUT,520)
P3,_=pho(TG,'Phố Nguyễn Hữu Cầu',DN,882,KT,KP,*loc(DN,999),([(484,508),(530,806),(846,880)],[509.5,528,807,843]),['Phố Nguyễn Hữu Cầu',[19450,-27400,CX,-24000]],NUT,[CX,CY],520)
KT2=f([(14,4.4),(300,4.4),(343,4)]); KP2=f([(14,3.9),(100,3.7),(145,4),(205,4.1),(235,3.8),(300,3.4),(343,3.2)])
CN=[(1,23.5,9,S),(1,39,9,S),(1,57.6,9,'nhãn'),(1,74.5,10,S),(1,78,9,S),(1,90.4,9,S),(1,97.5,6,'liễu'),(1,124.5,10,'nhãn'),(1,151,14,K),(1,159.3,9,B_),(1,178,9,B_),(1,189,11,S),(1,203,11,'nhãn'),(1,217,10,'nhãn'),(1,231.8,10,'nhãn'),(1,247.4,11,S),(1,270,10,'nhãn'),(1,277.5,11,S),(1,287,12,S),(1,297.6,10,'nhãn'),(1,311,10,K),(1,313.4,10,K),(1,325.5,10,K),
(-1,22.6,9,'xoài'),(-1,56.5,10,'phượng'),(-1,91,10,'phượng'),(-1,109.7,8,'bàng'),(-1,120.5,10,'phượng'),(-1,127,11,'phượng'),(-1,140.8,12,'phượng'),(-1,161.5,10,S),(-1,170.3,9,'xoài'),(-1,181,10,S),(-1,186.5,10,'phượng'),(-1,196.8,11,'phượng'),(-1,208.4,9,'xoài'),(-1,202,8,'xoài'),(-1,224.4,9,'xoài'),(-1,233.8,8,'xoài'),(-1,251.6,8,'xoài'),(-1,262,7,'cây non'),(-1,293.8,9,'xoài'),(-1,317.4,10,'phượng'),(-1,330.6,12,'phượng')]
P2,tim2=pho(TH,'Phố Nguyễn Thiện Thuật',14,343,KT2,KP2,CN,[],[(-1,[49.4,83.6,117,150,184,218,250,271.4,302,336])],([(20,338)],[13,200]),['Phố Nguyễn Thiện Thuật',[16600,-24200,19900,-10400]],[16831,-10611],NUT,420)
KD={e['ma']:e['p'] for e in json.load(open(G+'/../../v37/tp/khoi_do.json'))['da'] if e.get('ma','')[:3] in('TG_','TH_')}
def khe(t,d,b,dau,ph):      # khe giữa hai nhà hai bên miệng ngõ (theo khối đã dựng) : hai điểm giữa khe (cửa, sau), bề rộng m
  R=[r for q in QH if q['dau']==dau for r in q['nha'][ph]]; o=(t.MT(d) if b>0 else -t.MP(d))
  A=max((r for r in R if r['b']/M<=d+.6),key=lambda r:r['b']); B=min((r for r in R if r['a']/M>=d-.6),key=lambda r:r['a']); q=np.array(t.at(d,o)); s=np.array(t.at(d,o+b*10))
  if A['ma'] not in KD or B['ma'] not in KD: return None
  g=lambda P,z:min((np.array(e[:2]) for e in P),key=lambda e:float(np.hypot(*(e-z))))
  a0,b0,a1,b1=g(KD[A['ma']],q),g(KD[B['ma']],q),g(KD[A['ma']],s),g(KD[B['ma']],s); u=(a1-a0)/(np.hypot(*(a1-a0))+1e-6)+(b1-b0)/(np.hypot(*(b1-b0))+1e-6); u/=np.hypot(*u)
  return (a0+b0)/2,u,float(abs((b0-a0)[0]*u[1]-(b0-a0)[1]*u[0]))/M,A['ma'],B['ma']
def ngo(ten,t,K_,tim,d,b,w,l,he=None):
  k=khe(t,d,b,'TG_' if t is TG else 'TH_','W' if b>0 else 'E'); T_=[t.at(d,tim(d)),t.at(d,K_(d)*b+b*4),t.at(d,K_(d)*b+b*12),t.at(d,K_(d)*b+b*l)]
  if k and k[2]<9:
    c,u,r,*m=k; T_=[t.at(d,tim(d)),*([round(float(v),1) for v in c+u*M*z] for z in((-1.2,4,12,l-6) if l>12 else (-1.2,2,4,l-6)))]; w=max(1,min(w,r-.6)); print(ten,m,'khe',round(r,2),'→ ngõ',round(w,2))
  L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(T_),axis=0).T))]/M; h=(.1 if w<6 else 1.6) if he is None else he
  return dict(ten=ten,truc=T_,mat_cat=[[round(float(v),1),w/2,w/2,w/2+h,w/2+h] for v in L],goc=[],vach=[],do_vat=[],day_dien=[],cay=[],dai_phan_cach=[],chac=dict(do=['miệng ngõ'],doan=['hướng, độ dài']),gach=[None,None] if h<1 else ['xam','xam'],nhua='bac',moi=ten,mau_osm='Phố Nguyễn Hữu Cầu',dau=T_[0],cuoi=T_[-1])
NGO=[(72,1,2.6,45),(222,1,1.8,30),(258.2,1,6.4,55),(294.2,1,1.5,40),(351.2,1,3,40),(91.8,-1,2,36),(560.7,1,1.4,30),(590.3,1,1.2,30),(637.1,1,1.8,35),(745.3,1,3,50),(781,1,6,40)]
P_=dict(tam_giang=P1,nguyen_huu_cau=P3,nguyen_thien_thuat=P2,**{f'tam_giang_ngo_{i}':ngo(f'Ngõ Tam Giang {i}',TG,KT if b>0 else KP,tim1,d,b,w,l) for i,(d,b,w,l) in enumerate(NGO,1)},ngo_thien_thuat=ngo('Ngõ Nguyễn Thiện Thuật',TH,KP2,tim2,273.1,-1,1.6,12))
json.dump(dict(ghi_chu='Vòng 16 (30/12/2026) : Tam Giang, đầu Nguyễn Hữu Cầu, Nguyễn Thiện Thuật. Do vong16.py ghi ra.',nut=[[[19460,-24057],NUT],[[21018,-24776],NC],[[21174,-26932],[21020,-26970]],[[32147,-26523],NTT]],bo=[[*TG.at(d,tim1(d)),4 if w<6 else 5.5] for d,b,w,l in NGO]+[[*TH.at(273.1,tim2(273.1)),4]],san=[],pho=P_),open(G+'/vong16_so_do.json','w'),ensure_ascii=False,separators=(',',':'),default=float)
print(len(P1['truc']),P1['mat_cat'][0],P1['mat_cat'][-1],P2['mat_cat'][0])
