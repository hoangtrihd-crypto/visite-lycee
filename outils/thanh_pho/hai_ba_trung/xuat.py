import json,numpy as np
from shapely.geometry import LineString,Point
truc=[(-5607,2276),(-5754,731),(-5868,-474),(-5991,-2124),(-6379,-5686),(-6502,-6678),(-6767,-8874),(-7085,-11743),(-7196,-12875)]
L=LineString(truc);nut=[(199.9,0),(86.2,3),(-4.7,4),(-30,5),(-185,8)];X=[-n[0] for n in nut];Y=[L.project(Point(truc[n[1]])) for n in nut];print('tỉ lệ từng đoạn',np.round(np.diff(Y)/39.37/np.diff(X),3))
def d(s,b):
    if b=='E' and s>160: s+=1.5                       # ngã ba Đoàn Thị Điểm : ô phố đã vẽ theo OSM, nhích cho không lấn đường
    if b=='E' and 60<s<84: s-=(s-60)*.05
    return round(float(np.interp(-s,X,Y)))
out=[]
for b,v in json.load(open('ghep_nha.json')).items():
    for i,((k,n,t,c,tm,a,e),(sau,mai)) in enumerate(v):
        if k in('wN4','wN3'): continue   # góc Canh Nông : đã vẽ chi tiết trong canh_nong.json
        out.append(dict(ben=b,**(dict(so=n) if n[0]!='?' and n!='Chùa' else dict(ma='Chùa' if n=='Chùa' else ('HT' if b=='W' else 'HĐ')+str(i+1))),d=[d(a,b),d(e,b)],t=t,w=c,m=mai,sau=round(min(max(sau,6),15),1),**(dict(tum=1) if tm else {}),**(dict(g=1) if n=='Chùa' or (t<=2 and mai in('do','cam','nau')) else {})))
json.dump(dict(truc=truc,cach=dict(W=[[0,209],[4500,209],[5200,187]],E=[[0,209],[4500,209],[5200,187]]),nha=out),open('/home/user/visite-lycee/outils/thanh_pho/o_pho/hai_ba_trung.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out))
