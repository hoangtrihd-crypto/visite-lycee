#!/usr/bin/env python3
"""vong21.py : ghi vong21_so_do.json (khu Trần Phú, 30/12/2026) : Lý Thường Kiệt + Trần Phú, Ngân Sơn nam, Bùi Thị Cúc, Mạc Thị Bưởi nam, phố bờ hồ, đường trước tổ hợp T&T, Nguyễn Thái Học và các phố nối xuống Bạch Đằng.
d, o : mét dọc trục trong quy_hoach.json (dau TP_, NB_, BC_, MB_, KV_), mét cách trục (+ trái). Chân tường, bó vỉa, cây, cột : dãy ảnh Street View 6/2019, 6/2023, 6/2025 trải ra mặt đất.
Đoán : Trần Phú d 33 → 155 (không có ảnh phố), loài cây, mặt cắt các phố nối (chỉ thấy miệng phố)."""
import json,os,numpy as np
M=39.37; G=os.path.dirname(os.path.abspath(__file__)); QH=json.load(open(G+'/quy_hoach.json'))['pho']
f=lambda T:lambda d:float(np.interp(d,*zip(*T)))
class Truc:
  def __init__(s,dau):
    q=next(q for q in QH if q['dau']==dau); s.C=np.array(q['truc'],float); s.L=np.r_[0,np.cumsum(np.hypot(*np.diff(s.C,axis=0).T))]/M
    s.MT=f([(a/M,b) for a,b in q['mat']['W']]); s.MP=f([(a/M,b) for a,b in q['mat']['E']])
  def P(s,d): return np.array([np.interp(d,s.L,s.C[:,0]),np.interp(d,s.L,s.C[:,1])])
  def at(s,d,o=0):
    a,b=s.P(min(d+4,s.L[-1])),s.P(max(d-4,0)); u=(a-b)/np.hypot(*(a-b)); p=s.P(d)+np.array([-u[1],u[0]])*o*M; return [round(float(p[0]),1),round(float(p[1]),1)]
def pho(t,ten,D0,END,tim,nua,CAY=(),COT=(),vach=((),()),dau=None,cuoi=None,osm=None,gach=('do','do'),nhua='psm',them=(),he=None):
  c=f(tim) if isinstance(tim,list) else tim; h=f(nua) if isinstance(nua,list) else lambda d:nua
  ds=[*np.arange(D0,END-4,8.),END]; truc=[t.at(d,c(d)) for d in ds]; s=0; mc=[]
  for i,(d,p) in enumerate(zip(ds,truc)):
    if i: s+=float(np.hypot(*(np.array(p)-truc[i-1])))/M
    mc.append([round(s,1),round(h(d),2),round(h(d),2),round(max(t.MT(d)-c(d),h(d)+.6),2),round(max(t.MP(d)+c(d),h(d)+.6),2)])
  for p in them:
    s+=float(np.hypot(*(np.array(p)-truc[-1])))/M; truc.append(p); mc.append([round(s,1),*mc[-1][1:]])
  o=lambda d,b,e:c(d)+b*(h(d)+e); cay=[]; do=[]; dd=[]
  for i,(b,d,z,l,*e) in enumerate(CAY):
    q=t.at(d,o(d,b,e[0] if e else .75)); cay.append(dict(loai=l,x=q[0],y=q[1],cao_m=z,tan_m=round(z*(.6+i%4*.06),1),day=2))
  for b,L in COT:
    k=[]
    for x in L:
      d=abs(x); q=t.at(d,o(d,b,.5)); n=np.array(t.at(d,c(d)))-np.array(q); do.append(dict(mau='cot_tron' if x>0 else 'cot_vuong',x=q[0],y=q[1],huong_deg=round(float(np.degrees(np.arctan2(n[1],n[0])))),doan=False)); k.append(len(do)-1)
    dd+=[[a,e,'ha'] for a,e in zip(k,k[1:])]
  V=[dict(loai='tim_dut',mau='trang',rong_m=.12,pts=[t.at(d,c(d)) for d in range(a,b,8)],dut_m=[1.2,3.2]) for a,b in vach[0]]+[dict(loai='sang_duong',mau='trang',pts=[t.at(d,o(d,1,-.2)),t.at(d,o(d,-1,-.2))],rong_m=2.6,dut_m=[.45,.55]) for d in vach[1]]
  r=dict(ten=ten,truc=truc,mat_cat=mc,goc=[],vach=V,do_vat=do,day_dien=dd,cay=cay,dai_phan_cach=[],chac=dict(do=['chân tường','cây'],doan=['loài cây']),gach=list(gach),nhua=nhua,dau=dau or truc[0],cuoi=cuoi or truc[-1])
  if osm: r['osm']=osm
  else: r.update(moi=ten,mau_osm='Phố Tuy An')
  return r
