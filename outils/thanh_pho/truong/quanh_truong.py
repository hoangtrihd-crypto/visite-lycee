# Vỉa hè quanh trường : gạch và cây cũ phải bỏ, cây, cột, dây, đồ bày, vết bẩn mới → v37/cong_trinh/quanh_truong_dl.js
# Chạy : python3 quanh_truong.py (cần san.py, truong_xem.py cùng thư mục). Chỗ đặt đọc bằng mắt trên Street View 7/2017 (Canh Nông), xem DOC.md « Quanh trường ».
import json,random,math
from san import san,I,LC
import numpy as np,os
_s=san
def san(x,y): return (28,'he dong') if x>=1885 else (24,'nhua') if 1192<x<1885 else _s(x,y)   # đường đôi mới (tp/truoc_cong.json)
TC=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/../../../v37/tp/truoc_cong.json'))
T=39.37; R=random.Random(1712)
gach=json.load(open('gach.json'))
G=np.array(gach)
sol=[b for b in I if b[5]>44 and b[2]<100 and b[3]-b[0]<5000 and b[4]-b[1]<5000 and not (np.abs(G-b[:6]).max(1)<1.2).any()]; sol=np.array(sol)
def vuong(x,y,r,z):   # vướng khối cứng của map trường ?
    m=(sol[:,0]<x+r)&(sol[:,3]>x-r)&(sol[:,1]<y+r)&(sol[:,4]>y-r)&(sol[:,5]>z+8)&(sol[:,2]<z+60); return [[round(float(v)) for v in b] for b in sol[m]][:2]
BO=[0,53,52,54,55,43,56,57,58,59,60,61,62,36,6,9,13,5,29,45]
# ---- cây [x, y, loài, cao, tán, độ dày, dáng]
S=1662; N=1932
CAY=[(-2830,S,'sau',8.6,7.4,2),(-2560,S,'sau',7.2,6.2,2),
 (-1905,S,'hoa_sua',8.2,6,1),(-1560,S,'sau',9.6,8,2),(-1330,S,'hoa_sua',9.8,6.4,1),(-1075,S,'sau',9.2,8,2),(-800,S,'hoa_sua',10.2,6.8,1),(-520,S,'sau',9.8,8.4,2),(-150,S,'sau',8.8,7.6,1),(230,S,'hoa_sua',10.6,7,2),(560,S,'sau',9.4,8,2),(850,S,'bang',9.2,8.4,2),(1000,S-30,'bang',8.4,7.6,2),
 (-1000,N,'bang',9.4,8.4,2),(-610,N,'bang',8.6,8,2),(-60,N,'sau',8.4,7.2,2),(190,N,'bang',9.6,8.8,2),(520,N,'bang_lang_hoa',8.8,7.2,2),(980,N,'sau',9,8,2),
 (-2085,1330,'sau',8.4,7,2),(-2085,1010,'bang',8.4,7.4,2),(-2085,700,'sau',9,7.6,2),(-2085,330,'phuong',8.8,8.4,2),(-2085,54,'sau',8.6,7.2,2),(-2300,1180,'bang_lang',7.2,5.6,2),(-2300,760,'sau',7.4,6,2),(-2300,300,'bang_lang',7.6,5.8,2),
 (-578,-79,'sau',9.4,8.6,2),(-530,-527,'phuong',9.2,9.4,2)]
