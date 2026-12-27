"""Bảng cây thật của từng phố, đọc trên ảnh khảo sát 25/12/2026 (Street View 6/2025 ; ảnh 360° của người dùng 2022 - 2024).
python3 cay_pho.py <v37/tp/> <thư mục bảng>  →  tp/cay_pho.json (via.py đọc), bang_cay.csv, bang_cay.md
Quang Trung : gốc cây tính từ điểm ảnh (mắt máy ảnh cao 2,5 m), sai khoảng 1 m, đầu phố tới 3 m. Trần Hưng Đạo : thd_do.json, sai khoảng 1 m."""
import sys,re,json,math,csv,os,numpy as np
from shapely.geometry import LineString,Point
G=os.path.dirname(os.path.abspath(__file__))+'/..'; TP,RA=sys.argv[1:3]
K=4353300.;kx=K*math.cos(math.radians(20.9418));th=math.radians(2.43)
def inv(x,y): a,b=x-1364,y-1836; e=a*math.cos(th)-b*math.sin(th); n=a*math.sin(th)+b*math.cos(th); return 20.941861+n/K,106.3366481+e/kx
QT=LineString([(-12400,-10631),(-11234,-6542),(-10417,-3240),(-9487,755),(-8992,2510)])
TEN=dict(sau='sấu',bang='bàng',hoa_sua='hoa sữa',bang_lang='bằng lăng',bang_lang_hoa='bằng lăng',phuong='phượng',bang_dai_loan='bàng Đài Loan',la_ru='chưa rõ (lá to, rủ)',cay_non='chưa rõ (cây non)',hoang_nam='hoàng nam',cau_vua='cau vua')
# [bên, dọc phố (đơn vị map), lệch tim phố (m, None = sát bó vỉa), mẫu, cao m, tán m, độ thưa, hoa, chắc ? (2 rõ, 1 khá chắc, 0 chưa chắc), ảnh, ghi chú]
D,V,T_='dày','vừa','thưa'
Q=[
('T',410,-1,'hoa_sua',9,7,D,'',1,17,'góc Trần Hưng Đạo, cây thứ ba về phía tây'),('T',470,-1,'hoa_sua',9,7,D,'',1,17,'góc Trần Hưng Đạo, cây thứ hai'),('T',678,None,'hoa_sua',10,8,D,'',1,17,'góc Trần Hưng Đạo, cây to che nhà số 1'),
('T',1719,None,'hoa_sua',10,7,V,'',1,18,'tán vươn ra giữa đường'),('T',3472,None,'sau',8,7,V,'',1,44,'thân cong, ngả ra đường'),('T',3738,None,'sau',10,8,D,'',1,44,''),('T',4002,12.5,'cay_non',4,2.5,T_,'',0,43,'bên phố Phạm Hồng Thái, thân nghiêng'),
('T',4280,13.5,'la_ru',12,5,D,'',0,43,'dáng tháp cao, góc bắc Phạm Hồng Thái ; có thể là ngọc lan'),('T',4770,None,'bang',9,9,V,'',2,35,'thân quấn dây đèn'),('T',5777,None,'bang',9,9,D,'',2,67,'nhiều thân, bọc khung sắt'),('T',6126,None,'sau',7,5,D,'',0,39,'lá kép to, có thể là nhãn'),
('T',6570,None,'phuong',10,9,V,'đỏ, còn ít',2,75,'trước nhà vàng kiểu Pháp'),('T',6880,None,'phuong',10,9,V,'đỏ, còn ít',2,54,'trước nhà vàng kiểu Pháp'),('T',7471,9,'hoa_sua',11,8,V,'',2,54,'góc phố Đỗ Lương'),('T',8267,None,'cay_non',1.2,.8,T_,'',0,57,'cây mới trồng trong hố'),
('T',8000,9.5,'bang',9,9,D,'',2,57,'trong sân cơ quan, sau tường'),('T',8390,9.5,'sau',9,5,V,'',0,57,'trong sân cơ quan, hai thân ; loài chưa rõ'),('T',8660,8,'bang',8,8,V,'',2,57,'trong sân, cạnh cổng gác'),('T',9468,None,'hoa_sua',9,7,D,'',2,58,'hố cây có viền'),
('T',9180,14,'sau',9,9,D,'',0,58,'trong sân, sau tường ; loài chưa rõ'),('T',9330,14,'sau',9,9,D,'',0,58,'trong sân, sau tường ; loài chưa rõ'),('T',11155,None,'la_ru',10,5,D,'',0,73,'thân thẳng, vỏ xám nhạt'),('T',11769,None,'hoa_sua',11,9,V,'',1,62,'cây già, thân to'),('T',11990,None,'bang_lang',8,6,V,'',0,62,'lá vàng rải rác'),
('T',12372,None,'bang_lang',9,6,V,'',0,69,'thân vỏ sáng'),('T',12607,None,'bang',10.5,7,D,'',2,69,''),('T',13330,None,'cay_non',5,2.5,T_,'',0,64,'thân mảnh, quấn dây đèn'),
('Đ',283,-1,'sau',9,7,D,'',1,23,'góc Trần Hưng Đạo, trước nhà trắng'),('Đ',402,-1,'sau',9,7,D,'',1,23,'góc Trần Hưng Đạo, trước nhà trắng'),('Đ',1100,None,'hoa_sua',8,6,D,'',2,23,''),('Đ',1352,None,'bang',10,10,D,'',2,19,'cành vươn ngang'),('Đ',1720,None,'la_ru',10,5,D,'',0,19,'lá non vàng xanh, dáng cao hẹp'),
('Đ',2566,None,'bang',11,11,D,'',2,25,''),('Đ',2726,None,'bang_dai_loan',8,4.5,T_,'',2,25,'thân mảnh, lá rất nhỏ'),('Đ',3150,None,'bang',9,9,D,'',2,50,'thân có dây leo'),('Đ',3717,None,'sau',10,9,D,'',1,45,'thân cong hình chữ S'),('Đ',4063,None,'bang',9,10,D,'',2,45,'góc phố, thân nghiêng'),
('Đ',4887,None,'sau',9,7,T_,'',0,36,'lá kép, tán thưa ; có thể là xoan'),('Đ',5183,None,'bang',9,9,V,'',2,36,'thân nghiêng, quấn dây'),('Đ',5471,None,'la_ru',8,6,D,'',0,71,'tán che kín hai tầng nhà'),('Đ',6150,None,'la_ru',8.2,6,D,'',0,46,'cạnh cổng cơ quan'),('Đ',6627,None,'cay_non',7,4.5,T_,'',0,46,'thân mảnh, trước hàng rào'),
('Đ',6981,None,'la_ru',7.7,5.5,D,'',0,55,''),('Đ',7245,None,'cay_non',5,3.5,D,'',0,55,'cây bụi thấp, cạnh tủ điện'),('Đ',7444,None,'bang_lang',11.4,7,V,'',0,55,'nhiều lá vàng cam'),('Đ',8006,None,'bang',10,9,D,'',2,56,'lá rủ dày'),
('Đ',9333,None,'bang_lang_hoa',10,9,D,'tím',1,59,'trước cổng cơ quan'),('Đ',9592,None,'cay_non',6.3,3,T_,'',0,59,'có cọc chống'),
('Đ',9130,-11,'cau_vua',11,6,V,'',2,59,'trong sân cơ quan'),('Đ',9330,-11,'cau_vua',11,6,V,'',2,59,'trong sân cơ quan'),('Đ',9500,-11,'cau_vua',12,6,V,'',2,59,'trong sân cơ quan'),('Đ',9680,-11,'cau_vua',11,6,V,'',2,59,'trong sân cơ quan'),
('Đ',10602,None,'hoa_sua',10.3,7,T_,'',2,61,'cây già, cành cong, đã cắt tỉa'),('Đ',10845,None,'la_ru',10,6,V,'',0,61,'lá to, thân thẳng'),('Đ',10960,None,'cay_non',5.9,4.5,V,'',0,72,'có cọc chống'),('Đ',11349,None,'bang_lang_hoa',7,7,D,'tím',2,70,'thân nghiêng, cạnh biển báo'),
('Đ',11563,None,'la_ru',9,5,V,'',0,63,'thân mảnh'),('Đ',11727,None,'hoa_sua',10,7,V,'',1,63,''),('Đ',12390,None,'hoa_sua',13,9,D,'',1,65,'cây cổ thụ, gốc sùi to'),('Đ',12685,None,'bang_lang',10.5,7,T_,'',0,68,'thân cong'),('Đ',13500,-17,'bang_lang_hoa',8,8,D,'tím, nở nhiều',2,64,'trong sân, sau cổng')]
N='N';B='B'
TD=json.load(open(G+'/thd_do.json')); MC=json.load(open(G+'/mat_cat.json'))['THD']; TH=LineString(MC['truc']); noi=lambda t,s:next((a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0]) for a,b in zip(t,t[1:]) if a[0]<=s<=b[0]),t[-1][1])
H=[(B if b>0 else N,d,b*c if c else noi(MC['tim'],d)+b*(noi(MC['long'],d)+1),m,h,t,k,'',ch,0,('góc phố, ' if c else '')+g) for d,b,m,h,t,k,ch,c,g in TD['cay']]      # Trần Hưng Đạo : đọc trên ảnh 6/2025 (thd_do.json)
H+=[*[(N,d,-12,'hoang_nam',9,2.2,D,'',2,102,'sau hàng rào sắt') for d in(14000,14080,14170,14260)],*[(N,d,-12,'hoang_nam',9,2.2,D,'',2,107,'sau hàng rào sắt') for d in range(16100,17900,170)]]
# Hai Bà Trưng (Street View 2019) : [bên, dọc phố từ đầu bắc, mẫu, cao, tán, độ thưa, chắc ?, ghi chú] ; hai cây ở góc Trần Hưng Đạo đã có trong bảng phố ấy
sys.path.insert(0,G); import nan_pho as NP_; HO=json.load(open(G+'/o_pho/hai_ba_trung.json')); HB=LineString(HO['truc'][::-1]); HL=HB.length
Q2=[('T',400,'sau',7,5,V,0,'góc Canh Nông'),('T',780,'sau',9,7,V,0,'thân sẫm, cong'),('Đ',440,'cay_non',3,2.2,V,1,'cây nhỏ trước nhà góc'),('Đ',1010,'cay_non',4.6,3.6,D,1,'xoài, tán tròn'),('Đ',560,'cay_non',1.5,1.5,D,1,'bụi trên dải phân cách'),('Đ',690,'cau_vua',1.9,1.7,D,1,'bụi lá dài trên dải phân cách'),('Đ',780,'cay_non',1.6,1.6,D,1,'bụi trên dải phân cách'),('T',2907,'cay_non',5,3.5,V,0,''),('T',6260,'bang',8,7,V,0,''),('T',6390,'bang',8,7,V,0,''),('T',7915,'bang',9,9,D,1,'hai thân, cạnh biển tên phố'),('T',8260,'bang',8.5,8,V,1,''),('T',8842,'cay_non',4,3,D,0,'cây nhỏ ở góc phố'),('T',9400,'bang',9,9,D,1,'góc Phạm Hồng Thái'),('T',9800,'bang',9,8,D,1,'tán che bạt cửa hàng'),('T',10348,'bang',10,9,D,1,'cây già, thân vặn, cạnh cổng chùa'),
('T',12850,'sau',9,7,V,0,''),('T',13030,'sau',9,7,V,0,'nhiều thân mảnh'),('T',13270,'sau',8,5,V,0,'sát cột điện'),
('Đ',3920,'sau',5.5,5,D,1,'lá kép to, tán thấp'),('Đ',4010,'sau',5.5,5,D,1,'lá kép to, tán thấp'),('Đ',6220,'bang',9,7,V,1,'thân nghiêng'),('Đ',6980,'sau',8,6,D,0,''),('Đ',7350,'sau',7.5,5,V,0,''),('Đ',8175,'sau',7,5.5,D,0,'lá dài, có thể là xoài'),('Đ',8680,'sau',9,8,D,0,'tán dày trên quán nước'),('Đ',8800,'bang',9,7,D,1,'thân nghiêng ra đường'),('Đ',10960,'bang',8,6,V,1,''),('Đ',13250,'sau',8,5,D,0,'thân nghiêng'),('Đ',13600,'bang_lang',9,7,V,0,'vỏ nhẵn, lá sáng'),('Đ',13850,'cay_non',5,3,T_,0,'')]
Q2=[(b,HL-d,None,m,h,t,k,'',ch,2019,g) for b,d,m,h,t,k,ch,g in Q2]
# Nguyễn Văn Tố, Canh Nông (32 điểm chụp 6/2025, dãy ảnh dài) : [bên, dọc phố (nguyen_van_to.mjs), mẫu, cao, tán, độ thưa, chắc ?, ghi chú] ; cây trong sân các trụ sở nằm ở v37/cong_trinh/nguyen_van_to.js
NC=json.load(open(G+'/nvt_cn.json')); NT=LineString([p for p in NP_.NVT if p[0]>=-17385]+NP_.CNT[1:]+NP_.CND[1:]+[(-2400,1836)]); BB,NN='B','N'
Q3=[(BB,1340,'sau',7,6,V,1,'thân nghiêng, cạnh cọc sơn đỏ trắng'),(BB,1540,'sau',8,6,D,0,''),(BB,1920,'sau',9,7,D,1,''),(BB,2190,'bang',9,8,D,1,'tán che hai nhà'),(BB,2400,'sau',8,6,V,0,''),(BB,2570,'sau',8,6,V,0,''),(BB,3850,'sau',12,11,D,1,'cây to trước trường'),(BB,5090,'phuong',9,8,V,1,'cạnh cổng phụ trường'),(BB,5560,'sau',8,6,V,0,''),(BB,5710,'sau',9,7,D,0,'trước khoảnh đất đang xây'),(BB,6130,'bang',8,7,V,1,'trước trường mầm non'),(BB,6480,'sau',8,6,V,0,''),(BB,7200,'sau',8,6,D,0,''),(BB,7370,'hoa_sua',9,6,D,0,''),(BB,7620,'sau',9,7,D,0,''),(BB,7900,'hoa_sua',10,8,D,1,'gần góc Quang Trung'),
(NN,1505,'sau',8,6,V,0,''),(NN,2150,'sau',9,7,D,1,'trước trụ sở'),(NN,2750,'sau',9,7,V,0,''),(NN,3040,'bang',11,10,D,2,'thân to'),(NN,3600,'sau',8,7,D,0,''),(NN,4250,'sau',9,7,V,0,''),(NN,5650,'sau',9,7,D,0,''),(NN,6000,'sau',8,6,V,0,''),(NN,6750,'sau',8,6,V,0,''),(NN,7340,'sau',8,6,D,0,''),(NN,8100,'hoa_sua',9,7,D,1,'góc Quang Trung')]
Q4=[(BB,10070,'sau',8,6,V,0,''),(BB,10660,'sau',9,7,D,0,''),(BB,11720,'bang',9,8,D,1,''),(BB,11930,'sau',8,6,V,0,''),(BB,12100,'sau',8,6,V,0,''),(BB,12380,'sau',9,7,D,0,''),(BB,12600,'sau',8,6,V,0,''),(BB,12830,'bang_lang',7,5,V,0,''),(BB,13430,'sau',8,6,D,0,''),(BB,13900,'sau',9,7,D,0,''),(BB,14100,'sau',8,6,V,0,''),(BB,14330,'sau',8,6,V,0,''),
(NN,9060,'hoa_sua',12,10,D,2,'thân to, gốc sùi'),(NN,9350,'hoa_sua',12,10,D,2,'thân to'),(NN,9920,'sau',9,7,V,0,''),(NN,11775,'sau',9,7,D,0,'góc Hai Bà Trưng'),(NN,12050,'sau',9,7,D,0,''),(NN,13150,'sau',8,6,V,0,''),(NN,14250,'sau',9,7,D,1,'')]
Q3,Q4=[[(b,d,None,m,h,t,k,'',ch,2025,g) for b,d,m,h,t,k,ch,g in q] for q in(Q3,Q4)]
def nha(f,so):
  s=open(f'{G}/{f}.mjs').read(); return [(b,n,int(a),int(c)) for b,n,a,c in re.findall(r"^\s*\['([WEBN])', '([^']+)', (\d+), (\d+)",s,re.M)]
