import re
"""Loài, dáng, độ nghiêng riêng cho từng cây thật : chạy SAU via.py (và chạy lại được).
python3 cay_loai.py <v37/tp/> <thư mục bảng>  →  via.json (that : 8 cột, xem v37/cay_ve.js), cay/bang_dang.csv
Đọc ảnh : doc_anh.py ; ghi chú và loài của cay_pho.py, vong*_so_do.json, pham_hong_thai_do.json. Cây « tán rậm » không rõ loài : loài đoán theo tỉ lệ thấy trên các phố đã đọc."""
import sys,json,math,csv,glob,os,random,collections
from shapely.geometry import LineString,Point,Polygon
from shapely.strtree import STRtree
H_=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H_); import doc_anh
G=H_+'/..'; TP,RA=sys.argv[1:3]; M=39.37; V=json.load(open(TP+'/via.json')); rnd=lambda *a:random.Random('|'.join(map(str,a)))
TEN=dict(sau='sấu',xoai='xoài',nhan='nhãn',bang='bàng',bang_lang='bằng lăng',bang_lang_hoa='bằng lăng (có hoa)',hoa_sua='hoa sữa',sao_den='sao đen',long_nao='long não',xa_cu='xà cừ',phuong='phượng',muong='muồng / lim xẹt / sưa',muong_hoa='muồng hoàng yến có hoa',phuong_hoa='phượng nở rộ',bang_dai_loan='bàng Đài Loan',da_si='đa / si',loc_vung='lộc vừng',la_ru='lá rủ (chưa rõ)',cay_non='cây non',cay_cut='cây cắt trụi',hoang_nam='hoàng nam',cau_vua='cau vua / chà là',cau_bui='cau bụi')
F0=RA+'/that_goc.json'; goc0=json.load(open(F0)) if len(V['that'][0])>6 else [t[:6] for t in V['that']]; json.dump(goc0,open(F0,'w'),separators=(',',':')); V.pop('that0',0)   # vị trí gốc của via.py, để chạy lại được
# ---- nguồn chữ : loài và ghi chú của người khảo sát, đặt cạnh cây gần nhất
NG=[]
for f in sorted(glob.glob(G+'/vong*_so_do.json'))+[G+'/pham_hong_thai_do.json']:
  j=json.load(open(f)); ph=j.get('pho',j)
  for p in(ph.values() if 'cay' not in ph else [ph]):
    if isinstance(p,dict): NG+=[(c['x'],c['y'],c['loai'],p.get('ten','Phạm Hồng Thái'),c.get('hoa')) for c in p.get('cay') or [] if isinstance(c,dict) and 'x' in c]
