#!/usr/bin/env python3
"""vong13.py : ghi vong13_so_do.json (Thanh Niên nam qua Trung tâm Văn hóa Xứ Đông, Tôn Đức Thắng đông, đường quanh quảng trường, Trần Hưng Đạo đông tới cầu Phú Lương cũ).
Số đo : dải ảnh vệ tinh nắn thẳng theo từng trục + Street View (29/12/2026). d : mét dọc trục, o : mét cách trục (+ trái theo chiều đi). Đoán : loài và cao cây, vị trí đèn trên hè."""
import json,math,os,numpy as np
M=39.37; G=os.path.dirname(os.path.abspath(__file__)); f=lambda x,T:float(np.interp(x,[t[0] for t in T],[t[1] for t in T])); r=lambda i,k:((i*37+k*17+i*i*3)%23)/22
class Truc:
  def __init__(s,P,tron=14): s.P=np.array(P,float); s.L=np.r_[0,np.cumsum(np.hypot(*np.diff(s.P,axis=0).T))]/M; s.t=tron
  def tho(s,d):
    i=min(max(int(np.searchsorted(s.L,d))-1,0),len(s.P)-2); w=(s.P[i+1]-s.P[i])/np.hypot(*(s.P[i+1]-s.P[i])); return s.P[i]+w*(d-s.L[i])*M
  def __call__(s,d,o=0):      # hướng lấy trơn quanh điểm, để hai mép không gãy
    a,b=s.tho(d-s.t),s.tho(d+s.t); u=(b-a)/np.hypot(*(b-a)); p=s.tho(d)+np.array([-u[1],u[0]])*o*M; return [round(float(p[0]),1),round(float(p[1]),1)]
  def goc(s,d): a,b=s.tho(d-5),s.tho(d+5); return math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
def pho(ten,X,d0,d1,GIUA,TRAI,PHAI,HE,b=10,**k):
  """HE = [hè trái, hè phải] (m) ; trục mới = giữa dải phân cách"""
  D=[*np.arange(d0,d1-b/2,b),d1]; T=[X(d,f(d,GIUA)) for d in D]; s=0; mc=[]
  for i,d in enumerate(D):
    if i: s+=math.dist(T[i],T[i-1])/M
    a,c=f(d,TRAI)-f(d,GIUA),f(d,GIUA)-f(d,PHAI); mc.append([round(s,1),round(a,2),round(c,2),round(a+f(d,HE[0]),2),round(c+f(d,HE[1]),2)])
  return dict(ten=ten,truc=T,mat_cat=mc,goc=[],do_vat=[],day_dien=[],gach=['xam','xam'],nhua='qtb',**k)
def dai(X,a,b,GIUA,w,b0=6):      # dải phân cách hai đầu tròn
  D=np.linspace(a+w,b-w,max(2,int((b-a)/b0)+1)); g=lambda d,o:X(d,f(d,GIUA)+o)
  cung=lambda d,k:[g(d+k*w*math.sin(q),k*w*math.cos(q)) for q in np.linspace(0,math.pi,7)[1:-1]]
  return [g(d,w) for d in D]+cung(b-w,1)+[g(d,-w) for d in D[::-1]]+cung(a+w,-1)
qua=lambda X,d,a,b,rong=2.6:dict(loai='sang_duong',mau='trang',pts=[X(d,a),X(d,b)],rong_m=rong,dut_m=[.45,.55])
def lan(X,a,b,O,loai='tim_dut',mau='trang',dut=(1.5,3)): 
  v=dict(loai=loai,mau=mau,rong_m=.13,pts=[X(d,O(d)) for d in np.linspace(a,b,max(2,int((b-a)/8)+1))]); return dict(v,dut_m=list(dut)) if loai=='tim_dut' else v