def truoc(L,b,d):
  k=[(max(a-d,d-c,0),n) for q,n,a,c in L if q==b]; k=min(k) if k else(1e9,''); n=re.sub('^(QT|THD)_','',k[1]); return n if k[0]<120 else ''
R=[]; J=[]
for ph,ax,TAB,L,ma in(('Quang Trung',QT,Q,nha('quang_trung',0),'QT'),('Trần Hưng Đạo',TH,H,nha('tran_hung_dao',0),'THD'),('Nguyễn Văn Tố',NT,Q3,nha('nguyen_van_to',0),'NVT'),('Canh Nông',NT,Q4,nha('nguyen_van_to',0),'CNG'),('Hai Bà Trưng',HB,Q2,[(e['ben'],e.get('so') or e['ma'],HL-e['d'][1],HL-e['d'][0]) for e in HO['nha']],'HBT')):
  for i,(b,d,o,m,cao,tan,thua,hoa,ch,anh,gc) in enumerate(sorted(TAB,key=lambda r:r[1]),1):
    d=min(d,ax.length-1); c=ax.interpolate(d); e=ax.interpolate(min(ax.length,d+20)); a=ax.interpolate(max(0,d-20)); l=math.hypot(e.x-a.x,e.y-a.y); n=(-(e.y-a.y)/l,(e.x-a.x)/l); s=1 if b in 'TB' else -1
    w=(o if o not in(None,-1) else s*{'QT':6,'THD':7,'HBT':3.6}.get(ma) if ma in('QT','THD','HBT') else s*(noi(NC['bo']['bac' if s>0 else 'nam'],d)+.75))*39.37; x,y=c.x+n[0]*w,c.y+n[1]*w
    if o==-1: x,y={410:(-12880,-10290),470:(-12640,-10390),283:(-11780,-10470),402:(-11900,-10420)}[d]
    if ma=='HBT' and y>880:      # đầu Canh Nông : lòng đường rộng, cây theo bó vỉa đo hoặc trên dải phân cách
      k=(1.7 if 'dải phân cách' in gc else float(np.interp(y,*zip(*[(r[0],r[1 if s>0 else 2]) for r in NP_.MAT['hbt']])))+.7)*39.37; x,y=c.x+n[0]*(k if s>0 else -k),c.y+n[1]*(k if s>0 else -k); x-=NP_.dich_hbt(x,y) if 'dải phân cách' in gc else 0
    if ma=='HBT': x+=NP_.dich_hbt(x,y)
    J.append([round(x),round(y),m,cao,tan,{D:2,V:1,T_:0}[thua],0 if o in(None,-1) or ma=='THD' and 'rào' not in gc else 1]); la,lo=inv(x,y)
    R.append(dict(ma=f'{ma}-C{i:02d}',pho=ph,ben={'T':'tây','Đ':'đông','B':'bắc','N':'nam'}[b],truoc_nha=truoc(L,{'T':'W','Đ':'E'}.get(b,b),d),loai=TEN[m],chac=['chưa chắc','khá chắc','rõ'][ch],cao_m=cao,tan_m=tan,do_thua=thua,hoa=hoa or 'không thấy',cho='trong sân' if o not in(None,-1) and 'sân' in gc or 'rào' in gc and o else 'vỉa hè',vi_do=round(la,6),kinh_do=round(lo,6),anh=f'{anh:03d}',ghi_chu=gc))