j=json.load(open(G+'/vong1_so_do.json')); NG+=[(c['x'],c['y'],c['loai'],p.get('ten',k),c.get('hoa')) for k,p in j.items() if isinstance(p,dict) for c in p.get('cay') or [] if isinstance(c,dict)]
K=4353300.;kx=K*math.cos(math.radians(20.9418));th=math.radians(2.43)
def ban(la,lo): n=(la-20.941861)*K; e=(lo-106.3366481)*kx; return 1364+e*math.cos(th)+n*math.sin(th),1836-e*math.sin(th)+n*math.cos(th)
BC=list(csv.DictReader(open(H_+'/bang_cay.csv',encoding='utf-8-sig')))
for r in BC: x,y=ban(float(r['vi_do']),float(r['kinh_do'])); NG.append((x,y,r['loai']+' | '+r['ghi_chu'],r['pho'],None if r['hoa']=='không thấy' else r['hoa'],r['chac'],r['ma']))
TN=STRtree([Point(a[0],a[1]) for a in NG])
CHU=[('hình cầu',None),('cắt phẳng','da_si'),('cau bụi','cau_bui'),('chà là','cau_vua'),('cau vua','cau_vua'),('hoàng nam','hoang_nam'),('cắt ngọn','cay_cut'),('trụi','cay_cut'),('vừa trồng','cay_non'),('mới trồng','cay_non'),('non','cay_non'),('xoài','xoai'),('nhãn','nhan'),('vải','nhan'),('phượng','phuong'),('bò cạp','muong_hoa'),('muồng hoàng','muong'),('lim xẹt','muong'),('bằng lăng tím','bang_lang_hoa'),('bằng lăng hoa','bang_lang_hoa'),('hoa tím','bang_lang_hoa'),('bằng lăng','bang_lang'),('xà cừ','xa_cu'),('đa / si','da_si'),('lộc vừng','loc_vung'),('long não','long_nao'),('bàng Đài','bang_dai_loan'),('hoa sữa','hoa_sua'),('sấu','sau'),('bàng','bang'),('sao đen','sao_den'),('cổ thụ','xa_cu'),('ngọc lan','la_ru')]
DOAN=[('sau',26),('xoai',9),('nhan',10),('long_nao',13),('bang',11),('hoa_sua',8),('bang_lang',8),('bang_lang_hoa',4),('sao_den',8),('muong',6),('xa_cu',3),('loc_vung',3)]
def boc(r):
  t=r.random()*sum(w for _,w in DOAN)
  for k,w in DOAN:
    t-=w
    if t<0: return k
  return 'sau'
# ---- đường đi : hướng từ gốc cây ra lòng đường (pháp tuyến bó vỉa gần nhất)
bo=[LineString([(b[i],b[i+1]) for i in range(0,len(b),2)]) for b in V['bo'] if len(b)>=4]; TB=STRtree(bo)
def huong(x,y):
  P=Point(x,y); l=bo[TB.nearest(P)]; c=l.interpolate(l.project(P)); d=P.distance(c); return (math.degrees(math.atan2(c.y-y,c.x-x)),d/M,c,l)
COT=json.load(open(TP+'/cot.json'))['cot'] if os.path.exists(TP+'/cot.json') else []; TC=STRtree([Point(c[1],c[2]) for c in COT]) if COT else None
da=[Polygon(e['p']).buffer(0) for e in json.load(open(TP+'/khoi_do.json'))['da']]; TD=STRtree(da)
# ---- ghép bảng đọc ảnh
Q={p['ten']:LineString(p['truc']) for p in json.load(open(G+'/quy_hoach.json'))['pho']}; doc={}; them=[]
def phia(T,x,y):
  d=T.project(Point(x,y)); a,b=T.interpolate(max(0,d-5)),T.interpolate(min(T.length,d+5)); L=math.hypot(b.x-a.x,b.y-a.y); u=((b.x-a.x)/L,(b.y-a.y)/L); c=T.interpolate(d); return d,u,(u[0]*(y-c.y)-u[1]*(x-c.x))/M
that=[t[:6] for t in goc0]; viTri=collections.defaultdict(list)
for ten,T in Q.items():
  if ten not in('Phố Phạm Ngũ Lão','Đường Bạch Đằng'): continue
  for i,t in enumerate(that):
    if T.distance(Point(t[:2]))<17*M: d,u,o=phia(T,*t[:2]); 5<d<T.length-5 and viTri[ten,'W' if o>0 else 'E'].append((d,o,i))
for ten,ben,L in doc_anh.BANG:
  T=Q[ten]; cho=viTri[ten,ben]; dung=set(); ph=[o for _,o,_ in cho]
  for r in sorted(L,key=lambda r:-r['chac']):
    k=min(((abs(d-r['d']),i,o) for d,o,i in cho if i not in dung),default=(1e9,0,0))
    if k[0]<150: i=k[1]; dung.add(i); o=k[2]
    else:
      g=sorted(cho,key=lambda c:abs(c[0]-r['d']))[:3]; o=sorted(c[1] for c in g)[1]; that.append([0,0,'sau',r['cao'],r['tan'],r['day']]); i=len(that)-1
    c=T.interpolate(r['d']); a,b=T.interpolate(r['d']-5),T.interpolate(r['d']+5); l=math.hypot(b.x-a.x,b.y-a.y); u=((b.x-a.x)/l,(b.y-a.y)/l); x,y=c.x-u[1]*o*M,c.y+u[0]*o*M
    if k[0]>=150 or k[0]>25: that[i][0],that[i][1]=round(x),round(y)
    s=1 if ben=='W' else -1; ve={'+':u,'-':(-u[0],-u[1]),'D':(u[1]*s,-u[0]*s),'N':(-u[1]*s,u[0]*s)}[r['ve']]; doc[i]=(r,ve,ten)
