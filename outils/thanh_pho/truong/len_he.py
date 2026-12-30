# Đưa đồ bày quanh trường từ lòng đường lên hè (anh LE 30/12/2026), sửa thẳng « mon » trong v37/cong_trinh/quanh_truong_dl.js.
# Chạy sau quanh_truong.py. Bốn góc món phải ở trên hè ; vướng thì dời tới chỗ trống gần nhất. Ô tô để nguyên. Toạ độ ghi theo chỗ cũ của map (nx dịch lúc tải).
import json,math,os,numpy as np
from san import san as _s,I
T=39.37; F=os.path.dirname(os.path.abspath(__file__))+'/../../../v37/cong_trinh/quanh_truong_dl.js'
t=open(F).read(); a_,b_=t.index('{'),t.rindex('}')+1; D=json.loads(t[a_:b_])
OT='altis mazda3 rio cross fadil xetai innova i10 ranger vf5 santafe taxi'.split()
CAY=D['cay'];COT=D['cot'];MON=[tuple(m) for m in D['mon']];G=np.array(D['gach'],float)
sol=np.array([b for b in I if b[5]>44 and b[2]<100 and b[3]-b[0]<5000 and b[4]-b[1]<5000 and not (np.abs(G-b[:6]).max(1)<1.2).any()])
def vuong(x,y,r,z): return ((sol[:,0]<x+r)&(sol[:,3]>x-r)&(sol[:,1]<y+r)&(sol[:,4]>y-r)&(sol[:,5]>z+8)&(sol[:,2]<z+60)).any()
def san(x,y): return 28 if x>=1885 else _s(x,y)[0]
CO={**{k:v for k,v in dict(taphoa=(1.9,.9),chau=(1.5,1.05),trada=(1.35,1.2),quanan=(1.9,1.45),suaxe=(1.6,1.35),ghedo=(1.45,.63),xeday=(1.7,1),rac=(1.4,1.2),xerac=(.95,1.9),ma_no=(.55,.4),phu_bat=(1.9,.75),banxanh=(1.35,1.35),ghetre=(1.85,1.45),ghexep=(2.3,.55),ovuong=(.6,.6),tukinh=(1.35,.6),hangiay=(1.65,2.1),xemia=(1.4,.6),ghedoi=(1.2,1),bia=(1.25,1.02),chausu=(.85,.85)).items()}}
def long(x,y):
    if x>=1885: return False
    if 1192<x: return True
    z,t=_s(x,y); return z is None or z<23 or z<40 and (t in('PAVEMENT001','RUE_BETON','PH_ROAD1','RUE_TROTTOIR','RUE_ASPHALTE') or t=='SOL_BETON' and 1690<y<1805)
def goc(k,x,y,g,f=.45):
    w,d=CO.get(k,(.6,1.8)); a=math.radians(g); c,s=math.cos(a)*T,math.sin(a)*T
    return [(x+c*d*f*i-s*w*f*j,y+s*d*f*i+c*w*f*j) for i in(-1,0,1) for j in(-1,0,1)]
DAT=[]
def hop_le(k,x,y,g):
    r=max(CO.get(k,(.6,1.8)))*T*.36
    x,y=round(x),round(y); return not any(long(*p) for p in goc(k,x,y,g,.48)) and not vuong(x,y,12,32) and all(math.hypot(x-a,y-b)>(21 if k not in CO and h not in CO else r+q) for h,a,b,q in DAT) and all(math.hypot(x-c[0],y-c[1])>r+8 for c in CAY) and all(math.hypot(x-c[1],y-c[2])>r+6 for c in COT)
for i,m in enumerate(MON):
    k,x,y,g=m[:4]
    if k in OT: continue
    ok=not any(long(*p) for p in goc(k,x,y,g)); xe2=k not in CO
    if not ok:
        for l in np.arange(0,420,6):
            for h in ([g,g+90] if xe2 else [g]):
                for a in range(24 if l else 1):
                    X,Y=x+l*math.cos(a*math.pi/12),y+l*math.sin(a*math.pi/12)
                    if hop_le(k,X,Y,h): ok=True;break
                if ok:break
            if ok:break
        print('doi' if ok else 'BO',k,round(x),round(y),round(l) if ok else '')
        if not ok: MON[i]=None;continue
        x,y,g=X,Y,h; MON[i]=(k,x,y,g,*m[4:])
    DAT.append((k,x,y,max(CO.get(k,(.6,1.8)))*T*.36))
MON=[m for m in MON if m]
D['mon']=[[k,round(x),round(y),round(g),m,round((san(x,y)-28)/T,3)] for k,x,y,g,m,*_ in MON]
open(F,'w').write(t[:a_]+json.dumps(D,separators=(',',':'),ensure_ascii=False)+t[b_:]); print(len(MON),'món')