def noi(ten,P,w,he=1.7,cay=(),nhua='bac'):      # phố nối : tim OSM, rộng w, hè hẹp
  s=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(P,float),axis=0).T))]/M
  return dict(ten=ten,truc=P,mat_cat=[[round(float(v),1),w/2,w/2,w/2+he,w/2+he] for v in s],goc=[],vach=[],do_vat=[],day_dien=[],cay=[],dai_phan_cach=[],chac=dict(do=['miệng phố'],doan=['mặt cắt, hai bên']),gach=['xm','xm'],nhua=nhua,moi=ten,mau_osm='Phố Tuy An',dau=P[0],cuoi=P[-1])
TP,NB,BC,MB,KV=(Truc(k+'_') for k in('TP','NB','BC','MB','KV')); S,B,K,X,NON='sấu','bàng','cây tán rậm','xà cừ','cây non'
giua=lambda t,g=0:lambda d:(t.MT(d)-t.MP(d))/2+g
# ---- nút
HV0,TO0,MB0=[-25730,-16750],[-29170,-21074],[-39626,-22543]
cTP=giua(TP); nTP=[(0,3.5),(45,3.7),(150,3.7),(511,3.8)]
cMB=[(112,2),(120,1.9),(150,2.7),(170,3.1),(200,3.6),(212,1.6),(225,-.2),(250,-1.1),(265,-2),(283,-1.1),(300,0),(326,1),(350,.6),(384,0)]
N1,N2=TP.at(226,cTP(226)),TP.at(317,cTP(317)); NM=TP.at(478,cTP(478)); NH=MB.at(222,f(cMB)(222)); NK=MB.at(268,f(cMB)(268))
CTP=[(1,181,9,S),(1,176.5,12,B),(1,197.5,8,S),(1,200.5,8,'xoài'),(1,203.5,7,'nhãn'),(1,212.5,7,B),(1,220.5,8,S),(1,229.5,9,S),(1,313.4,9,S),(1,334,8,S),(1,356,10,S),(1,383.4,11,X),(1,390,12,X),(1,393.6,12,X),(1,403,9,'phượng'),(1,413.4,9,S),(1,451.4,7,NON),(1,474,10,B),(1,478.4,9,B),(1,500.5,10,S),(1,505,10,S),
(-1,36,9,S),(-1,152,8,S),(-1,193,10,B),(-1,198.6,11,S),(-1,203,11,S),(-1,231,9,B),(-1,239.2,8,S),(-1,322.6,9,S),(-1,410,8,'phượng'),(-1,444.4,10,S),(-1,463.6,9,S),(-1,468.6,10,S),(-1,476.4,9,'phượng'),(-1,483,9,S),
(1,58,8,B),(1,96,9,S),(1,122,8,S),(-1,70,8,B),(-1,112,9,S),(-1,134,10,'đa')]
COTP=[-29.6,-62,-95,-128,-158,-196,-236,-263,-290,-311.6,-342,-374,404.6,-429,-451.4,-480]
loc=lambda a,b:([c for c in CTP if a<=c[1]<b],[(-1,[x for x in COTP if a<=abs(x)<b])])
P={}
c1,k1=loc(0,138); P['ly_thuong_kiet']=pho(TP,'Phố Lý Thường Kiệt',14,130,cTP,nTP,c1,k1,([(22,122)],[]),HV0,TO0,osm=['Phố Lý Thường Kiệt',[-29700,-21600,-25500,-16500]])
c2,k2=loc(138,520); k2=[(-1,[x for x in k2[0][1] if abs(x)<300]),(-1,[x for x in k2[0][1] if abs(x)>330])];   # 6/2025 : dây điện ở ngã tư Bùi Thị Cúc đã hạ ngầm
P['tran_phu']=pho(TP,'Phố Trần Phú',147,478,cTP,nTP,c2,k2,([(150,218),(236,306),(326,470)],[221.5,232,388.5]),TO0,NM)
P['ngan_son_nam']=pho(NB,'Phố Ngân Sơn',206,232,giua(NB),2.95,[(1,195.6,10,B),(-1,197,8,B)],[(-1,[-191,-234])],([(206,226)],[]),[round(v) for v in NB.at(200,1.1)],N1,gach=('do','xm'),nhua='bac')
P['bui_thi_cuc']=pho(BC,'Phố Bùi Thị Cúc',9,183,f([(9,1.2),(25,1.5),(45,.9),(67,0),(138,0),(149,1.1),(165,.7),(188,.5)]),[(9,3),(118,3),(132,4),(188,4)],[(1,25,9,S),(1,53.6,9,S),(1,56.8,9,S),(1,78.5,9,S,1.4),(1,144.8,9,'phượng'),(1,151.6,10,S),(1,157,9,S),(1,165,10,S),(-1,14,8,S),(-1,40.8,6,NON),(-1,82,10,S),(-1,110,9,B),(-1,117.5,9,S),(-1,136.4,8,S),(-1,142,9,S),(-1,157.4,7,NON),(-1,166,8,'phượng')],[(1,[-10,-39.6,-70,-104,-138,-160])],([(14,74),(88,178)],[]),MB0,N2,gach=('do','do'),nhua='bac')
CMB=[(1,118,9,B),(1,202.6,8,S),(1,223.8,9,B),(1,242,9,S),(1,254.6,8,S),(1,261.4,9,S),(1,265,9,S),(1,272,10,K),(1,282,10,'xoài'),(1,288.6,9,'xoài'),(1,295,10,'xoài'),(1,298.4,10,'xoài'),(1,323,8,S),(1,343,9,'xoài'),(1,349.4,9,'xoài'),(1,357.6,5,NON),(1,363.6,9,S),(1,382.4,10,S),
(-1,128.2,9,B),(-1,174.2,8,'bàng'),(-1,187,8,S),(-1,208,9,B),(-1,214.8,9,B),(-1,225,8,B),(-1,250.4,9,S),(-1,261.8,8,B)]
CTB=[(-1,[-102.6,-134.6,-174.6,-212,-245]),(1,[-263,-299,339.4])]
P['mac_thi_buoi_nam']=pho(MB,'Phố Mạc Thị Bưởi',124,360,cMB,[(120,3.3),(215,3.3),(240,3.5),(285,4.2),(370,4.4)],CMB,CTB,([(126,214),(230,262),(276,360)],[]),MB0,NM,nhua='cc')
KTK,KPK=f([(8,2),(90,2),(110,3),(194,3.6)]),f([(8,7),(100,7.4),(118,10),(194,10.4)])
CKV=[(-1,5.8,9,S),(-1,28,5,'nhãn'),(-1,50.2,9,S),(-1,62.6,9,'xoài'),(-1,76.6,11,S),(-1,89,9,S),(-1,96.6,9,'xoài'),*[(-1,d,h,l,2.4) for d,h,l in((110.6,7,B),(115.4,8,S),(125.4,11,S),(129,9,S),(135,8,'bằng lăng'),(141,9,S),(146.2,8,S),(152.4,13,S),(163.8,11,S),(174.6,6,'nhãn'),(183,10,'đa'))]]
P['bo_ho']=pho(KV,'Phố bờ hồ Mạc Thị Bưởi',12,190,lambda d:(KTK(d)-KPK(d))/2,lambda d:0,[],[],((),()),NK) if 0 else pho(KV,'Phố bờ hồ Mạc Thị Bưởi',12,190,lambda d:(KTK(d)-KPK(d))/2,[(d,(KTK(d)+KPK(d))/2) for d in range(0,195,6)],CKV,[(1,[-23.6]),(-1,[112,134.4,156,178])],((),()),NK,[-40995,-35044],gach=('xm','do'),nhua='cc',them=[[-41560,-34260]])
P['truoc_tt']=dict(noi('Đường trước tổ hợp T&T',[[-41560,-34260],[-41200,-34000],[-40000,-33300],[-38780,-32560],NM],14,1.2,nhua='cc'),gach=['xm',None])
q=[[-41270,-34330],[-41180,-34260],[-38800,-32960],[-38660,-32940],[-38610,-33070],[-38660,-33130],[-41130,-34430],[-41230,-34420]]
P['truoc_tt']['dai_phan_cach']=[dict(poly=q)]
P['truoc_tt']['cay']=[dict(loai='cây cắt phẳng',x=round(-41120+i*175+k*30),y=round(-34300+i*94-k*52),cao_m=2.6,tan_m=2.2,day=2) for i in range(14) for k in(0,1)]
P['nguyen_thai_hoc']=noi('Phố Nguyễn Thái Học',[[-34126,-19376],[-35040,-21070],[-35900,-22300],BC.at(80,0)],5.6)
P['bui_thi_cuc_dong']=noi('Phố Bùi Thị Cúc (đông)',[N2,[-30600,-28600]],8.2,2.9); P['ngan_son_dong']=noi('Phố Ngân Sơn (đông)',[N1,[-28700,-25450]],5.6)
P['tran_quoc_toan']=noi('Phố Trần Quốc Toản',[TP.at(354,cTP(354)),[-31450,-29780]],5.6); P['tran_thu_do']=noi('Phố Trần Thủ Độ',[TP.at(390.5,cTP(390.5)),[-32300,-30870]],6); P['tran_khanh_du']=noi('Phố Trần Khánh Dư',[TP.at(415,cTP(415)),[-33380,-31670]],5)
# Trương Mỹ từ Mạc Thị Bưởi : vong22.py
q0=lambda k,i:P[k]['truc'][i]
json.dump(dict(ghi_chu='Vòng 21 (30/12/2026) : khu Trần Phú. Do vong21.py ghi ra.',nut=[],bo=[[*HV0,2.2],[*N1,3],[*N2,3],[*NH,3],[*NK,4],[*q0('nguyen_thai_hoc',-1),3],[*q0('tran_quoc_toan',0),3],[*q0('tran_thu_do',0),3],[*q0('tran_khanh_du',0),3],[-34126,-19376,2.5],[-35040,-21070,2.5]],san=[],pho=P),open(G+'/vong21_so_do.json','w'),ensure_ascii=False,separators=(',',':'),default=float)
print({k:[len(p['truc']),p['mat_cat'][0][1:],p['mat_cat'][-1][0]] for k,p in P.items()})