DANG=dict(thang=lambda D:[i for i,d in enumerate(D) if d.get('cong',.1)<=.1],cong=lambda D:[i for i,d in enumerate(D) if d.get('cong',.1)>=.14],lech=lambda D:[i for i,d in enumerate(D) if d.get('lech',.12)>=.2],che2=lambda D:[i for i,d in enumerate(D) if d.get('nh')==2] or [i for i,d in enumerate(D) if d.get('nh',4)<=3],che3=lambda D:[i for i,d in enumerate(D) if d.get('nh') in(3,5)],tron=lambda D:[i for i,d in enumerate(D) if not d.get('kieu') and not d.get('tia') and d.get('lech',.12)<.2],cao=lambda D:[i for i,d in enumerate(D) if d.get('kieu')=='cot' or d.get('len',.55)>=.7],tia=lambda D:[i for i,d in enumerate(D) if d.get('tia')],tan=lambda D:[i for i,d in enumerate(D) if d.get('nga',38)>=56])
# số dáng của từng loài, chép từ cay_ve.js
import subprocess
js=open(H_+'/../../../v37/cay_ve.js',encoding='utf-8').read(); a=js.index('const LOAI = {'); b=js.index('export const LOAI_CAY')
# nạp cay_ve.js và các tệp cây nó gọi tới (bàng, sấu, cụm, thêm...) như mô-đun thật : chép sang .mjs, thay three bằng vật giả
import tempfile
with tempfile.TemporaryDirectory() as tam:
  open(tam+'/three.mjs','w').write("const THREE=new Proxy(function(){},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:THREE,construct:()=>THREE,apply:()=>THREE});\nexport default THREE;\n")
  da_=set()
  def nhap(t):   # import của một tệp : three -> giả, ./x.js -> ./x.mjs ; trả các dòng import
    r=[]
    for cai,tep in re.findall(r"(?:^|(?<=; ))import (.+?) from '([^']+)';",t,re.M):
      if tep=='three': r.append("import THREE from './three.mjs';")
      elif re.match(r'\./cay_\w+\.js$',tep): chep(tep[2:]); r.append(f"import {cai} from '{tep[:-3]}.mjs';")
    return '\n'.join(r)+'\n'
  def chep(m):
    if m in da_: return
    da_.add(m); t=open(H_+'/../../../v37/'+m,encoding='utf-8').read(); dau=nhap(t); open(f'{tam}/{m[:-3]}.mjs','w',encoding='utf-8').write(dau+re.sub(r"(?m)^import .*$",'',t))
  open(tam+'/chay.mjs','w',encoding='utf-8').write(nhap(js[:a])+js[a:b]+';console.log(JSON.stringify(LOAI))')
  LO=json.loads(subprocess.run(['node',tam+'/chay.mjs'],capture_output=True,text=True,check=True).stdout)