cay=lambda X,d,o,l,h,t,n=2:dict(loai=l,x=X(d,o)[0],y=X(d,o)[1],cao_m=round(h,1),tan_m=round(t,1),day=n)
den=lambda X,d,o,k,g,doan=True:dict(mau=k,x=X(d,o)[0],y=X(d,o)[1],huong_deg=round(X.goc(d)+g),doan=doan)
# ---- Thanh Niên nam : đi từ bắc xuống nam, trái = đông
N=Truc([[2220,-19000],[2220,-23000],[2330,-25350]]); T=Truc([[2330,-25350],[1650,-27200],[-2850,-39600],[-4900,-45200]])
gN,tN,pN=[(0,-1),(200,-1)],[(0,10),(200,10)],[(0,-13.5),(200,-13.5)]
gT=[(0,0),(20,4),(45,8.5),(100,7.6),(150,6.5),(185,5.4),(245,3.7),(295,2.6),(355,1.2),(400,0),(450,-.6),(487,-1.2),(520,-1.8),(585,-3.3),(620,-3.3),(640,-2)]
tT=[(0,11),(20,15),(45,19),(100,18.5),(150,17.5),(185,16.5),(245,15),(295,14),(355,12.5),(400,11.5),(450,10.7),(487,9.8),(520,9),(585,7.5),(640,7)]
pT=[(0,-13),(20,-11),(45,-10),(100,-11),(150,-13),(185,-13.7),(245,-15),(295,-16.3),(355,-17.3),(400,-17.5),(450,-18),(520,-18),(585,-16.5),(620,-12),(640,-10.5)]
DN=[(22,95),(112,145)]; DT=[(41,135),(190,299),(403,454),(518,586)]
def bui(X,D,g): return [cay(X,d,f(d,g)+(r(i,2)-.5)*.3,'bụi hình cầu' if i%5 else 'cau bụi',1.1+r(i,3)*.5 if i%5 else 3+r(i,1),1.15+r(i,4)*.5 if i%5 else 1.8) for a,b in D for i,d in enumerate(np.arange(a+3,b-2.5,5.5))]
LOAI=['sấu','bằng lăng','bàng','hoa sữa','sấu','phượng','xoài','xà cừ']
def hang(X,a,b,o,buoc,kk,bo=()): return [cay(X,d+(r(i,kk)-.5)*2.4,o(d)+(r(i,kk+1)-.5)*.5,LOAI[int(r(i,kk+2)*7.99)],4.6+r(i,kk+3)*4.2,3.4+r(i,kk+4)*3.6) for i,d in enumerate(np.arange(a,b,buoc)) if r(i,kk+5)>.16 and not any(u<d<v for u,v in bo)]
tnb=pho('Đường Thanh Niên',N,16,162,gN,tN,pN,[[(0,4)],[(0,4)]],lan=['Đường Thanh Niên',-25500,-19700,1000,3000],
  vach=[qua(N,25,9.8,-13.3),qua(N,95+2,9.8,-13.3),qua(N,110,9.8,-13.3),*(lan(N,a,b,lambda d,o=o:o) for a,b in((30,92),(114,142)) for o in(4.4,-5.1,-9.2))],
  dai_phan_cach=[dict(poly=dai(N,a,b,gN,1.1),loai='dải phân cách',rao=True,mui=True) for a,b in DN],cay=bui(N,DN,gN)+hang(N,20,160,lambda d:11.4,8,1,((97,112),))+hang(N,20,160,lambda d:-15,8,2,((97,112),)),chac=dict(do=['bó vỉa, dải giữa, vạch : vệ tinh'],doan=['cây']))
tnb['do_vat']=[den(N,d,11,'den_xanh_can',90) for d in(38,72,130)]+[den(N,d,-14.3,'den_xanh_can',-90) for d in(38,72,130)]
tnn=pho('Đường Thanh Niên',T,4,640,gT,tT,pT,[[(0,4),(60,5),(390,5),(400,3.5),(640,3.5)],[(0,4),(640,4)]],lan=['Đường Thanh Niên',-48900,-25200,-7000,3000],
  vach=[*(qua(T,d,f(d,tT)-.2,f(d,pT)+.2) for d in(38,132.5,188.5,301,400,454,516.5,589,613)),
        *(lan(T,a,b,lambda d,k=k:f(d,gT)+k) for a,b in((46,132),(192,297),(306,396),(406,452),(522,584)) for k in(5.2,-4.6,-8.2,-11.8)),*(lan(T,a,b,lambda d,k=k:f(d,gT)+k,'mep') for a,b in((140,184),(304,397),(461,511)) for k in(.12,-.12))],
  dai_phan_cach=[dict(poly=dai(T,a,b,gT,1.4),loai='dải phân cách',rao=True,mui=True) for a,b in DT],
  cay=bui(T,DT,gT)+hang(T,10,636,lambda d:f(d,tT)+1.3,7.6,3,((128,142),(183,192),(296,306),(395,404),(446,461),(512,524),(584,592),(608,617)))+hang(T,30,182,lambda d:f(d,pT)-1.4,7.8,4,((128,142),))+hang(T,350,470,lambda d:f(d,pT)-1.5,9,5,((395,404),(446,461))),chac=dict(do=['bó vỉa, dải giữa, vạch qua đường : vệ tinh, đo cách 30 - 60 m'],doan=['loài cây','đèn trên hè']))
