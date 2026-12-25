"""Nhà góc phố (thẳng cạnh) lấn ra đường ngang : đẩy góc vào sau bó vỉa đã bo tròn rồi bo góc nhà. Ghi goc_nha.json { mã: { f: mặt tiền trái → phải, s: hai góc sau } }, day_pho.mjs đọc.
Chạy sau via.py ; chỉ cần chạy lại khi goc_do.json đổi : xóa goc_nha.json, dựng hai phố, via.py, rồi goc_nha.py <v37/tp>, rồi dựng lại từ đầu.
Vị trí theo bó vỉa đo hoặc đoán trong goc_do.json ; bán kính góc nhà là đoán (ảnh chỉ cho thấy góc tròn hoặc vát)."""
import json,sys,os,numpy as np
from shapely.geometry import LineString,Point
TP=sys.argv[1]; M=39.37; V=json.load(open(TP+'/via.json')); D={e['ma']:e for e in json.load(open(TP+'/khoi_do.json'))['da'] if e.get('ma')}; B=[LineString(np.array(b).reshape(-1,2)) for b in V['bo']]
def vao(p):   # mét từ bó vỉa, dương = phía vỉa hè
  P=Point(p); k=min(B,key=P.distance); s=k.project(P); a,b=k.interpolate(max(0,s-15)),k.interpolate(min(k.length,s+15)); return P.distance(k)/M*(1 if (b.x-a.x)*(p[1]-a.y)-(b.y-a.y)*(p[0]-a.x)>0 else -1)
def lui(p,q,g):   # đi từ p về q tới khi cách bó vỉa g mét
  for t in np.linspace(0,.97,195):
    x=p+(q-p)*t
    if vao(x)>=g: return x
  return p+(q-p)*.97
# mã : (đầu sát phố ngang, khoảng cách bó vỉa, bán kính bo góc nhà)
NHA={'THD_HHT':('p',1.6,1.6),'THD_GB':('p',1.6,1.4),'THD_NH':('p',1.8,1.6),'THD_B5':('p',1.6,1.2),'THD_HN':('p',1.6,0),'QT33':('p',1,1.3),'QT43':('p',.9,1),'THD_YF':('t',1.8,2),'THD_SD':('t',1.8,2.2),'QT_G2':('t',1.8,2.4),'THD_NN':('t',1.6,2),'THD_CP':('t',1.6,1),'THD_DP':('p',1.6,1),'THD_B6':('t',1.6,1),'QT30':('p',1.1,1)}
O={}
for ma,(ben,g,r) in NHA.items():
  p=[np.array(q,float) for q in D[ma]['p']]; bac=ma[:2]=='QT' and ma in('QT33','QT43','QT_G2') or ma[:3]=='THD' and ma not in('THD_HHT','THD_NH2','THD_YF'); p=p if bac else p[2:]+p[:2]; T,P_,SP,ST=p   # trái, phải, sau phải, sau trái
  if ben=='p': P_=lui(P_,T,g); SP=lui(SP,ST,g); a,b,c=T,P_,SP
  else: T=lui(T,P_,g); ST=lui(ST,SP,g); a,b,c=P_,T,ST
  def bo_goc(a,b,c,r):
    if not r: return [b]
    u,v=(a-b)/np.hypot(*(a-b)),(c-b)/np.hypot(*(c-b)); q=min(r*M,.4*np.hypot(*(a-b)),.4*np.hypot(*(c-b))); return [b+u*q,b+u*q*.3+v*q*.3,b+v*q]
  k=bo_goc(a,b,c,r); f=[a,*k] if ben=='p' else [*k[::-1],a]
  O[ma]=dict(f=[[round(x,1) for x in q] for q in f],s=[[round(x,1) for x in q] for q in(ST,SP)]); print(ma,'mặt tiền',round(sum(np.hypot(*(y-x)) for x,y in zip(f,f[1:]))/M,1),'m, sau',round(np.hypot(*(SP-ST))/M,1),[round(vao(q),1) for q in(T,P_,SP,ST)])
json.dump(O,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'goc_nha.json'),'w'),indent=0)