R=[]; ra=[]; xy=[]; doiCot=doiNha=0
for i,t in enumerate(that):
  x,y,m,cao,tan,day=t; r=rnd(x,y,'cay'); gc=''; pho=''; ch='đoán'; nghieng=None; dang=None; g=None; hoa=''; ma=''
  if i in doc:
    e,ve,pho=doc[i]; m,cao,tan,day,gc=e['loai'],e['cao'],e['tan'],e['day'],e['ghi_chu']; dang=e['dang']; g=e['goc']; q=math.tan(math.radians(e['nghieng'])); nghieng=[ve[0]*q,ve[1]*q]; ch=['đoán','đọc trên ảnh, loài đoán','đọc trên ảnh'][e['chac']]
  else:
    k=TN.nearest(Point(x,y)); n=NG[k]; chu=''
    if math.hypot(n[0]-x,n[1]-y)<260: chu=n[2]; pho=n[3]; hoa=n[4]; ma=n[6] if len(n)>6 else ''
    thay=next((v for w,v in CHU if w.lower() in chu.lower()),0); nh=[v for w,v in CHU if v and w.lower() in chu.split('|')[0].lower()]
    if thay==0 or(len(chu.split('/'))>2): m2=boc(r); ch='đọc chỗ, dáng ; loài đoán' if chu and '(đoán)' not in chu else 'đoán'
    else: m2=thay or m; ch='đoán' if '(đoán)' in chu else 'đọc trên ảnh' if len(n)<=5 or n[5]!='chưa chắc' else 'đọc trên ảnh, loài đoán'
    if thay==0 and m in('cau_vua','hoang_nam','cay_non','phuong','bang','bang_dai_loan','bang_lang','bang_lang_hoa'): m2=m
    if m2=='sau' and '/' in chu.split('|')[0]: m2=r.choice(nh)   # « sấu / sao đen » : trộn hai loài
    if chu.startswith('chưa rõ') and 'la_ru'==m: m2=r.choice(['la_ru','xoai','da_si','nhan'])
    if cao<2.6 and m2 not in('cau_bui','cau_vua'): m2='cay_non' if cao>1.6 else m2
    m=m2; gc=chu; w=chu.lower()
    dang='cong' if 'cong' in w or 'uốn' in w or 'vặn' in w else 'che2' if 'hai thân' in w or 'nhiều thân' in w else 'cao' if 'cao hẹp' in w or 'tháp' in w else 'tia' if 'cắt tỉa' in w else 'tan' if 'rộng' in w or 'vươn ngang' in w else 'thang' if 'thẳng' in w else None
    if 'nghiêng' in w or 'ngả' in w: nghieng='nhieu'
    if m=='bang_lang_hoa' and hoa is False: m='bang_lang'
    if 'cây bụi' in w or w.endswith('bụi trên dải phân cách'): m='loc_vung'
    # cỡ : số ước lượng ± 14 %, để hai cây cạnh nhau không bằng chằn chặn
    if ch!='đọc trên ảnh' or cao==round(cao): cao=round(cao*r.uniform(.87,1.15),1); tan=round(tan*r.uniform(.86,1.16),1)
  if m not in LO: m='sau'
  h,d,c,l=huong(x,y)
  # cột đèn, cột điện đứng trong gốc : dời dọc bó vỉa ; gốc nằm trong nhà : dời ra ngoài
  for _ in range(3):
    if TC is None: break
    p=TC.geometries[TC.nearest(Point(x,y))]; q=math.hypot(p.x-x,p.y-y)
    if q>=.9*M: break
    s=l.project(Point(x,y)); a=l.interpolate(max(0,s-4)); b=l.interpolate(min(l.length,s+4)); z=math.hypot(b.x-a.x,b.y-a.y) or 1; u=((b.x-a.x)/z,(b.y-a.y)/z); k=1 if u[0]*(x-p.x)+u[1]*(y-p.y)>=0 else -1; x+=u[0]*k*(1.1*M-q); y+=u[1]*k*(1.1*M-q); doiCot+=1
  for j in TD.query(Point(x,y).buffer(12)):
    if da[j].buffer(10).contains(Point(x,y)): f=da[j].buffer(18).exterior; e2=f.interpolate(f.project(Point(x,y))); x,y=e2.x,e2.y; doiNha+=1; break
  if nghieng is None or nghieng=='nhieu':
    a=math.radians(h if d<4 else r.uniform(0,360))+r.gauss(0,1.0); q=math.tan(math.radians(r.uniform(7,14) if nghieng else abs(r.gauss(0,3.4)))); nghieng=[math.cos(a)*q,math.sin(a)*q]
  if m in('hoang_nam','cau_vua','sao_den'): nghieng=[v*.4 for v in nghieng]
  D=LO[m]['dang']; ds=(DANG.get(dang,lambda D:[])(D) if dang else []) or [z for z,q in enumerate(D) if not q.get('tia')]
  if dang is None and day==0 and r.random()<.5: ds=[z for z,q in enumerate(D) if q.get('tia')] or ds
  gan=[ra[z] for z in range(len(ra)) if ra[z][2]==m and abs(xy[z][0]-x)+abs(xy[z][1]-y)<1500][-6:]; cam={q[7]['d'] for q in gan}; chon=[z for z in ds if z not in cam] or ds; dg=r.choice(chon)
  if gan and dg==gan[-1][7]['d']: dg=(dg+1)%len(D) if not D[(dg+1)%len(D)].get('tia') else 0
  e=dict(n=[round(v,3) for v in nghieng],d=dg); 
  if d<5: e['h']=round(h)
  xy.append((x,y)); ra.append([round(x),round(y),m,cao,tan,day,0,e])
  R.append(dict(stt=i,pho=pho,x=round(x),y=round(y),loai=TEN[m],cao_m=cao,tan_m=tan,goc_cm=g or round(100*2*LO[m]['r']*cao/8),nghieng_do=round(math.degrees(math.atan(math.hypot(*nghieng)))),huong_nghieng=round(math.degrees(math.atan2(nghieng[1],nghieng[0])))%360,dang=dang or f'mẫu {dg}',day=day,nguon=ch,ghi_chu=gc))
