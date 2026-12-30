"""Chiều cao, bề rộng tán thật cho cây phố : chạy SAU cay_loai.py (chạy lại được, cỡ gốc giữ ở phần tử cuối e.g).
python3 cay_co.py <v37/tp/> <thư mục bảng>  →  via.json (that), cay/bang_co.csv (từng cây), cay/bang_pho.csv (từng phố : đã đo mấy cây, còn đoán mấy cây)
do_tan.json : [x, y, cao, chạm mép ảnh 0-1, tán, tán bị cắt 0-1, số ảnh], đo trên ảnh khảo sát đúng chỗ chụp. Cây chưa đo : nhân hệ số chung của loài, và tán không hẹp hơn tỉ lệ TL của loài."""
import sys,json,math,csv,glob,os,collections,statistics as st
from shapely.geometry import LineString,Point
H=os.path.dirname(os.path.abspath(__file__)); TP,RA=sys.argv[1:3]; V=json.load(open(TP+'/via.json')); M=39.37
# tán / cao nhỏ nhất của cây trưởng thành ngoài phố ; cây trên TOI thì thôi
TL=dict(sau=.72,xoai=.78,nhan=.78,bang=.92,bang_lang=.66,bang_lang_hoa=.68,hoa_sua=.66,sao_den=.5,long_nao=.76,xa_cu=.82,phuong=1.08,phuong_hoa=1.08,muong=.88,muong_hoa=.8,da_si=.95,loc_vung=.75)
KHONG={'cay_non','cay_cut','hoang_nam','cau_vua','cau_bui','bang_dai_loan','la_ru'}
D={}; 
for x,y,*r in json.load(open(H+'/do_tan.json')): D[round(x/40),round(y/40)]=(x,y,r)
def tim(x,y):
  g=[(math.hypot(e[0]-x,e[1]-y),e[2]) for i in(-1,0,1) for j in(-1,0,1) if (e:=D.get((round(x/40)+i,round(y/40)+j)))]; g=[e for e in g if e[0]<24]; return min(g,key=lambda e:e[0])[1] if g else None
that=[t for t in V['that'] if not(len(t)>7 and t[7].get('t'))]; bo=[t for t in V['that'] if len(t)>7 and t[7].get('t')]; V['cay']+=[t[7]['t'] for t in bo]   # trả cây tự rải về chỗ cũ
for t in that:
  while len(t)<8: t.append({} if len(t)==7 else 0)
  if 'g' in t[7]: t[3],t[4]=t[7]['g']
# loài do anh LE xác nhận : sua_loai.json = [x, y, loài, ghi chú], thắng mọi bảng khác ; ghi lại cả vào bang_dang.csv
SL=json.load(open(H+'/sua_loai.json')); _f=RA+'/bang_dang.csv'; BD=list(csv.DictReader(open(_f,encoding='utf-8-sig'))); TENL=dict(nhan='nhãn',xoai='xoài',sau='sấu',bang='bàng',bang_lang='bằng lăng',bang_lang_hoa='bằng lăng (có hoa)',hoa_sua='hoa sữa',sao_den='sao đen',long_nao='long não',xa_cu='xà cừ',phuong='phượng',muong='muồng',da_si='đa, si',loc_vung='lộc vừng')
for x,y,k,gc in SL:
  t=min(that,key=lambda t:math.hypot(t[0]-x,t[1]-y)); assert math.hypot(t[0]-x,t[1]-y)<60,(x,y); t[2]=k
  r=min(BD,key=lambda r:math.hypot(float(r['x'])-x,float(r['y'])-y)); r['loai']=TENL.get(k,k); r['nguon']='đọc trên ảnh'; r['ghi_chu']=gc
with open(_f,'w',encoding='utf-8-sig',newline='') as h: w=csv.DictWriter(h,BD[0].keys()); w.writeheader(); w.writerows(BD)
# lần 1 : cây đo được
kq={}; HS=collections.defaultdict(list)
for i,t in enumerate(that):
  d=tim(t[0],t[1]); k=t[2]
  if not d or k in KHONG: continue
  cao,cham,tan,cat,n=d; c0,t0=t[3],t[4]
  if cham>=.5: cao=max(cao,c0)*1.06
  if c0<8: tan=min(tan,1.15*t0)   # cây nhỏ : dải xanh hay lẫn cây bên cạnh
  c=.75*cao+.25*c0; c=min(1.5*c0,max(.85*c0,c)); w=max(t0,min(tan,1.5*t0)) if cat<.7 else max(t0,min(tan*1.1,1.5*t0)); w=.7*w+.3*t0; kq[i]=(c,w); HS[k].append(c/c0); HS['*'].append(c/c0)