# hè tây Thanh Niên (x 1096 đến 1192 ; bó vỉa x = 1192, luồng thành phố giữ nguyên) ; chừa cổng trường
for i,(y,k,h,t) in enumerate([(1440,'sau',9.2,7.8),(1130,'bang',9.4,8.2),(905,'sau',9.6,8.4),(380,'sau',9.8,8.4),(-20,'hoa_sua',9.6,6.8),(-560,'sau',9.2,8),(-900,'bang',9,8),(-1250,'sau',9.4,8)]): CAY.append((1168,y,k,h,t,2))
CHAU=[(157,959,'sau',9.6,8.6,2),(-1564,705,'phuong',9.4,9.6,2)]   # cây trong bồn ở sân trường
# hè đông Thanh Niên (bờ hồ, x 1885 đến 2000, chỉ /v38/) : hàng cây tán tròn đều như ảnh 6/2025 ; chừa trước cổng, lối qua đường, cột và biển
KIEU=['sau','sau','long_nao','sau','xoai','sau','long_nao']
for i,y in enumerate(range(-5150,7560,325)):
    y+=R.randrange(-25,26)
    if 440<y<830 or 1270<y<1420 or any(abs(c[1]-1909)<40 and abs(c[2]-y)<70 for c in TC['cot']): continue
    k=KIEU[i%7]; CAY.append((1918,y,k,round(R.uniform(7.4,9.4),1),round(R.uniform(6.4,8),1),2))
# cây tối cũ pi_tree phía hồ : truoc_cong.js đã dời, bỏ tiếp vì có hàng cây mới (tâm cũ và tâm đã dời đều ghi)
DEN=[]
for i in [44,46,47,48,49,50,51]+list(range(145,170)):
    if i==170: continue
    q=TC['cay'].get(str(i),[0,0]); x,y=float(LC[i][0]),float(-LC[i][2]); q=q or [0,0]
    DEN+=[[round(x),round(y)]]+([[round(x+q[0]),round(y+q[1])]] if q!=[0,0] else [])
# ---- cột [mẫu, x, y, hướng ra đường, q]
COT=[('cot_tron',-2700,1672,(0,1),{'hop':4,'den':1}),('cot_vuong',-2235,1936,(0,-1),{'hop':2}),('cot_tron',-1690,1930,(0,-1),{'hop':1,'den':1}),('cot_vuong',-1165,1930,(0,-1),{'hop':2}),('cot_vuong',-520,1930,(0,-1),{'hop':4,'den':1}),('cot_tron',-125,1930,(0,-1),{'hop':5}),('cot_vuong',400,1930,(0,-1),{'hop':4,'den':1}),('cot_goc',1062,1930,(0,-1),{}),
 ('den_xanh',-1450,1668,(0,1),{}),('den_xanh',-330,1668,(0,1),{}),('den_xanh',700,1668,(0,1),{}),
 ('cot_vuong',-2075,1600,(-1,0),{'hop':1}),('cot_tron',-2082,1170,(-1,0),{'hop':2,'den':1}),('cot_vuong',-2082,520,(-1,0),{'hop':2}),('cot_tron',-2082,-60,(-1,0),{'hop':3,'den':1}),
 ('cot_tron',1166,1290,(1,0),{'hop':1,'den':1}),('cot_vuong',1166,790,(1,0),{'hop':0}),('cot_tron',1166,190,(1,0),{'hop':1,'den':1}),('cot_vuong',1166,-390,(1,0),{'hop':1}),('cot_tron',1166,-1080,(1,0),{'hop':1,'den':1}),('bien_tre_em',1174,1060,(0,1),{}),('bien_pho',1172,1600,(1,0),{'chu':'Thanh Niên'}),
 ('bien_pho',1088,1672,(0,1),{'chu':'Canh Nông'}),('bien_di_bo',1052,1672,(1,0),{}),('bien_pho',-2062,1672,(0,1),{'chu':'Canh Nông'})]