tnn['do_vat']=[den(T,356,f(356,gT),'den_xanh_doi_tron',90,False),den(T,487,f(487,gT),'den_xanh_doi_tron',90,False)]+[den(T,d,f(d,tT)+.7,'den_xanh_can',90) for d in range(60,640,36)]+[den(T,d,f(d,pT)-.7,'den_xanh_can',-90) for d in[*range(60,190,36),*range(352,480,36),560,596]]
# ---- Tôn Đức Thắng đông : đi từ tây sang đông, trái = bắc
D=Truc([[-20300,-35950],[-12300,-39680],[-4400,-43350]]); gD=[(0,.5),(440,.5)]; DD=[(27,204.5),(243,338),(354,428)]
tdt=pho('Đường Tôn Đức Thắng',D,20,424,gD,[(0,18)],[(0,-17)],[[(0,4.5)],[(0,3.6)]],lan=['Đường Tôn Đức Thắng',-44500,-35000,-20500,-4900],
  vach=[*(qua(D,d,17.8,-16.8) for d in(24,208.5,239.5)),*(lan(D,a,b,lambda d,k=k:k) for a,b in((30,202),(246,336),(357,420)) for k in(9.8,13.9,-8.9,-13)),*(lan(D,a,b,lambda d,k=k:k,'mep') for a,b in((30,202),(246,336)) for k in(6.3,-5.3))],
  dai_phan_cach=[dict(poly=dai(D,a,b,gD,5.4),loai='đảo cỏ có cây',do=True) for a,b in DD],
  cay=[cay(D,d+(r(i,j)-.5)*2,o+(r(i,j+2)-.5)*.6,['sấu','bằng lăng','sấu','hoa sữa'][int(r(i,j+4)*3.99)],4.4+r(i,j+1)*2.6,3+r(i,j+3)*2.2) for a,b in DD for j,o in((1,3.7),(6,-2.7)) for i,d in enumerate(np.arange(a+7,b-6,8))]
     +[cay(D,d,.5+(r(i,9)-.5)*1.4,['cau vua','bụi hình cầu','bụi hình cầu','cau bụi'][i%4],[6,1.3,1.1,3.2][i%4]+r(i,8)*.6,[3.4,1.8,1.5,2.2][i%4]) for a,b in DD for i,d in enumerate(np.arange(a+6,b-5,6.3))]
     +hang(D,24,424,lambda d:20.2,8.2,7,((200,214),(333,356)))+hang(D,24,424,lambda d:-18.8,8,8,((200,214),)),chac=dict(do=['bó vỉa, đảo, vạch qua đường : vệ tinh'],doan=['loài cây','đèn']))
tdt['do_vat']=[den(D,d,18.8,'den_xanh_can',90) for d in range(40,424,38)]+[den(D,d+16,-17.8,'den_xanh_can',-90) for d in range(40,404,38)]
# ---- quanh quảng trường : khung c, u, v của tòa nhà (m) ; lòng đường mở
C0=np.array([-7718,-38358.]); a_=math.radians(-21.1); U=np.array([math.cos(a_),math.sin(a_)]); W=np.array([-U[1],U[0]])
Q=lambda s,t:[round(float(v),1) for v in C0+(U*s+W*t)*M]
def cung(s,t,R,g0,g1,n=6): return [Q(s+R*math.cos(math.radians(g)),t+R*math.sin(math.radians(g))) for g in np.linspace(g0,g1,n)]
SAN=[ # đường bắc, bãi đỗ phía đông, đường nam, đường tây ; mép đông ăn vào lòng đường Thanh Niên
 [Q(-58.5,200),Q(101,200),*cung(101,206,6,-90,0),Q(112,212),Q(112,186),*cung(104.8,189.5,2.8,0,180),Q(102,154),*cung(104.8,154,2.8,180,360),Q(112,154),Q(112,100),*cung(105,99.5,2.6,0,180),Q(102.4,64.5),*cung(105,64.5,2.6,180,360),Q(112,64),Q(112,58),Q(91.5,58),Q(91.5,189.5),*cung(87,189.5,4.5,0,90),*cung(-46.4,189,5,90,180),Q(-51.4,58),Q(-58.5,58)],
 [Q(-58.5,54),Q(-58.5,64.5),*cung(-46.4,68,5,180,270),*cung(87,67.5,4.5,-90,0),Q(112,68),Q(112,44),*cung(101,46,8,0,90)],
 # lối vào vườn từ Tôn Đức Thắng
 [D(417,18),D(417,-17),D(441,-22),D(441,24)],
 [Q(47,-52),Q(57,-52),Q(57.5,-58),Q(60,-62),Q(62,-66),Q(42,-66),Q(44,-62),Q(46.5,-58)]]