hs={k:max(1,st.median(v)) for k,v in HS.items() if len(v)>=8}; print('hệ số cao theo loài',{k:round(v,2) for k,v in hs.items()})
R=[]
for i,t in enumerate(that):
  k=t[2]; g=[t[3],t[4]]; nguon='giữ cỡ cũ'
  if k not in KHONG:
    f=hs.get(k,hs['*']); c,w=kq.get(i) or (t[3]*f,t[4]*f); nguon='đo trên ảnh' if i in kq else 'theo loài'
    if t[5]: w=max(w,TL.get(k,.7)*(.72 if c<6 else .72+.28*min(1,(c-6)/3))*c*(.92+.16*((t[0]*7+t[1]*13)%17/17)))
    w=min(w,1.45*c); t[3],t[4]=round(c,1),round(w,1)
  t[7]['g']=g; R.append([t[0],t[1],k,g[0],t[3],g[1],t[4],nguon])
# cây tự rải trong 15 m quanh trục các phố đã có nhà : đổi thành cây có loài, cỡ như cây cùng phố
P=[]
for f in sorted(glob.glob(TP+'/../nha/*.json')):
  j=json.load(open(f)); 
  if isinstance(j,dict) and j.get('truc') and j.get('nha'): P.append((os.path.basename(f)[:-5],j['ten'],LineString(j['truc']),len(j['nha'])))
V['cay'].sort(); con=[]; doi=0
for c in V['cay']:
  p=Point(c[:2]); g=min(P,key=lambda q:q[2].distance(p))
  if g[2].distance(p)>15*M: con.append(c); continue
  a=sorted((t for t in that if abs(t[0]-c[0])+abs(t[1]-c[1])<9000 and t[2] not in KHONG),key=lambda t:math.hypot(t[0]-c[0],t[1]-c[1]))[:9]; q=(c[0]*31+c[1]*17)%997
  k=a[q%len(a)] if a else [0,0,'sau',8.5,6.5,2,0,{}]; s=.9+.2*(q%13)/13; bo_=min((t[7].get('h') for t in a[:1] if 'h' in t[7]),default=None)
  that.append([c[0],c[1],k[2],round(k[3]*s,1),round(k[4]*s,1),2,0,{'d':q%3,'n':[round((q%7-3)*.012,3),round((q%5-2)*.014,3)],'t':c}]); doi+=1; R.append([c[0],c[1],k[2],'',that[-1][3],'',that[-1][4],'tự rải, theo cây cùng phố'])
V['cay']=con; V['that']=that; json.dump(V,open(TP+'/via.json','w'),separators=(',',':'))
w=csv.writer(open(RA+'/bang_co.csv','w',encoding='utf-8-sig',newline='')); w.writerow(['x','y','loai','cao_cu','cao_moi','tan_cu','tan_moi','nguon']); w.writerows(R)
T=[]
for ma,ten,l,n in P:
  a=[r for r in R if l.distance(Point(r[0],r[1]))<15*M]; c=collections.Counter(r[7] for r in a); lo=collections.Counter(r[2] for r in a)
  T.append([ma,ten,round(l.length/M),n,len(a),c['đo trên ảnh'],c['theo loài'],c['tự rải, theo cây cùng phố'],c['giữ cỡ cũ'],round(st.median(r[4] for r in a),1) if a else '',round(st.median(r[6] for r in a),1) if a else '',' '.join(f'{k}:{v}' for k,v in lo.most_common(6))])
w=csv.writer(open(RA+'/bang_pho.csv','w',encoding='utf-8-sig',newline='')); w.writerow(['ma','pho','dai_m','so_nha','so_cay','do_tren_anh','theo_loai','tu_rai','giu_co_cu','cao_giua','tan_giua','loai']); w.writerows(T)
for r in T: print(*r)
print(collections.Counter(r[7] for r in R),'tự rải đổi',doi)