DAY=[('t',0),(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(6,7),(1,11),(11,12),(12,13),(13,14),(7,15),(15,16),(16,17),(17,18),(18,19)]
# ---- đồ bày [kiểu, x, y, độ, màu]
sx=['wave','xe_ga','lead','dream','vision','sh','wave','wave']
def xe(x,y,g,t=None): return (t or R.choice(sx),x+R.uniform(-4,4),y+R.uniform(-3,3),g+R.uniform(-9,9))
MON=[xe(-2905,1640,84),xe(-2880,1640,95),('quanan',-2650,1642,90),('trada',-2490,1640,90),xe(-2420,1688,3),
 ('phu_bat',-1995,1640,0),('rac',-1935,1690,40),('chau',-1700,1628,90),xe(-1465,1640,182),('ghedo',-1200,1622,90),
 ('banxanh',-960,1642,90),('suaxe',-880,1636,90),xe(-835,1690,186),('trada',-690,1640,90),('xemia',-640,1624,90),xe(-440,1642,4),
 xe(-40,1640,88),xe(-14,1640,95),xe(14,1640,84,'xe_dap'),('chau',120,1625,90),('xeday',330,1636,0),('trada',400,1640,90),xe(630,1640,91),xe(658,1640,86),xe(760,1645,178),('xerac',930,1640,85),
 # bắc
 xe(-2960,2010,270),xe(-2930,2010,264),('ma_no',-2860,2060,270),('ma_no',-2838,2060,270),('ghetre',-2760,2050,270),('chau',-2620,2070,270),xe(-2540,1945,2),('xeday',-2420,1960,180),('rac',-2310,2066,250),
 ('chau',-1035,1958,270),('chau',-1035+66,1960,270),('hangiay',-1420,1950,270),xe(-1330,1945,184),
 xe(-850,1965,268),xe(-826,1965,262),xe(-800,1963,275),('ovuong',-740,1985,270),xe(-575,1965,266),('chausu',-690,2005,270),
 ('xeday',-190,1950,200),('trada',95,1965,270),('tukinh',215,2005,270),('bia',160,2008,270),xe(318,1965,272),xe(345,1965,264),xe(372,1965,277),xe(420,1968,266),('banxanh',480,1975,270),
 xe(590,1962,268),xe(616,1962,274),('ghexep',700,1990,270),('quanan',830,1970,270),('ghedo',900,1995,270),xe(1035,1965,258),
 # Chu Văn An
 ('ranger',-2230,1290,91),('mazda3',-2136,860,271),xe(-2308,1080,1),xe(-2308,1053,-6),xe(-2308,1026,5),('chau',-2318,950,0),xe(-2308,640,8),xe(-2308,612,-3),('trada',-2310,520,0),('taphoa',-2316,420,0),xe(-2308,180,2),xe(-2308,152,-7),('chau',-2318,60,0),
 ('phu_bat',-2080,1440,90),xe(-2088,900,88),('rac',-2085,610,180),('banxanh',-2084,430,180),xe(-2088,200,268),
 # Thanh Niên, hè tây
 *[xe(1150,y,180) for y in (1010,985,958)],*[xe(1150,y,180) for y in (480,455,430,300,275)],('trada',1136,1210,180),('xemia',1130,1360,180),('xeday',1140,830,90),('xe_dap',1122,540,92),xe(1150,60,178),xe(1150,88,184),('banxanh',1138,-160,180),('ghedo',1118,-250,0),xe(1150,-700,178),xe(1150,-728,184),('rac',1130,-1010,20),('phu_bat',1118,-1150,90),
 # ngõ
 xe(-2816,1330,92),xe(-2816,1252,88),('chau',-2818,1050,180),('phu_bat',-2816,860,90),xe(-3048,700,90),('ghedo',-3050,560,0),xe(-2816,340,269),('rac',-2815,130,180),('xe_dap',-3048,200,92)]
# hè đông : ô tô đỗ sát gờ, đầu về bắc ; chừa biển cấm đỗ (y -62), cổng, lối qua đường ; bàn trà đá, xe của người câu cá, đi bộ
OT=['mazda3','altis','cross','rio','santafe','innova','vf5','fadil','i10','ranger','taxi','xetai']; j=0
for y0,n in ((-5050,3),(-2300,6),(2450,5),(4350,3),(5750,6)):
    y=y0
    for _ in range(n): MON.append((OT[j%12],1842+R.uniform(-3,3),y,90+R.uniform(-1.5,1.5))); j+=1; y+=R.choice([228,240,262,470])
for y,k in ((-4300,'trada'),(-1330,'banxanh'),(940,'trada'),(2280,'xemia'),(3560,'ghetre'),(5320,'trada'),(6900,'banxanh')): MON.append((k,1966,y,0))
MON+=[('xeday',1950,1130,0),('xerac',1950,-640,90),('rac',1946,4020,10),('ghedoi',1970,3990,0)]
for y,n in ((-4390,2),(-1420,2),(1010,4),(2140,2),(3650,2),(5410,3),(6810,2)):
    for i in range(n): MON.append(xe(1958,y+(i*27 if y>0 else -i*27),R.choice([180,180,0])))
VET=[]
def v(o,x,y,g,w,d,dz=.9):
    z,t=san(x,y); 
    if z is None or z<20 or z>34: return
    VET.append([o,round(x),round(y),round(g),round(w,2),round(d,2),z+dz])
# nắp thu nước đúng ảnh : góc ngõ bắc, góc Thanh Niên ; còn lại cách 25 m
for x in (-2640,-1880,-1240,-300,360,985): v(0,x,1713,0,1.02,.98)
for x in (-2080,-1080,-478,640): v(0,x,1896,0,1.02,.98)
for x,y in ((700,1950),(-900,1950),(-1560,1950),(-2350,1980),(-1250,1640),(-600,1645),(420,1655),(880,1640)): v(1,x,y,0,.9,.9)
for x in (-2700,-1700,-700,150,820): v(2,x,1800+R.uniform(-30,30),0,.85,.85)
for y in (1300,500): v(2,-2180,y,0,.85,.85)
for y in (1420,980,560,120): v(0,-2114,y,90,1.02,.98)
for c in CAY:
    x,y=c[:2]
    if y<1600 and -2050<x<1100: continue
    dg=x>1885
    doc=(x<-2050 or x>1100) and y<1600; ng=1 if y<1800 else -1
    for k in range(5):
        a,b=R.uniform(-110,110),R.uniform(-10,24)
        p=(x+(b if x<-2200 or dg else -b),y+a) if doc else (x+a,y-b+(8 if ng>0 else 0)) if ng>0 else (x+a,y+b)
        v(R.choice([3,4,4]) if c[2]!='phuong' else 6,*p,R.uniform(0,360),R.uniform(1.2,1.7),R.uniform(1.1,1.6))
    for k in range(3):   # lá dồn sát gờ
        a=R.uniform(-120,120); p=(1878 if dg else 1198 if x>1100 else -2105 if x>-2200 else -2260,y+a) if doc else (x+a,1702 if ng>0 else 1902); v(5,*p,90 if doc else 0,R.uniform(1.5,2.3),.8)
    v(10,*( (x,y) ),R.uniform(0,90),1.7,1.4,.6)
def dai(x0,x1,y0,y1,n,loai,w=(1,2.2)):
    for _ in range(n): o=R.choice(loai); s=R.uniform(*w); v(o,R.uniform(x0,x1),R.uniform(y0,y1),R.uniform(0,360),s,s*R.uniform(.7,1),.7)
dai(-3050,1100,1615,1675,34,[10,10,9,7,13,14,4]); dai(-3050,1100,1920,1985,34,[10,10,7,13,12,4,9]); dai(-3050,1100,1730,1890,30,[7,8,10,4,13,9])
for x in range(-3020,1100,190): v(15,x+R.uniform(-40,40),1702,0,4.6,.55,.5); v(R.choice([12,13,4,5]),x+R.uniform(-80,80),1704,0,1.1,.75)
for x in range(-1900,-1000,95): v(14,x+R.uniform(-20,20),1976 if x>-1500 else 1980,90,.5,1.1)   # cỏ chân tường vàng
for x in range(-1880,1080,150): v(14,x+R.uniform(-40,40),1613,R.uniform(0,360),.6,.9)
for x,y in ((-1915,1698),(-430,1700),(-380,1706),(30,1706),(-2290,2040),(-150,1900),(300,1898),(-1960,1680)): v(R.choice([12,13]),x,y,R.uniform(0,360),1.2,1)
dai(-2320,-2280,0,1500,14,[10,13,4,7,9]); dai(-2090,-2068,0,1500,14,[10,13,4,14]); dai(-2250,-2110,0,1550,14,[7,8,10,4]); dai(-3050,-2800,0,1550,26,[10,9,13,4,7,12])
for y in range(20,1560,170): v(15,-2266,y,90,4,.5,.5); v(15,-2100,y+60,90,4,.5,.5); v(R.choice([12,5,13]),-2102,y+30,90,1.1,.75)
dai(1105,1180,-1450,1600,34,[10,13,4,7,9,14,10])
for y in range(-1440,1600,180): v(15,1198,y,90,4.4,.5,.5); v(R.choice([12,5,13,4]),1200,y+60,90,1.1,.75)
for y in (-1180,-480,260,1060,1500): v(0,1211,y,90,1.02,.98)
for y in (-800,120,740,1330): v(1,1140,y,0,.9,.9)
for y in range(-5200,7560,230): v(15,1879,y+R.uniform(-40,40),90,4.6,.5,.5); v(R.choice([5,5,4,12,13]),1877,y+110,90,1.4,.75)
for y in range(-5050,7560,985): v(0,1866,y,90,1.02,.98); v(1,1950,y+420,0,.9,.9)
for _ in range(60): s_=R.uniform(1,2.1); v(R.choice([4,4,3,10,13,14,9]),R.uniform(1900,1990),R.uniform(-5250,7550),R.uniform(0,360),s_,s_*.8,.7)
for m in MON:
    if m[0] in OT and m[1]>1700: v(R.choice([7,8]),m[1],m[2]+40,R.uniform(0,360),.9,.8)
# ---- cao độ, kiểm vướng
loi=[]
def z(x,y): return san(x,y)[0]
cay=[]
for x,y,k,h,t,d in CAY+CHAU:
    e=(x,y) not in [c[:2] for c in CHAU] and vuong(x,y,7,32); q=san(x,y); 
    if e or q[0] is None: loi.append(('cay',x,y,q,e))
    cay.append([x,y,k,h,t,d,0,{'h':90 if y<1800 and x>-2050 else 270 if y>1800 else 180 if x>1885 else 0 if x>1100 or x<-2200 else 180,'d':R.randrange(4)}])
cot=[]
for k,x,y,r,o in COT:
    e=vuong(x,y,7,32); q=san(x,y)
    if e or not q[0] or q[0]>34: loi.append(('cot',k,x,y,q,e))
    cot.append([k,x,y,*r,{**o,'z':(q[0] or 28)-28}])
mon=[]
for m in MON:
    k,x,y,g=m[:4]; e=vuong(x,y,12,32); q=san(x,y)
    if e or not q[0] or q[0]>39: loi.append(('mon',k,round(x),round(y),q,e))
    mon.append([k,round(x),round(y),round(g),0 if len(m)<5 else m[4],round(((q[0] or 28)-28)/T,3)])
P=[(a[0],a[1],.3) for a in CAY]+[(a[1],a[2],.25) for a in COT]
ds=[(m[0],m[1],m[2]) for m in mon]
for i,a in enumerate(ds):
    for x,y,r in P:
        if math.hypot(a[1]-x,a[2]-y)<24: loi.append(('gan cay/cot',a,(x,y)))
    for b in ds[:i]:
        if math.hypot(a[1]-b[1],a[2]-b[2])<21: loi.append(('gan nhau',a,b))
for a in COT:
    for c in CAY:
        if math.hypot(a[1]-c[0],a[2]-c[1])<45: loi.append(('cot-cay',a[:3],c[:3]))
for l in loi: print(l)
json.dump({'soGach':len(gach),'gach':gach+[[144,1920,33,168,1944,133],[1060,1920,36,1084,1944,156]],'cayBo':[[round(float(LC[i][0])),round(float(-LC[i][2]))] for i in BO]+DEN,'cay':cay,'cot':cot,'day':[[a,b,'ha'] for a,b in DAY],'mon':mon,'vet':VET},(f:=__import__('io').StringIO()),separators=(',',':'),ensure_ascii=False); open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../v37/cong_trinh/quanh_truong_dl.js','w').write('// do outils/thanh_pho/truong/quanh_truong.py làm ra, không sửa tay\nexport default '+f.getvalue()+';\n')
print(len(cay),len(cot),len(mon),len(VET))