# ---- Trần Hưng Đạo đông : đi từ tây sang đông, trái = bắc
H=Truc([[43000,5700],[45000,6500],[50000,9150],[52500,10100],[54000,10250],[56500,10050],[61000,9150],[62500,8300],[64300,6600]],9)
gH=[(45,7),(62,9),(100,11.5),(150,13.2),(197,12.2),(204,12.6)]
thd1=pho('Đại lộ Trần Hưng Đạo',H,52,204,gH,[(0,21),(62,21),(100,22),(150,22.5),(204,21.5)],[(0,-1),(62,1),(80,3),(100,3.5),(204,3.6)],[[(0,3.4)],[(0,4)]],b=8,lan=['Đại lộ Trần Hưng Đạo',5800,10100,44300,50781],
  vach=[qua(H,58.5,20.5,.8),*(lan(H,72,196,lambda d,k=k:f(d,gH)+k) for k in(5,-4.6))],
  dai_phan_cach=[dict(poly=dai(H,71,197,gH,.9),loai='dải phân cách',rao=True,mui=True),dict(poly=[H(d,o) for d,o in((54,9.5),(55.2,13.6),(57,14.4),(67.5,10.7),(68,9.6),(67,8.8),(56,7.6))],loai='đảo cỏ',do=True)],
  cay=[cay(H,d,f(d,gH),'bụi hình cầu',1.2,1.1+r(i,1)*.3) for i,d in enumerate(np.arange(75,195,4.2))]+hang(H,64,204,lambda d:f(d,[(62,-1),(80,1.6),(204,2.2)]),7.5,9)+hang(H,64,200,lambda d:23.6,11,10),chac=dict(do=['bó vỉa, dải giữa : vệ tinh'],doan=['cây']))
thd1['do_vat']=[den(H,d,f(d,gH),'den_xanh_doi',90,False) for d in(84,114,144,174)]
gK=[(204,12.9),(210,13),(230,10),(250,7.8),(290,3),(320,1.5),(350,.2),(400,-.8),(450,-1),(480,-1),(500,0),(520,1.5),(560,0),(592,0)]; k_=lambda k:[(d,v+k) for d,v in gK]
thd2=pho('Đại lộ Trần Hưng Đạo',H,204,592,gK,[(204,20.5),(212,18.6),(222,16),*k_(4.3)[2:]],[(204,3.9),(212,6.5),(222,6.6),*k_(-4.3)[2:]],[[(204,3.4),(235,1.6),(592,1.4)],[(204,4),(592,4.4)]],b=8,osm=['Đại lộ Trần Hưng Đạo',[50790,4000,66000,11500]],
  vach=[lan(H,232,590,lambda d:f(d,gK),mau='vang',dut=(2,3)),qua(H,226,17,6)],dai_phan_cach=[],
  cay=hang(H,236,588,lambda d:f(d,gK)-5.7,7.4,11)+[cay(H,d+r(i,5)*3,f(d,gK)+7.4+r(i,6)*1.8,['tán rậm','xoài','nhãn','bàng','tre'][int(r(i,7)*3.99)],3.6+r(i,8)*3.4,3.2+r(i,9)*2.6) for i,d in enumerate(np.arange(262,484,6.6)) if r(i,10)>.3],chac=dict(do=['tim, bề rộng : vệ tinh, Street View 2019'],doan=['cây bụi phía đường sắt']))