# cây lệch mép hè dưới 1,2 m (hoặc nằm trên mặt nhựa) : kéo về trong hè 0,3 m
from shapely import STRtree,Point,Polygon,ops
def _tri(L): return [p for t in L for i in range(0,len(t)-5,6) if (p:=Polygon([(t[i+k],t[i+k+1]) for k in (0,2,4)])).is_valid and p.area>0]
_h=_tri([*V['he'].values(),*[e[1] for e in V['xam']],*[e[2] for e in V['lat']],V['dao']['vien'],V['dao'].get('co') or []]); _H=STRtree(_h); _N=STRtree(_tri([V['duong'],*[e[2] for e in V['nhua']]])); keo=0
assert len(R)==len(ra)
for r,t in zip(R,ra):
    p=Point(t[0],t[1]); q=_h[_H.nearest(p)]; d=p.distance(q)
    if d>1 and (d<47 or len(_N.query(p,predicate='intersects'))):
        n=ops.nearest_points(p,q)[1]
        for e in (12,7,3,.5):
            m=Point(p.x+(n.x-p.x)*(1+e/d),p.y+(n.y-p.y)*(1+e/d))
            if len(_H.query(m,predicate='intersects')): t[0],t[1]=round(m.x,1),round(m.y,1); r['x'],r['y']=t[0],t[1]; keo+=1; break
print('kéo về hè',keo)
V['that']=ra; json.dump(V,open(TP+'/via.json','w'),separators=(',',':'))
w=csv.DictWriter(open(RA+'/bang_dang.csv','w',encoding='utf-8-sig',newline=''),R[0].keys()); w.writeheader(); w.writerows(R)
print(len(ra),'cây ; dời khỏi cột',doiCot,'; dời khỏi nhà',doiNha,'; thêm',len(that)-len(goc0)); print(collections.Counter(r['loai'] for r in R).most_common()); print(collections.Counter(r['nguon'] for r in R)); P=collections.defaultdict(collections.Counter)
for r in R: P[r['pho']][r['nguon']]+=1
for k,v in P.items(): print(k,dict(v))