json.dump(J,open(TP+'/cay_pho.json','w'),separators=(',',':')); os.makedirs(RA,exist_ok=True)
w=csv.DictWriter(open(RA+'/bang_cay.csv','w',encoding='utf-8-sig',newline=''),R[0].keys()); w.writeheader(); w.writerows(R)
from collections import Counter
S=['# Bảng cây','','Đọc trên ảnh khảo sát ngày 25/12/2026. « Không thấy » hoa nghĩa là ảnh không có hoa vào lúc chụp (Quang Trung tháng 6/2025 ; Trần Hưng Đạo tháng 6/2025 ; Nguyễn Văn Tố, Canh Nông 6/2025 ; Hai Bà Trưng 2019). Độ cao và tán là ước lượng.','']
for ph in('Quang Trung','Trần Hưng Đạo','Nguyễn Văn Tố','Canh Nông','Hai Bà Trưng'):
  L=[r for r in R if r['pho']==ph]; S+=[f'## {ph} : {len(L)} cây','',', '.join(f'{k} {n}' for k,n in Counter(r['loai'] for r in L).most_common())+'.','','| Mã | Bên | Trước nhà | Loài | Chắc ? | Cao (m) | Tán (m) | Độ thưa | Hoa | Chỗ | Ghi chú |','|---|---|---|---|---|---|---|---|---|---|---|']
  S+=['| '+' | '.join(str(r[k]) for k in('ma','ben','truoc_nha','loai','chac','cao_m','tan_m','do_thua','hoa','cho','ghi_chu'))+' |' for r in L]+['']
open(RA+'/bang_cay.md','w').write('\n'.join(S)); print(len(R),Counter((r['pho'],r['chac']) for r in R)); print('\n'.join(S[:30]))