thd2['do_vat']=[den(H,d,f(d,gK)+5,'den_xanh_can',90,False) for d in range(240,590,32) if not 480<d<552]; thd2['nhua']='bac'; thd2['dau']=thd1['truc'][-1]; thd2['cuoi']=thd2['truc'][-1]
# bùng binh (43800, 6500) : đảo hoa r 12, lòng đường r 24, năm nhánh
B=np.array([43710,6610.]); vong=lambda R,n=48:[[round(float(B[0]+R*M*math.cos(q)),1),round(float(B[1]+R*M*math.sin(q)),1)] for q in np.linspace(0,2*math.pi,n,endpoint=False)]
def nhanh(P,Q_,w): P,Q_=np.array(P,float),np.array(Q_,float); u=(Q_-P)/np.hypot(*(Q_-P)); n=np.array([-u[1],u[0]])*w/2*M; return [[round(float(v),1) for v in p] for p in(P+n,Q_+n,Q_-n,P-n)]
SAN+=[vong(25.5),[[44082.6,6288.5],[42990,5120],[42240,5620],[43337.4,6931.5]],nhanh(B,H(64,11),20.6),[H(199,8),H(199,21.6),H(206,20.4),H(216,17.4),H(216,8)]]
thd1['dai_phan_cach'].append(dict(poly=vong(12,36),loai='đảo hoa giữa bùng binh',do=True))
# đảo phía tây bùng binh : vẽ ở vong17.py
# ---- ngõ bê tông phía bắc đường sắt, chui gầm cầu ; đường ven sông bờ đông
def ngo(ten,P,w,nhua='bac',gach=(None,None),mau='Phố Nguyễn Hữu Cầu',he=.1):
  L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(P,float),axis=0).T))]/M; return dict(ten=ten,truc=P,mat_cat=[[round(float(l),1),w/2,w/2,w/2+he,w/2+he] for l in L],goc=[],vach=[],do_vat=[],day_dien=[],cay=[],dai_phan_cach=[],chac=dict(do=['tim : vệ tinh'],doan=[]),gach=list(gach),nhua=nhua,moi=ten,mau_osm=mau,dau=P[0],cuoi=P[-1])
NGO=[[59700,12247],[59746,11426],[59914,10411],[60270,10302],[60649,10222],[61045,10166],[61800,10011],[62194,9920],[62583,9818],[63002,9737],[63381,9639],[63772,9556],[64182,9496],[64592,9450],[64981,9385]]
NG2=[[59050,13500],[59080,12000],[59150,11000],[59350,10620],[59880,10500]]
TL1=[[85064,5506],[86280,5390],[87960,5250],[89360,5290],[91040,5600],[92860,6230],[94400,6900],[95800,7670],[96750,8370],[97641,9212]]
TL2=[[85064,5506],[85180,4950],[85150,4380],[85050,3400],[84770,2420],[84460,1580],[84280,1091]]
def tl(P,w,hop): q=ngo('Phố Tân Lập',P,w,'bac'); q.pop('moi'); q.pop('mau_osm'); return dict(q,osm=['Phố Tân Lập',hop])
tnb['vung']=900; tnn['vung']=6600; tdt['vung']=1000; thd1['vung']=1400; thd2['vung']=500
json.dump(dict(ghi_chu='Vòng 13 (29/12/2026) : Thanh Niên nam, Tôn Đức Thắng đông, quảng trường và Trung tâm Văn hóa Xứ Đông, Trần Hưng Đạo đông tới cầu Phú Lương cũ. Do vong13.py ghi ra.',
  nut=[[[50782,9928],[50632,9875],'Phố Nguyễn Hữu Cầu'],[[50782,9928],thd1['truc'][-1]],[[84397,1091],[84280,1091]]],bo=[[*Q(108,-66),9],[*Q(108,-98),9],[*T(166,f(166,tT)),4],[*T(328,f(328,tT)),4],[50470,9560,5],[50800,9640,5],[*Q(44,-62),4],[*Q(60,-62),4]],san=SAN,
  pho=dict(thanh_nien_chuong_duong=tnb,thanh_nien_nam=tnn,ton_duc_thang_dong=tdt,tran_hung_dao_dong_doi=thd1,tran_hung_dao_dong=thd2,ngo_ven_duong_sat=ngo('Ngõ ven đường sắt cầu Phú Lương',NGO,3.5),ngo_ke_ao=ngo('Ngõ bờ ao Phú Lương',NG2,4.6),tan_lap_dong=tl(TL1,9,[85063,5200,98000,9300]),tan_lap_gam_cau=tl(TL2,6.6,[84000,1000,85300,5507]))),open(G+'/vong13_so_do.json','w'),ensure_ascii=False,separators=(',',':'),default=float)
print(tnn['truc'][-1],tdt['truc'][-1],thd1['truc'][-1],thd2['truc'][-1],Q(108,0),T(464,-17))
